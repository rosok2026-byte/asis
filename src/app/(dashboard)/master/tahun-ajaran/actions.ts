'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const
const route = '/master/tahun-ajaran'

function read(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim()
}

function parseDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date
}

export async function saveAcademicYear(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id')) || null
  const nama = read(formData, 'nama')
  const tanggalMulai = parseDate(read(formData, 'tanggalMulai'))
  const tanggalSelesai = parseDate(read(formData, 'tanggalSelesai'))
  if (!nama || nama.length > 20 || !tanggalMulai || !tanggalSelesai || tanggalSelesai <= tanggalMulai) {
    redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=invalid`)
  }

  const whereUnique = { kodeSekolah_nama: { kodeSekolah: actor.kodeSekolah!, nama } }
  const duplicate = await prisma.tahunAjaran.findUnique({ where: whereUnique, select: { id: true } })
  if (duplicate && duplicate.id !== id) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=duplicate`)

  if (id) {
    const existing = await prisma.tahunAjaran.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! }, select: { id: true } })
    if (!existing) redirect(`${route}?error=not-found`)
    await prisma.tahunAjaran.update({ where: { id }, data: { nama, tanggalMulai, tanggalSelesai } })
  } else {
    await prisma.tahunAjaran.create({ data: { kodeSekolah: actor.kodeSekolah!, nama, tanggalMulai, tanggalSelesai } })
  }

  await prisma.aktivitasLog.create({
    data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: id ? 'update' : 'create', modul: 'tahun_ajaran', deskripsi: `${id ? 'Perbarui' : 'Tambah'} tahun ajaran: ${nama}` },
  })
  revalidatePath(route)
  redirect(`${route}?success=${id ? 'updated' : 'created'}`)
}

export async function activateAcademicYear(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect(`${route}?error=invalid`)
  const year = await prisma.tahunAjaran.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! } })
  if (!year) redirect(`${route}?error=not-found`)

  await prisma.$transaction([
    prisma.tahunAjaran.updateMany({ where: { kodeSekolah: actor.kodeSekolah!, id: { not: id } }, data: { aktif: false } }),
    prisma.tahunAjaran.update({ where: { id }, data: { aktif: true } }),
    prisma.aktivitasLog.create({
      data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'update', modul: 'tahun_ajaran', subjekTipe: 'TahunAjaran', subjekId: id, deskripsi: `Aktifkan tahun ajaran: ${year.nama}` },
    }),
  ])
  revalidatePath(route)
  revalidatePath('/master/semester')
  redirect(`${route}?success=activated`)
}

export async function deleteAcademicYear(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect(`${route}?error=invalid`)
  const year = await prisma.tahunAjaran.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! } })
  if (!year) redirect(`${route}?error=not-found`)
  if (year.aktif) redirect(`${route}?error=active`)

  const [semester, rombel, siswaRombel, tagihan] = await Promise.all([
    prisma.semester.count({ where: { tahunAjaranId: id, kodeSekolah: actor.kodeSekolah! } }),
    prisma.rombel.count({ where: { tahunAjaranId: id, kodeSekolah: actor.kodeSekolah! } }),
    prisma.siswaRombel.count({ where: { tahunAjaranId: id, kodeSekolah: actor.kodeSekolah! } }),
    prisma.tagihan.count({ where: { tahunAjaranId: id, kodeSekolah: actor.kodeSekolah! } }),
  ])
  if (semester + rombel + siswaRombel + tagihan > 0) redirect(`${route}?error=in-use`)

  await prisma.$transaction([
    prisma.tahunAjaran.delete({ where: { id } }),
    prisma.aktivitasLog.create({
      data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'delete', modul: 'tahun_ajaran', subjekTipe: 'TahunAjaran', subjekId: id, deskripsi: `Hapus tahun ajaran: ${year.nama}` },
    }),
  ])
  revalidatePath(route)
  redirect(`${route}?success=deleted`)
}
