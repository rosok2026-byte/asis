'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const
const route = '/master/rombel'
const read = (data: FormData, key: string) => String(data.get(key) ?? '').trim()

export async function saveRombel(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id')) || null
  const kelasId = Number(read(formData, 'kelasId'))
  const tahunAjaranId = Number(read(formData, 'tahunAjaranId'))
  const nama = read(formData, 'nama')
  const ruangan = read(formData, 'ruangan')
  const kapasitas = Number(read(formData, 'kapasitas'))
  if (!nama || nama.length > 50 || ruangan.length > 50 || !Number.isInteger(kapasitas) || kapasitas < 1 || kapasitas > 60) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=invalid`)

  const kelas = Number.isInteger(kelasId) ? await prisma.kelas.findFirst({ where: { id: kelasId, kodeSekolah: actor.kodeSekolah! }, select: { id: true } }) : null
  if (!kelas) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=invalid`)
  let effectiveYearId = tahunAjaranId
  if (!id) {
    const year = Number.isInteger(tahunAjaranId) ? await prisma.tahunAjaran.findFirst({ where: { id: tahunAjaranId, kodeSekolah: actor.kodeSekolah! }, select: { id: true } }) : null
    if (!year) redirect(`${route}/create?error=invalid`)
  } else {
    const existing = await prisma.rombel.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! }, select: { id: true, tahunAjaranId: true } })
    if (!existing) redirect(`${route}?error=not-found`)
    effectiveYearId = existing.tahunAjaranId
  }
  const duplicate = await prisma.rombel.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, tahunAjaranId: effectiveYearId, nama, ...(id ? { id: { not: id } } : {}) }, select: { id: true } })
  if (duplicate) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=duplicate`)

  if (id) {
    await prisma.rombel.update({ where: { id }, data: { kelasId, nama, ruangan: ruangan || null, kapasitas } })
  } else {
    await prisma.rombel.create({ data: { kodeSekolah: actor.kodeSekolah!, tahunAjaranId, kelasId, nama, ruangan: ruangan || null, kapasitas } })
  }
  await prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: id ? 'update' : 'create', modul: 'rombel', deskripsi: `${id ? 'Perbarui' : 'Tambah'} rombel ${nama}` } })
  revalidatePath(route)
  redirect(`${route}?success=${id ? 'updated' : 'created'}`)
}

export async function deleteRombel(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect(`${route}?error=invalid`)
  const rombel = await prisma.rombel.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! } })
  if (!rombel) redirect(`${route}?error=not-found`)
  const [siswa, waliKelas, penugasan, jadwal] = await Promise.all([
    prisma.siswaRombel.count({ where: { rombelId: id, kodeSekolah: actor.kodeSekolah! } }),
    prisma.waliKelas.count({ where: { rombelId: id, kodeSekolah: actor.kodeSekolah! } }),
    prisma.penugasanGuru.count({ where: { rombelId: id, kodeSekolah: actor.kodeSekolah! } }),
    prisma.jadwalPelajaran.count({ where: { rombelId: id, kodeSekolah: actor.kodeSekolah! } }),
  ])
  if (siswa + waliKelas + penugasan + jadwal) redirect(`${route}?error=in-use`)
  await prisma.$transaction([
    prisma.rombel.delete({ where: { id } }),
    prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'delete', modul: 'rombel', subjekTipe: 'Rombel', subjekId: id, deskripsi: `Hapus rombel ${rombel.nama}` } }),
  ])
  revalidatePath(route)
  redirect(`${route}?success=deleted`)
}
