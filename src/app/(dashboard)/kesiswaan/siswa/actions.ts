'use server'

import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const editors = ['admin_sekolah', 'tata_usaha'] as const
const route = '/kesiswaan/siswa'
const read = (data: FormData, key: string) => String(data.get(key) ?? '').trim()
function dateValue(value: string) {
  if (!value) return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? undefined : date
}

function studentData(formData: FormData) {
  const nis = read(formData, 'nis')
  const nama = read(formData, 'nama')
  const jenisKelamin = read(formData, 'jenisKelamin')
  const tanggalLahir = dateValue(read(formData, 'tanggalLahir'))
  const tahunMasuk = read(formData, 'tahunMasuk')
  const status = read(formData, 'status')
  if (!nis || nis.length > 20 || !nama || nama.length > 200 || !['L', 'P'].includes(jenisKelamin) || tanggalLahir === undefined) return null
  if (read(formData, 'nisn').length > 20 || read(formData, 'tempatLahir').length > 100 || read(formData, 'agama').length > 30 || read(formData, 'noHp').length > 20) return null
  if (tahunMasuk && !/^\d{4}$/.test(tahunMasuk)) return null
  if (status && !['aktif', 'lulus', 'keluar', 'pindah'].includes(status)) return null
  return {
    nis,
    nisn: read(formData, 'nisn') || null,
    nama,
    jenisKelamin,
    tempatLahir: read(formData, 'tempatLahir') || null,
    tanggalLahir,
    agama: read(formData, 'agama') || null,
    alamat: read(formData, 'alamat') || null,
    noHp: read(formData, 'noHp') || null,
    tahunMasuk: tahunMasuk || null,
    ...(status ? { status } : {}),
  }
}

export async function createStudent(formData: FormData) {
  const actor = await requireRole([...editors])
  const data = studentData(formData)
  const createAccount = formData.get('buatAkun') === 'true'
  const username = read(formData, 'username')
  const password = String(formData.get('password') ?? '')
  if (!data) redirect(`${route}/create?error=invalid`)
  const duplicateNis = await prisma.siswa.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, nis: data.nis }, select: { id: true } })
  if (duplicateNis) redirect(`${route}/create?error=nis`)
  if (createAccount && (!/^[A-Za-z0-9_-]{1,50}$/.test(username) || password.length < 6 || await prisma.user.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, username }, select: { id: true } }))) redirect(`${route}/create?error=account`)

  await prisma.$transaction(async (tx) => {
    const user = createAccount ? await tx.user.create({
      data: { kodeSekolah: actor.kodeSekolah!, name: data.nama, username, password: await bcrypt.hash(password, 12), tipe: 'sekolah', role: 'siswa', aktif: true },
      select: { id: true },
    }) : null
    const student = await tx.siswa.create({ data: { ...data, kodeSekolah: actor.kodeSekolah!, userId: user?.id ?? null, status: 'aktif' } })
    await tx.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'create', modul: 'siswa', subjekTipe: 'Siswa', subjekId: student.id, deskripsi: `Tambah siswa: ${student.nama} (${student.nis})` } })
  })
  revalidatePath(route)
  redirect(`${route}?success=created`)
}

export async function updateStudent(formData: FormData) {
  const actor = await requireRole([...editors])
  const id = Number(read(formData, 'id'))
  const data = studentData(formData)
  if (!Number.isInteger(id) || id < 1 || !data) redirect(`${route}?error=invalid`)
  const student = await prisma.siswa.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah!, deletedAt: null }, select: { id: true } })
  if (!student) redirect(`${route}?error=not-found`)
  if (await prisma.siswa.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, nis: data.nis, id: { not: id } }, select: { id: true } })) redirect(`${route}/${id}/edit?error=nis`)
  await prisma.siswa.update({ where: { id }, data })
  await prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'update', modul: 'siswa', subjekTipe: 'Siswa', subjekId: id, deskripsi: `Perbarui data siswa ${data.nama}` } })
  revalidatePath(route)
  revalidatePath(`${route}/${id}`)
  redirect(`${route}/${id}?success=updated`)
}

export async function archiveStudent(formData: FormData) {
  const actor = await requireRole(['admin_sekolah'])
  const id = Number(read(formData, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect(`${route}?error=invalid`)
  const student = await prisma.siswa.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah!, deletedAt: null } })
  if (!student) redirect(`${route}?error=not-found`)
  await prisma.$transaction([
    prisma.siswa.update({ where: { id }, data: { deletedAt: new Date() } }),
    prisma.aktivitasLog.create({ data: { kodeSekolah: actor.kodeSekolah, userId: Number(actor.id), aksi: 'delete', modul: 'siswa', subjekTipe: 'Siswa', subjekId: id, deskripsi: `Arsipkan data siswa ${student.nama}` } }),
  ])
  revalidatePath(route)
  redirect(`${route}?success=archived`)
}

export async function saveStudentPlacement(formData: FormData) {
  const actor = await requireRole([...editors])
  const id = Number(read(formData, 'id'))
  const rombelId = Number(read(formData, 'rombelId'))
  const nomorAbsen = read(formData, 'nomorAbsen')
  const school = actor.kodeSekolah!
  if (!Number.isInteger(id) || id < 1 || (read(formData, 'rombelId') && (!Number.isInteger(rombelId) || rombelId < 1)) || nomorAbsen.length > 10) {
    redirect(`${route}/${id}/penempatan?error=invalid`)
  }

  const [student, year] = await Promise.all([
    prisma.siswa.findFirst({ where: { id, kodeSekolah: school, deletedAt: null }, select: { id: true, nama: true, status: true } }),
    prisma.tahunAjaran.findFirst({ where: { kodeSekolah: school, aktif: true }, select: { id: true, nama: true } }),
  ])
  if (!student) redirect(`${route}?error=not-found`)
  if (!year) redirect(`${route}/${id}/penempatan?error=no-year`)
  if (student.status !== 'aktif') redirect(`${route}/${id}/penempatan?error=inactive`)

  const current = await prisma.siswaRombel.findFirst({ where: { kodeSekolah: school, siswaId: id, tahunAjaranId: year.id }, select: { id: true, rombelId: true } })
  if (!read(formData, 'rombelId')) {
    if (current) {
      await prisma.$transaction([
        prisma.siswaRombel.delete({ where: { id: current.id } }),
        prisma.aktivitasLog.create({ data: { kodeSekolah: school, userId: Number(actor.id), aksi: 'delete', modul: 'siswa_rombel', subjekTipe: 'SiswaRombel', subjekId: current.id, deskripsi: `Hapus penempatan ${student.nama} dari tahun ajaran ${year.nama}` } }),
      ])
    }
    revalidatePath(route)
    revalidatePath(`${route}/${id}`)
    redirect(`${route}/${id}?success=placement-removed`)
  }

  const rombel = await prisma.rombel.findFirst({ where: { id: rombelId, kodeSekolah: school, tahunAjaranId: year.id }, select: { id: true, nama: true, kapasitas: true } })
  if (!rombel) redirect(`${route}/${id}/penempatan?error=invalid`)
  if (rombel.id !== current?.rombelId) {
    const count = await prisma.siswaRombel.count({ where: { kodeSekolah: school, rombelId: rombel.id } })
    if (count >= rombel.kapasitas) redirect(`${route}/${id}/penempatan?error=full`)
  }

  await prisma.$transaction(async (tx) => {
    const placement = current
      ? await tx.siswaRombel.update({ where: { id: current.id }, data: { rombelId: rombel.id, nomorAbsen: nomorAbsen || null } })
      : await tx.siswaRombel.create({ data: { kodeSekolah: school, siswaId: id, rombelId: rombel.id, tahunAjaranId: year.id, nomorAbsen: nomorAbsen || null } })
    await tx.aktivitasLog.create({ data: { kodeSekolah: school, userId: Number(actor.id), aksi: current ? 'update' : 'create', modul: 'siswa_rombel', subjekTipe: 'SiswaRombel', subjekId: placement.id, deskripsi: `${current ? 'Perbarui' : 'Tempatkan'} ${student.nama} di ${rombel.nama} (${year.nama})` } })
  })
  revalidatePath(route)
  revalidatePath(`${route}/${id}`)
  redirect(`${route}/${id}?success=placement-saved`)
}
