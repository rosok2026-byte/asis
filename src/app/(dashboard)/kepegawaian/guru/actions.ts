'use server'

import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const
const route = '/kepegawaian/guru'
const read = (form: FormData, key: string) => String(form.get(key) ?? '').trim()
function parseDate(value: string) {
  if (!value) return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? undefined : date
}

function teacherData(form: FormData) {
  const nama = read(form, 'nama')
  const jenisKelamin = read(form, 'jenisKelamin')
  const tanggalLahir = parseDate(read(form, 'tanggalLahir'))
  const email = read(form, 'email')
  const pendidikan = read(form, 'pendidikanTerakhir')
  const statusKepegawaian = read(form, 'statusKepegawaian')
  if (!nama || nama.length > 200 || !['L', 'P'].includes(jenisKelamin) || tanggalLahir === undefined) return null
  if (read(form, 'nip').length > 30 || read(form, 'nuptk').length > 20 || read(form, 'tempatLahir').length > 100 || read(form, 'agama').length > 30 || read(form, 'noHp').length > 20 || (email && (!/^\S+@\S+\.\S+$/.test(email) || email.length > 100))) return null
  if (pendidikan && !['D3', 'S1', 'S2', 'S3'].includes(pendidikan)) return null
  if (statusKepegawaian && !['PNS', 'PPPK', 'GTY', 'GTT', 'Honorer'].includes(statusKepegawaian)) return null
  return { nama, nip: read(form, 'nip') || null, nuptk: read(form, 'nuptk') || null, jenisKelamin, tempatLahir: read(form, 'tempatLahir') || null, tanggalLahir, agama: read(form, 'agama') || null, noHp: read(form, 'noHp') || null, email: email || null, alamat: read(form, 'alamat') || null, pendidikanTerakhir: pendidikan || null, statusKepegawaian: statusKepegawaian || null }
}

export async function createTeacher(form: FormData) {
  const actor = await requireRole([...roles])
  const data = teacherData(form)
  const createAccount = form.get('buatAkun') === 'true'
  const username = read(form, 'username')
  const password = String(form.get('password') ?? '')
  if (!data) redirect(`${route}/create?error=invalid`)
  if (createAccount && (!/^[A-Za-z0-9_-]{1,50}$/.test(username) || password.length < 6 || await prisma.user.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, username }, select: { id: true } }))) redirect(`${route}/create?error=account`)

  await prisma.$transaction(async (tx) => {
    const user = createAccount ? await tx.user.create({ data: { kodeSekolah: actor.kodeSekolah!, name: data.nama, username, password: await bcrypt.hash(password, 12), tipe: 'sekolah', role: 'guru', aktif: true }, select: { id: true } }) : null
    const teacher = await tx.guru.create({ data: { ...data, kodeSekolah: actor.kodeSekolah!, userId: user?.id ?? null, aktif: true } })
    await tx.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'create', modul: 'guru', subjekTipe: 'Guru', subjekId: teacher.id, deskripsi: `Tambah guru: ${teacher.nama}` } })
  })
  revalidatePath(route)
  redirect(`${route}?success=created`)
}

export async function updateTeacher(form: FormData) {
  const actor = await requireRole([...roles])
  const id = Number(read(form, 'id'))
  const data = teacherData(form)
  if (!Number.isInteger(id) || id < 1 || !data) redirect(`${route}?error=invalid`)
  const teacher = await prisma.guru.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah!, deletedAt: null }, select: { id: true } })
  if (!teacher) redirect(`${route}?error=not-found`)
  await prisma.guru.update({ where: { id }, data: { ...data, aktif: form.get('aktif') === 'true' } })
  await prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'update', modul: 'guru', subjekTipe: 'Guru', subjekId: id, deskripsi: `Perbarui data guru ${data.nama}` } })
  revalidatePath(route)
  revalidatePath(`${route}/${id}`)
  redirect(`${route}/${id}?success=updated`)
}

export async function archiveTeacher(form: FormData) {
  const actor = await requireRole(['admin_sekolah'])
  const id = Number(read(form, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect(`${route}?error=invalid`)
  const teacher = await prisma.guru.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah!, deletedAt: null } })
  if (!teacher) redirect(`${route}?error=not-found`)
  const [assignments, homerooms] = await Promise.all([
    prisma.penugasanGuru.count({ where: { guruId: id, kodeSekolah: actor.kodeSekolah! } }),
    prisma.waliKelas.count({ where: { guruId: id, kodeSekolah: actor.kodeSekolah! } }),
  ])
  if (assignments + homerooms) redirect(`${route}?error=in-use`)
  await prisma.$transaction([
    prisma.guru.update({ where: { id }, data: { deletedAt: new Date() } }),
    prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'delete', modul: 'guru', subjekTipe: 'Guru', subjekId: id, deskripsi: `Arsipkan data guru ${teacher.nama}` } }),
  ])
  revalidatePath(route)
  redirect(`${route}?success=archived`)
}
