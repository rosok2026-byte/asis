'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const
const route = '/master/mata-pelajaran'
const read = (data: FormData, key: string) => String(data.get(key) ?? '').trim()

export async function saveSubject(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id')) || null
  const kode = read(formData, 'kode').toUpperCase()
  const nama = read(formData, 'nama')
  const kelompok = read(formData, 'kelompok')
  const aktif = id ? formData.get('aktif') === 'true' : true
  if (!kode || kode.length > 20 || !nama || nama.length > 100 || kelompok.length > 50) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=invalid`)
  const duplicate = await prisma.mataPelajaran.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, kode, ...(id ? { id: { not: id } } : {}) }, select: { id: true } })
  if (duplicate) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=duplicate`)

  if (id) {
    const existing = await prisma.mataPelajaran.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! }, select: { id: true } })
    if (!existing) redirect(`${route}?error=not-found`)
    await prisma.mataPelajaran.update({ where: { id }, data: { kode, nama, kelompok: kelompok || null, aktif } })
  } else {
    await prisma.mataPelajaran.create({ data: { kodeSekolah: actor.kodeSekolah!, kode, nama, kelompok: kelompok || null } })
  }
  await prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: id ? 'update' : 'create', modul: 'mata_pelajaran', deskripsi: `${id ? 'Perbarui' : 'Tambah'} mata pelajaran ${nama}` } })
  revalidatePath(route)
  redirect(`${route}?success=${id ? 'updated' : 'created'}`)
}

export async function deleteSubject(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect(`${route}?error=invalid`)
  const subject = await prisma.mataPelajaran.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! } })
  if (!subject) redirect(`${route}?error=not-found`)
  if (await prisma.penugasanGuru.count({ where: { mataPelajaranId: id, kodeSekolah: actor.kodeSekolah! } })) redirect(`${route}?error=in-use`)
  await prisma.$transaction([
    prisma.mataPelajaran.delete({ where: { id } }),
    prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'delete', modul: 'mata_pelajaran', subjekTipe: 'MataPelajaran', subjekId: id, deskripsi: `Hapus mata pelajaran ${subject.nama}` } }),
  ])
  revalidatePath(route)
  redirect(`${route}?success=deleted`)
}
