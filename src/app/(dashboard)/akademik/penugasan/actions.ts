'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const
const route = '/akademik/penugasan'
const val = (data: FormData, key: string) => String(data.get(key) ?? '').trim()

export async function savePenugasan(data: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(val(data, 'id')) || null
  const guruId = Number(val(data, 'guruId'))
  const rombelId = Number(val(data, 'rombelId'))
  const mataPelajaranId = Number(val(data, 'mataPelajaranId'))
  const semesterId = Number(val(data, 'semesterId'))
  const school = actor.kodeSekolah!
  if (![guruId, rombelId, mataPelajaranId, semesterId].every((n) => Number.isInteger(n) && n > 0)) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=invalid`)

  const [guru, rombel, subject, semester, existing] = await Promise.all([
    prisma.guru.findFirst({ where: { id: guruId, kodeSekolah: school, aktif: true, deletedAt: null }, select: { id: true } }),
    prisma.rombel.findFirst({ where: { id: rombelId, kodeSekolah: school }, select: { id: true } }),
    prisma.mataPelajaran.findFirst({ where: { id: mataPelajaranId, kodeSekolah: school, aktif: true }, select: { id: true } }),
    prisma.semester.findFirst({ where: { id: semesterId, kodeSekolah: school }, select: { id: true } }),
    id ? prisma.penugasanGuru.findFirst({ where: { id, kodeSekolah: school }, select: { id: true } }) : Promise.resolve(true),
  ])
  if (!guru || !rombel || !subject || !semester || !existing) redirect(`${route}?error=invalid`)
  const duplicate = await prisma.penugasanGuru.findFirst({ where: { kodeSekolah: school, guruId, rombelId, mataPelajaranId, semesterId, ...(id ? { id: { not: id } } : {}) }, select: { id: true } })
  if (duplicate) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=duplicate`)

  const saved = id
    ? await prisma.penugasanGuru.update({ where: { id }, data: { guruId, rombelId, mataPelajaranId, semesterId } })
    : await prisma.penugasanGuru.create({ data: { kodeSekolah: school, guruId, rombelId, mataPelajaranId, semesterId } })
  await prisma.aktivitasLog.create({ data: { kodeSekolah: school, userId: Number(actor.id), aksi: id ? 'update' : 'create', modul: 'penugasan_guru', subjekTipe: 'PenugasanGuru', subjekId: saved.id, deskripsi: `${id ? 'Perbarui' : 'Tambah'} penugasan guru #${guruId}` } })
  revalidatePath(route)
  redirect(`${route}?success=${id ? 'updated' : 'created'}`)
}

export async function deletePenugasan(data: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(val(data, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect(`${route}?error=invalid`)
  const assignment = await prisma.penugasanGuru.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! }, select: { id: true, guru: { select: { nama: true } } } })
  if (!assignment) redirect(`${route}?error=not-found`)
  if (await prisma.jadwalPelajaran.count({ where: { penugasanGuruId: id, kodeSekolah: actor.kodeSekolah! } })) redirect(`${route}?error=in-use`)
  await prisma.$transaction([
    prisma.penugasanGuru.delete({ where: { id } }),
    prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'delete', modul: 'penugasan_guru', subjekTipe: 'PenugasanGuru', subjekId: id, deskripsi: `Hapus penugasan guru ${assignment.guru.nama}` } }),
  ])
  revalidatePath(route)
  redirect(`${route}?success=deleted`)
}
