'use server'

import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const JENJANG = ['SD', 'SMP', 'SMA', 'SMK', 'MI', 'MTs', 'MA']

function value(formData: FormData, key: string): string {
  return String(formData.get(key) ?? '').trim()
}

function schoolData(formData: FormData) {
  const nama = value(formData, 'nama')
  const jenjang = value(formData, 'jenjang')
  const email = value(formData, 'email')
  const website = value(formData, 'website')
  if (!nama || nama.length > 200 || !JENJANG.includes(jenjang)) return null
  if (email && (!/^\S+@\S+\.\S+$/.test(email) || email.length > 100)) return null
  if (website && (!/^https?:\/\//.test(website) || website.length > 100)) return null

  return {
    nama,
    jenjang,
    npsn: value(formData, 'npsn') || null,
    kota: value(formData, 'kota') || null,
    provinsi: value(formData, 'provinsi') || null,
    telepon: value(formData, 'telepon') || null,
    email: email || null,
    website: website || null,
    catatan: value(formData, 'catatan') || null,
  }
}

export async function createSchool(formData: FormData) {
  const actor = await requireRole(['platform_admin'])
  const kodeSekolah = value(formData, 'kodeSekolah').toUpperCase()
  const data = schoolData(formData)
  const adminUsername = value(formData, 'adminUsername')
  const adminName = value(formData, 'adminName')
  const adminPassword = value(formData, 'adminPassword')

  if (!/^[A-Z0-9]{1,20}$/.test(kodeSekolah) || !data || !/^[A-Za-z0-9_-]{1,50}$/.test(adminUsername) || !adminName || adminName.length > 100 || adminPassword.length < 8) {
    redirect('/platform/sekolah/create?error=invalid')
  }

  const exists = await prisma.sekolah.findUnique({ where: { kodeSekolah }, select: { id: true } })
  if (exists) redirect('/platform/sekolah/create?error=duplicate')

  const password = await bcrypt.hash(adminPassword, 12)
  await prisma.$transaction(async (tx) => {
    const school = await tx.sekolah.create({
      data: { ...data, kodeSekolah, status: 'aktif', aktifSejak: new Date() },
    })
    await tx.user.create({
      data: {
        kodeSekolah,
        name: adminName,
        username: adminUsername,
        password,
        tipe: 'sekolah',
        role: 'admin_sekolah',
        aktif: true,
      },
    })
    await tx.aktivitasLog.create({
      data: {
        aksi: 'create',
        modul: 'sekolah',
        subjekTipe: 'Sekolah',
        subjekId: school.id,
        deskripsi: `Sekolah baru: ${school.nama} (${school.kodeSekolah})`,
        userId: Number(actor.id),
      },
    })
  })

  revalidatePath('/dashboard')
  revalidatePath('/platform/sekolah')
  redirect('/platform/sekolah?success=created')
}

export async function updateSchool(formData: FormData) {
  const actor = await requireRole(['platform_admin'])
  const id = Number(value(formData, 'id'))
  const data = schoolData(formData)
  if (!Number.isInteger(id) || id < 1 || !data) redirect('/platform/sekolah?error=invalid')

  const school = await prisma.sekolah.update({ where: { id }, data })
  await prisma.aktivitasLog.create({
    data: {
      aksi: 'update', modul: 'sekolah', subjekTipe: 'Sekolah', subjekId: school.id,
      deskripsi: `Update sekolah: ${school.nama}`, userId: Number(actor.id),
    },
  })
  revalidatePath('/platform/sekolah')
  revalidatePath(`/platform/sekolah/${id}`)
  redirect(`/platform/sekolah/${id}?success=updated`)
}

export async function toggleSchoolStatus(formData: FormData) {
  const actor = await requireRole(['platform_admin'])
  const id = Number(value(formData, 'id'))
  if (!Number.isInteger(id) || id < 1) redirect('/platform/sekolah?error=invalid')

  const current = await prisma.sekolah.findUnique({ where: { id } })
  if (!current) redirect('/platform/sekolah?error=not-found')
  const active = current.status !== 'aktif'
  const school = await prisma.sekolah.update({
    where: { id },
    data: { status: active ? 'aktif' : 'nonaktif', nonaktifSejak: active ? null : new Date() },
  })
  await prisma.aktivitasLog.create({
    data: {
      aksi: 'update', modul: 'sekolah', subjekTipe: 'Sekolah', subjekId: school.id,
      deskripsi: `Sekolah ${school.nama} ${active ? 'diaktifkan' : 'dinonaktifkan'}.`, userId: Number(actor.id),
    },
  })
  revalidatePath('/dashboard')
  revalidatePath('/platform/sekolah')
  revalidatePath(`/platform/sekolah/${id}`)
  redirect(`/platform/sekolah/${id}?success=${active ? 'activated' : 'deactivated'}`)
}
