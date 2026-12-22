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

export async function createGuru(formData: FormData) {
  const kode = await getKode()
  let userId: number | null = null
  if (formData.get('buatAkun') === '1') {
    const user = await prisma.user.create({
      data: {
        kodeSekolah: kode,
        name: formData.get('nama') as string,
        username: formData.get('username') as string,
        password: await bcrypt.hash(formData.get('password') as string, 10),
        tipe: 'sekolah', role: 'guru', aktif: true,
      },
    })
    userId = user.id
  }
  await prisma.guru.create({
    data: {
      kodeSekolah: kode, userId,
      nama: formData.get('nama') as string,
      jenisKelamin: formData.get('jenisKelamin') as string,
      nip: (formData.get('nip') as string) || null,
      nuptk: (formData.get('nuptk') as string) || null,
      tempatLahir: (formData.get('tempatLahir') as string) || null,
      tanggalLahir: formData.get('tanggalLahir') ? new Date(formData.get('tanggalLahir') as string) : null,
      agama: (formData.get('agama') as string) || null,
      noHp: (formData.get('noHp') as string) || null,
      email: (formData.get('email') as string) || null,
      alamat: (formData.get('alamat') as string) || null,
      pendidikanTerakhir: (formData.get('pendidikanTerakhir') as string) || null,
      statusKepegawaian: (formData.get('statusKepegawaian') as string) || null,
      aktif: true,
    },
  })
  revalidatePath('/kepegawaian/guru')
  redirect('/kepegawaian/guru')
}

export async function updateGuru(id: number, formData: FormData) {
  const kode = await getKode()
  await prisma.guru.updateMany({
    where: { id, kodeSekolah: kode },
    data: {
      nama: formData.get('nama') as string,
      jenisKelamin: formData.get('jenisKelamin') as string,
      nip: (formData.get('nip') as string) || null,
      nuptk: (formData.get('nuptk') as string) || null,
      tempatLahir: (formData.get('tempatLahir') as string) || null,
      tanggalLahir: formData.get('tanggalLahir') ? new Date(formData.get('tanggalLahir') as string) : null,
      agama: (formData.get('agama') as string) || null,
      noHp: (formData.get('noHp') as string) || null,
      email: (formData.get('email') as string) || null,
      alamat: (formData.get('alamat') as string) || null,
      pendidikanTerakhir: (formData.get('pendidikanTerakhir') as string) || null,
      statusKepegawaian: (formData.get('statusKepegawaian') as string) || null,
    },
  })
  revalidatePath('/kepegawaian/guru')
  redirect('/kepegawaian/guru')
}

export async function deleteGuru(id: number) {
  const kode = await getKode()
  await prisma.guru.updateMany({ where: { id, kodeSekolah: kode }, data: { deletedAt: new Date() } })
  revalidatePath('/kepegawaian/guru')
}
