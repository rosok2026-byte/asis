'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

async function getKode() {
  const session = await auth()
  const kode = (session?.user as any)?.kodeSekolah as string
  if (!kode) throw new Error('Unauthorized')
  return kode
}

// ── Penugasan ─────────────────────────────────────────────────────

export async function createPenugasan(formData: FormData) {
  const kode = await getKode()
  await prisma.penugasanGuru.create({
    data: {
      kodeSekolah: kode,
      guruId: Number(formData.get('guruId')),
      rombelId: Number(formData.get('rombelId')),
      mataPelajaranId: Number(formData.get('mataPelajaranId')),
      semesterId: Number(formData.get('semesterId')),
    },
  })
  revalidatePath('/akademik/penugasan')
  redirect('/akademik/penugasan')
}

export async function deletePenugasan(id: number) {
  const kode = await getKode()
  await prisma.penugasanGuru.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/akademik/penugasan')
}

// ── Wali Kelas ────────────────────────────────────────────────────

export async function createWaliKelas(formData: FormData) {
  const kode = await getKode()
  await prisma.waliKelas.create({
    data: {
      kodeSekolah: kode,
      guruId: Number(formData.get('guruId')),
      rombelId: Number(formData.get('rombelId')),
      tahunAjaranId: Number(formData.get('tahunAjaranId')),
    },
  })
  revalidatePath('/akademik/wali-kelas')
  redirect('/akademik/wali-kelas')
}

export async function updateWaliKelas(id: number, formData: FormData) {
  const kode = await getKode()
  await prisma.waliKelas.updateMany({
    where: { id, kodeSekolah: kode },
    data: {
      guruId: Number(formData.get('guruId')),
      rombelId: Number(formData.get('rombelId')),
      tahunAjaranId: Number(formData.get('tahunAjaranId')),
    },
  })
  revalidatePath('/akademik/wali-kelas')
  redirect('/akademik/wali-kelas')
}

export async function deleteWaliKelas(id: number) {
  const kode = await getKode()
  await prisma.waliKelas.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/akademik/wali-kelas')
}

// ── Jadwal ────────────────────────────────────────────────────────

export async function createJadwal(formData: FormData) {
  const kode = await getKode()
  const semesterId = Number(formData.get('semesterId'))
  const rombelId = Number(formData.get('rombelId'))
  const penugasanGuruId = Number(formData.get('penugasanGuruId'))
  const hari = Number(formData.get('hari'))
  const jamMulai = formData.get('jamMulai') as string
  const jamSelesai = formData.get('jamSelesai') as string
  const ruangan = (formData.get('ruangan') as string) || null

  // Cek bentrok rombel
  const bentrokRombel = await prisma.jadwalPelajaran.findFirst({
    where: { kodeSekolah: kode, semesterId, rombelId, hari, jamMulai },
  })
  if (bentrokRombel) throw new Error('Bentrok jadwal: rombel sudah ada jadwal di jam tersebut')

  // Cek bentrok guru
  const penugasan = await prisma.penugasanGuru.findUnique({ where: { id: penugasanGuruId } })
  if (penugasan) {
    const penugasanIds = await prisma.penugasanGuru.findMany({
      where: { kodeSekolah: kode, guruId: penugasan.guruId, semesterId },
      select: { id: true },
    })
    const bentrokGuru = await prisma.jadwalPelajaran.findFirst({
      where: { kodeSekolah: kode, semesterId, hari, jamMulai, penugasanGuruId: { in: penugasanIds.map(p => p.id) } },
    })
    if (bentrokGuru) throw new Error('Bentrok jadwal: guru sudah mengajar di jam tersebut')
  }

  await prisma.jadwalPelajaran.create({
    data: { kodeSekolah: kode, semesterId, rombelId, penugasanGuruId, hari, jamMulai, jamSelesai, ruangan },
  })
  revalidatePath('/akademik/jadwal')
  redirect('/akademik/jadwal')
}

export async function updateJadwal(id: number, formData: FormData) {
  const kode = await getKode()
  await prisma.jadwalPelajaran.updateMany({
    where: { id, kodeSekolah: kode },
    data: {
      hari: Number(formData.get('hari')),
      jamMulai: formData.get('jamMulai') as string,
      jamSelesai: formData.get('jamSelesai') as string,
      ruangan: (formData.get('ruangan') as string) || null,
    },
  })
  revalidatePath('/akademik/jadwal')
  redirect('/akademik/jadwal')
}

export async function deleteJadwal(id: number) {
  const kode = await getKode()
  await prisma.jadwalPelajaran.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/akademik/jadwal')
}

// ── Penilaian ─────────────────────────────────────────────────────

export async function createPenilaian(formData: FormData) {
  const kode = await getKode()
  await prisma.penilaian.create({
    data: {
      kodeSekolah: kode,
      siswaId: Number(formData.get('siswaId')),
      penugasanGuruId: Number(formData.get('penugasanGuruId')),
      semesterId: Number(formData.get('semesterId')),
      jenisNilai: formData.get('jenisNilai') as string,
      nilai: Number(formData.get('nilai')),
      catatan: (formData.get('catatan') as string) || null,
    },
  })
  revalidatePath('/akademik/penilaian')
  redirect('/akademik/penilaian')
}

export async function updatePenilaian(id: number, formData: FormData) {
  const kode = await getKode()
  await prisma.penilaian.updateMany({
    where: { id, kodeSekolah: kode },
    data: {
      jenisNilai: formData.get('jenisNilai') as string,
      nilai: Number(formData.get('nilai')),
      catatan: (formData.get('catatan') as string) || null,
    },
  })
  revalidatePath('/akademik/penilaian')
  redirect('/akademik/penilaian')
}

export async function deletePenilaian(id: number) {
  const kode = await getKode()
  await prisma.penilaian.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/akademik/penilaian')
}
