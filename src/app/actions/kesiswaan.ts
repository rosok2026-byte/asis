'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

async function getKode() {
  const session = await auth()
  const kode = (session?.user as any)?.kodeSekolah as string
  if (!kode) throw new Error('Unauthorized')
  return kode
}

export async function createSiswa(formData: FormData) {
  const kode = await getKode()

  let userId: number | null = null
  if (formData.get('buatAkun') === '1') {
    const username = formData.get('username') as string
    const password = formData.get('password') as string
    const user = await prisma.user.create({
      data: { kodeSekolah: kode, name: formData.get('nama') as string, username, password: await bcrypt.hash(password, 10), tipe: 'sekolah', role: 'siswa', aktif: true },
    })
    userId = user.id
  }

  await prisma.siswa.create({
    data: {
      kodeSekolah:   kode,
      userId,
      nis:           formData.get('nis') as string,
      nisn:          (formData.get('nisn') as string) || null,
      nama:          formData.get('nama') as string,
      jenisKelamin:  formData.get('jenisKelamin') as string,
      tempatLahir:   (formData.get('tempatLahir') as string) || null,
      tanggalLahir:  formData.get('tanggalLahir') ? new Date(formData.get('tanggalLahir') as string) : null,
      agama:         (formData.get('agama') as string) || null,
      alamat:        (formData.get('alamat') as string) || null,
      noHp:          (formData.get('noHp') as string) || null,
      tahunMasuk:    (formData.get('tahunMasuk') as string) || null,
      status:        'aktif',
    },
  })
  revalidatePath('/kesiswaan/siswa')
  redirect('/kesiswaan/siswa')
}

export async function updateSiswa(id: number, formData: FormData) {
  const kode = await getKode()
  await prisma.siswa.updateMany({
    where: { id, kodeSekolah: kode },
    data: {
      nis:          formData.get('nis') as string,
      nisn:         (formData.get('nisn') as string) || null,
      nama:         formData.get('nama') as string,
      jenisKelamin: formData.get('jenisKelamin') as string,
      tempatLahir:  (formData.get('tempatLahir') as string) || null,
      tanggalLahir: formData.get('tanggalLahir') ? new Date(formData.get('tanggalLahir') as string) : null,
      agama:        (formData.get('agama') as string) || null,
      alamat:       (formData.get('alamat') as string) || null,
      noHp:         (formData.get('noHp') as string) || null,
      status:       formData.get('status') as string,
    },
  })
  revalidatePath('/kesiswaan/siswa')
  redirect('/kesiswaan/siswa')
}

export async function deleteSiswa(id: number) {
  const kode = await getKode()
  await prisma.siswa.updateMany({ where: { id, kodeSekolah: kode }, data: { deletedAt: new Date() } })
  revalidatePath('/kesiswaan/siswa')
}

export async function createOrangTua(formData: FormData) {
  const kode = await getKode()
  let userId: number | null = null
  if (formData.get('buatAkun') === '1') {
    const user = await prisma.user.create({
      data: { kodeSekolah: kode, name: formData.get('nama') as string, username: formData.get('username') as string, password: await bcrypt.hash(formData.get('password') as string, 10), tipe: 'sekolah', role: 'orang_tua', aktif: true },
    })
    userId = user.id
  }
  const ortu = await prisma.orangTua.create({
    data: { kodeSekolah: kode, userId, nama: formData.get('nama') as string, hubungan: (formData.get('hubungan') as string) || null, noHp: (formData.get('noHp') as string) || null, email: (formData.get('email') as string) || null, pekerjaan: (formData.get('pekerjaan') as string) || null, alamat: (formData.get('alamat') as string) || null },
  })
  const siswaIds = formData.getAll('siswaIds[]').map(Number).filter(Boolean)
  for (const siswaId of siswaIds) {
    await prisma.relasiOrangTuaSiswa.create({ data: { kodeSekolah: kode, orangTuaId: ortu.id, siswaId, hubungan: formData.get('hubungan') as string, waliUtama: false } })
  }
  revalidatePath('/kesiswaan/orang-tua')
  redirect('/kesiswaan/orang-tua')
}
