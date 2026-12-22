'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const
const route = '/akademik/jadwal'
const val = (data: FormData, key: string) => String(data.get(key) ?? '').trim()
const bad = (id?: number) => redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=invalid`)

export async function saveJadwal(data: FormData) {
  const actor = await requireRole([...roles]); const school = actor.kodeSekolah!
  const id = Number(val(data, 'id')) || undefined
  const semesterId = Number(val(data, 'semesterId')); const rombelId = Number(val(data, 'rombelId')); const penugasanGuruId = Number(val(data, 'penugasanGuruId'))
  const hari = Number(val(data, 'hari')); const jamMulai = val(data, 'jamMulai'); const jamSelesai = val(data, 'jamSelesai'); const ruangan = val(data, 'ruangan')
  const time = /^([01]\d|2[0-3]):[0-5]\d$/
  if (![semesterId, rombelId, penugasanGuruId, hari].every(Number.isInteger) || semesterId < 1 || rombelId < 1 || penugasanGuruId < 1 || hari < 1 || hari > 6 || !time.test(jamMulai) || !time.test(jamSelesai) || jamSelesai <= jamMulai || ruangan.length > 50) bad(id)
  const [semester, rombel, assignment, current] = await Promise.all([
    prisma.semester.findFirst({ where: { id: semesterId, kodeSekolah: school }, select: { id: true } }),
    prisma.rombel.findFirst({ where: { id: rombelId, kodeSekolah: school }, select: { id: true } }),
    prisma.penugasanGuru.findFirst({ where: { id: penugasanGuruId, kodeSekolah: school, semesterId, rombelId }, select: { id: true, guruId: true } }),
    id ? prisma.jadwalPelajaran.findFirst({ where: { id, kodeSekolah: school }, select: { id: true } }) : Promise.resolve(true),
  ])
  if (!semester || !rombel || !assignment || !current) return bad(id)
  const candidates = await prisma.jadwalPelajaran.findMany({ where: { kodeSekolah: school, semesterId, hari, ...(id ? { id: { not: id } } : {}) }, include: { penugasanGuru: { select: { guruId: true } } } })
  for (const other of candidates) {
    const overlap = jamMulai < other.jamSelesai && jamSelesai > other.jamMulai
    if (!overlap) continue
    if (other.rombelId === rombelId) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=rombel-conflict`)
    if (other.penugasanGuru.guruId === assignment.guruId) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=guru-conflict`)
    if (ruangan && other.ruangan?.toLocaleLowerCase() === ruangan.toLocaleLowerCase()) redirect(`${route}${id ? `/${id}/edit` : '/create'}?error=room-conflict`)
  }
  const saved = id
    ? await prisma.jadwalPelajaran.update({ where: { id }, data: { semesterId, rombelId, penugasanGuruId, hari, jamMulai, jamSelesai, ruangan: ruangan || null } })
    : await prisma.jadwalPelajaran.create({ data: { kodeSekolah: school, semesterId, rombelId, penugasanGuruId, hari, jamMulai, jamSelesai, ruangan: ruangan || null } })
  await prisma.aktivitasLog.create({ data: { kodeSekolah: school, userId: Number(actor.id), aksi: id ? 'update' : 'create', modul: 'jadwal', subjekTipe: 'JadwalPelajaran', subjekId: saved.id, deskripsi: `${id ? 'Perbarui' : 'Tambah'} jadwal hari ${hari}, ${jamMulai}` } })
  revalidatePath(route); revalidatePath('/akademik/jadwal/lihat')
  redirect(`${route}?success=${id ? 'updated' : 'created'}`)
}

export async function deleteJadwal(data: FormData) {
  const actor = await requireRole([...roles]); const id = Number(val(data, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect(`${route}?error=invalid`)
  const row = await prisma.jadwalPelajaran.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! }, select: { id: true, hari: true, jamMulai: true } })
  if (!row) redirect(`${route}?error=not-found`)
  await prisma.$transaction([
    prisma.jadwalPelajaran.delete({ where: { id } }),
    prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'delete', modul: 'jadwal', subjekTipe: 'JadwalPelajaran', subjekId: id, deskripsi: `Hapus jadwal hari ${row.hari}, ${row.jamMulai}` } }),
  ])
  revalidatePath(route); revalidatePath('/akademik/jadwal/lihat'); redirect(`${route}?success=deleted`)
}
