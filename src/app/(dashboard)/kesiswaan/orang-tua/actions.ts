'use server'

import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const editors = ['admin_sekolah', 'tata_usaha'] as const
const route = '/kesiswaan/orang-tua'
const read = (form: FormData, key: string) => String(form.get(key) ?? '').trim()

function parentData(form: FormData) {
  const nama = read(form, 'nama')
  const hubungan = read(form, 'hubungan')
  const jenisKelamin = read(form, 'jenisKelamin')
  const email = read(form, 'email')
  if (!nama || nama.length > 200 || !hubungan || hubungan.length > 30 || (jenisKelamin && !['L', 'P'].includes(jenisKelamin)) || (email && (!/^\S+@\S+\.\S+$/.test(email) || email.length > 100))) return null
  if (read(form, 'nik').length > 20 || read(form, 'noHp').length > 20 || read(form, 'pekerjaan').length > 100) return null
  return { nama, hubungan, jenisKelamin: jenisKelamin || null, email: email || null, nik: read(form, 'nik') || null, noHp: read(form, 'noHp') || null, pekerjaan: read(form, 'pekerjaan') || null, alamat: read(form, 'alamat') || null }
}

async function studentIdsForSchool(form: FormData, kodeSekolah: string) {
  const ids = [...new Set(form.getAll('siswaIds').map((value) => Number(value)).filter((id) => Number.isInteger(id) && id > 0))]
  if (!ids.length) return []
  const count = await prisma.siswa.count({ where: { kodeSekolah, id: { in: ids }, deletedAt: null } })
  return count === ids.length ? ids : null
}

export async function createParent(form: FormData) {
  const actor = await requireRole([...editors])
  const data = parentData(form)
  const students = data ? await studentIdsForSchool(form, actor.kodeSekolah!) : null
  const createAccount = form.get('buatAkun') === 'true'
  const username = read(form, 'username')
  const password = String(form.get('password') ?? '')
  if (!data || students === null) redirect(`${route}/create?error=invalid`)
  if (createAccount && (!/^[A-Za-z0-9_-]{1,50}$/.test(username) || password.length < 6 || await prisma.user.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, username }, select: { id: true } }))) redirect(`${route}/create?error=account`)

  await prisma.$transaction(async (tx) => {
    const user = createAccount ? await tx.user.create({ data: { kodeSekolah: actor.kodeSekolah!, name: data.nama, username, password: await bcrypt.hash(password, 12), tipe: 'sekolah', role: 'orang_tua', aktif: true }, select: { id: true } }) : null
    const parent = await tx.orangTua.create({ data: { ...data, kodeSekolah: actor.kodeSekolah!, userId: user?.id ?? null } })
    if (students.length) await tx.relasiOrangTuaSiswa.createMany({ data: students.map((siswaId) => ({ kodeSekolah: actor.kodeSekolah!, orangTuaId: parent.id, siswaId, hubungan: data.hubungan, waliUtama: false })) })
    await tx.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'create', modul: 'orang_tua', subjekTipe: 'OrangTua', subjekId: parent.id, deskripsi: `Tambah orang tua: ${parent.nama}` } })
  })
  revalidatePath(route)
  redirect(`${route}?success=created`)
}

export async function updateParent(form: FormData) {
  const actor = await requireRole([...editors])
  const id = Number(read(form, 'id'))
  const data = parentData(form)
  const students = data ? await studentIdsForSchool(form, actor.kodeSekolah!) : null
  if (!Number.isInteger(id) || id < 1 || !data || students === null) redirect(`${route}?error=invalid`)
  const parent = await prisma.orangTua.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! }, select: { id: true } })
  if (!parent) redirect(`${route}?error=not-found`)
  await prisma.$transaction(async (tx) => {
    await tx.orangTua.update({ where: { id }, data })
    await tx.relasiOrangTuaSiswa.deleteMany({ where: { orangTuaId: id, kodeSekolah: actor.kodeSekolah! } })
    if (students.length) await tx.relasiOrangTuaSiswa.createMany({ data: students.map((siswaId) => ({ kodeSekolah: actor.kodeSekolah!, orangTuaId: id, siswaId, hubungan: data.hubungan, waliUtama: false })) })
    await tx.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'update', modul: 'orang_tua', subjekTipe: 'OrangTua', subjekId: id, deskripsi: `Perbarui orang tua: ${data.nama}` } })
  })
  revalidatePath(route)
  revalidatePath(`${route}/${id}`)
  redirect(`${route}/${id}?success=updated`)
}

export async function deleteParent(form: FormData) {
  const actor = await requireRole([...editors])
  const id = Number(read(form, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect(`${route}?error=invalid`)
  const parent = await prisma.orangTua.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! } })
  if (!parent) redirect(`${route}?error=not-found`)
  await prisma.$transaction([
    prisma.relasiOrangTuaSiswa.deleteMany({ where: { orangTuaId: id, kodeSekolah: actor.kodeSekolah! } }),
    prisma.orangTua.delete({ where: { id } }),
    prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'delete', modul: 'orang_tua', subjekTipe: 'OrangTua', subjekId: id, deskripsi: `Hapus orang tua: ${parent.nama}` } }),
  ])
  revalidatePath(route)
  redirect(`${route}?success=deleted`)
}
