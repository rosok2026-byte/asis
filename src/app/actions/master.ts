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

// ── Tahun Ajaran ─────────────────────────────────────────────────

export async function createTahunAjaran(formData: FormData) {
  const kode = await getKode()
  await prisma.tahunAjaran.create({
    data: {
      kodeSekolah:    kode,
      nama:           formData.get('nama') as string,
      tanggalMulai:   new Date(formData.get('tanggalMulai') as string),
      tanggalSelesai: new Date(formData.get('tanggalSelesai') as string),
    },
  })
  revalidatePath('/master/tahun-ajaran')
  redirect('/master/tahun-ajaran')
}

export async function updateTahunAjaran(id: number, formData: FormData) {
  const kode = await getKode()
  await prisma.tahunAjaran.updateMany({
    where: { id, kodeSekolah: kode },
    data: {
      nama:           formData.get('nama') as string,
      tanggalMulai:   new Date(formData.get('tanggalMulai') as string),
      tanggalSelesai: new Date(formData.get('tanggalSelesai') as string),
    },
  })
  revalidatePath('/master/tahun-ajaran')
  redirect('/master/tahun-ajaran')
}

export async function deleteTahunAjaran(id: number) {
  const kode = await getKode()
  const ta = await prisma.tahunAjaran.findFirst({ where: { id, kodeSekolah: kode } })
  if (ta?.aktif) throw new Error('Tidak bisa menghapus tahun ajaran yang aktif')
  await prisma.tahunAjaran.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/master/tahun-ajaran')
}

export async function aktifkanTahunAjaran(id: number) {
  const kode = await getKode()
  await prisma.tahunAjaran.updateMany({ where: { kodeSekolah: kode }, data: { aktif: false } })
  await prisma.tahunAjaran.updateMany({ where: { id, kodeSekolah: kode }, data: { aktif: true } })
  revalidatePath('/master/tahun-ajaran')
}

// ── Semester ─────────────────────────────────────────────────────

export async function createSemester(formData: FormData) {
  const kode = await getKode()
  await prisma.semester.create({
    data: {
      kodeSekolah:    kode,
      tahunAjaranId:  Number(formData.get('tahunAjaranId')),
      nomor:          formData.get('nomor') as string,
      tanggalMulai:   new Date(formData.get('tanggalMulai') as string),
      tanggalSelesai: new Date(formData.get('tanggalSelesai') as string),
    },
  })
  revalidatePath('/master/semester')
  redirect('/master/semester')
}

export async function aktifkanSemester(id: number) {
  const kode = await getKode()
  const sem = await prisma.semester.findFirst({ where: { id, kodeSekolah: kode } })
  if (!sem) return
  await prisma.semester.updateMany({ where: { kodeSekolah: kode, tahunAjaranId: sem.tahunAjaranId }, data: { aktif: false } })
  await prisma.semester.updateMany({ where: { id, kodeSekolah: kode }, data: { aktif: true } })
  revalidatePath('/master/semester')
}

export async function deleteSemester(id: number) {
  const kode = await getKode()
  await prisma.semester.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/master/semester')
}

// ── Kelas ─────────────────────────────────────────────────────────

export async function createKelas(formData: FormData) {
  const kode = await getKode()
  await prisma.kelas.create({
    data: {
      kodeSekolah: kode,
      nama:        formData.get('nama') as string,
      tingkat:     Number(formData.get('tingkat')),
    },
  })
  revalidatePath('/master/kelas')
  redirect('/master/kelas')
}

export async function updateKelas(id: number, formData: FormData) {
  const kode = await getKode()
  await prisma.kelas.updateMany({
    where: { id, kodeSekolah: kode },
    data: { nama: formData.get('nama') as string, tingkat: Number(formData.get('tingkat')) },
  })
  revalidatePath('/master/kelas')
  redirect('/master/kelas')
}

export async function deleteKelas(id: number) {
  const kode = await getKode()
  await prisma.kelas.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/master/kelas')
}

// ── Rombel ────────────────────────────────────────────────────────

export async function createRombel(formData: FormData) {
  const kode = await getKode()
  await prisma.rombel.create({
    data: {
      kodeSekolah:   kode,
      tahunAjaranId: Number(formData.get('tahunAjaranId')),
      kelasId:       Number(formData.get('kelasId')),
      nama:          formData.get('nama') as string,
      ruangan:       (formData.get('ruangan') as string) || null,
      kapasitas:     Number(formData.get('kapasitas') || 32),
    },
  })
  revalidatePath('/master/rombel')
  redirect('/master/rombel')
}

export async function deleteRombel(id: number) {
  const kode = await getKode()
  await prisma.rombel.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/master/rombel')
}

export async function updateRombel(id: number, formData: FormData) {
  const kode = await getKode()
  await prisma.rombel.updateMany({
    where: { id, kodeSekolah: kode },
    data: {
      kelasId:   Number(formData.get('kelasId')),
      nama:      formData.get('nama') as string,
      ruangan:   (formData.get('ruangan') as string) || null,
      kapasitas: Number(formData.get('kapasitas') || 32),
    },
  })
  revalidatePath('/master/rombel')
  redirect('/master/rombel')
}

// ── Mata Pelajaran ────────────────────────────────────────────────

export async function createMataPelajaran(formData: FormData) {
  const kode = await getKode()
  await prisma.mataPelajaran.create({
    data: {
      kodeSekolah: kode,
      kode:        formData.get('kode') as string,
      nama:        formData.get('nama') as string,
      kelompok:    (formData.get('kelompok') as string) || null,
    },
  })
  revalidatePath('/master/mata-pelajaran')
  redirect('/master/mata-pelajaran')
}

export async function deleteMataPelajaran(id: number) {
  const kode = await getKode()
  await prisma.mataPelajaran.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/master/mata-pelajaran')
}

export async function updateMataPelajaran(id: number, formData: FormData) {
  const kode = await getKode()
  await prisma.mataPelajaran.updateMany({
    where: { id, kodeSekolah: kode },
    data: {
      kode:     formData.get('kode') as string,
      nama:     formData.get('nama') as string,
      kelompok: (formData.get('kelompok') as string) || null,
    },
  })
  revalidatePath('/master/mata-pelajaran')
  redirect('/master/mata-pelajaran')
}
