'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const
const route = '/master/kelas'
const read = (data: FormData, key: string) => String(data.get(key) ?? '').trim()

export async function saveClass(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id')) || null
  const nama = read(formData, 'nama')
  const tingkat = Number(read(formData, 'tingkat'))
  if (!nama || nama.length > 20 || !Number.isInteger(tingkat) || tingkat < 1 || tingkat > 12) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=invalid`)
  const duplicate = await prisma.kelas.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, nama, ...(id ? { id: { not: id } } : {}) }, select: { id: true } })
  if (duplicate) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=duplicate`)

  if (id) {
    const existing = await prisma.kelas.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! }, select: { id: true } })
    if (!existing) redirect(`${route}?error=not-found`)
    await prisma.kelas.update({ where: { id }, data: { nama, tingkat } })
  } else {
    await prisma.kelas.create({ data: { kodeSekolah: actor.kodeSekolah!, nama, tingkat } })
  }
  await prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: id ? 'update' : 'create', modul: 'kelas', deskripsi: `${id ? 'Perbarui' : 'Tambah'} kelas ${nama}` } })
  revalidatePath(route)
  redirect(`${route}?success=${id ? 'updated' : 'created'}`)
}

export async function deleteClass(formData: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(formData, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect(`${route}?error=invalid`)
  const kelas = await prisma.kelas.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! } })
  if (!kelas) redirect(`${route}?error=not-found`)
  if (await prisma.rombel.count({ where: { kelasId: id, kodeSekolah: actor.kodeSekolah! } })) redirect(`${route}?error=in-use`)
  await prisma.$transaction([
    prisma.kelas.delete({ where: { id } }),
    prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'delete', modul: 'kelas', subjekTipe: 'Kelas', subjekId: id, deskripsi: `Hapus kelas ${kelas.nama}` } }),
  ])
  revalidatePath(route)
  redirect(`${route}?success=deleted`)
}
