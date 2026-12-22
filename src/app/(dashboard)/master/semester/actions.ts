'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const
const route = '/master/semester'
const read = (data: FormData, key: string) => String(data.get(key) ?? '').trim()
function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date
}

export async function saveSemester(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id')) || null
  const tahunAjaranId = Number(read(formData, 'tahunAjaranId'))
  const nomor = read(formData, 'nomor')
  const tanggalMulai = parseDate(read(formData, 'tanggalMulai'))
  const tanggalSelesai = parseDate(read(formData, 'tanggalSelesai'))
  const year = Number.isInteger(tahunAjaranId) ? await prisma.tahunAjaran.findFirst({ where: { id: tahunAjaranId, kodeSekolah: actor.kodeSekolah! }, select: { id: true } }) : null
  if (!year || !['1', '2'].includes(nomor) || !tanggalMulai || !tanggalSelesai || tanggalSelesai <= tanggalMulai) {
    redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=invalid`)
  }
  const duplicate = await prisma.semester.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, tahunAjaranId, nomor, NOT: id ? { id } : undefined }, select: { id: true } })
  if (duplicate) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=duplicate`)

  if (id) {
    const existing = await prisma.semester.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! }, select: { id: true } })
    if (!existing) redirect(`${route}?error=not-found`)
    await prisma.semester.update({ where: { id }, data: { tahunAjaranId, nomor, tanggalMulai, tanggalSelesai } })
  } else {
    await prisma.semester.create({ data: { kodeSekolah: actor.kodeSekolah!, tahunAjaranId, nomor, tanggalMulai, tanggalSelesai } })
  }
  await prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: id ? 'update' : 'create', modul: 'semester', deskripsi: `${id ? 'Perbarui' : 'Tambah'} semester ${nomor} tahun ajaran ${tahunAjaranId}` } })
  revalidatePath(route)
  redirect(`${route}?success=${id ? 'updated' : 'created'}`)
}

export async function activateSemester(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id'))
  const semester = await prisma.semester.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! } })
  if (!semester) redirect(`${route}?error=not-found`)
  await prisma.$transaction([
    prisma.semester.updateMany({ where: { kodeSekolah: actor.kodeSekolah!, tahunAjaranId: semester.tahunAjaranId, id: { not: id } }, data: { aktif: false } }),
    prisma.semester.update({ where: { id }, data: { aktif: true } }),
    prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'update', modul: 'semester', subjekTipe: 'Semester', subjekId: id, deskripsi: `Aktifkan semester ${semester.nomor}` } }),
  ])
  revalidatePath(route)
  redirect(`${route}?success=activated`)
}

export async function deleteSemester(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id'))
  const semester = await prisma.semester.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! } })
  if (!semester) redirect(`${route}?error=not-found`)
  if (semester.aktif) redirect(`${route}?error=active`)
  const [penugasan, nilai, tagihan] = await Promise.all([
    prisma.penugasanGuru.count({ where: { semesterId: id, kodeSekolah: actor.kodeSekolah! } }),
    prisma.penilaian.count({ where: { semesterId: id, kodeSekolah: actor.kodeSekolah! } }),
    prisma.tagihan.count({ where: { semesterId: id, kodeSekolah: actor.kodeSekolah! } }),
  ])
  if (penugasan + nilai + tagihan) redirect(`${route}?error=in-use`)
  await prisma.$transaction([
    prisma.semester.delete({ where: { id } }),
    prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'delete', modul: 'semester', subjekTipe: 'Semester', subjekId: id, deskripsi: `Hapus semester ${semester.nomor}` } }),
  ])
  revalidatePath(route)
  redirect(`${route}?success=deleted`)
}
