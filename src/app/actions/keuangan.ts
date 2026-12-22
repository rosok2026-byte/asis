'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

async function getSession() {
  const session = await auth()
  const user = session?.user as any
  if (!user?.kodeSekolah) throw new Error('Unauthorized')
  return { kode: user.kodeSekolah as string, userId: Number(user.id) }
}

export async function createJenisTagihan(formData: FormData) {
  const { kode } = await getSession()
  await prisma.jenisTagihan.create({
    data: {
      kodeSekolah: kode,
      nama: formData.get('nama') as string,
      nominalDefault: formData.get('nominalDefault') ? Number(formData.get('nominalDefault')) : null,
      berulang: formData.get('berulang') === '1',
      aktif: true,
      keterangan: (formData.get('keterangan') as string) || null,
    },
  })
  revalidatePath('/keuangan/jenis-tagihan')
  redirect('/keuangan/jenis-tagihan')
}

export async function updateJenisTagihan(id: number, formData: FormData) {
  const { kode } = await getSession()
  await prisma.jenisTagihan.updateMany({
    where: { id, kodeSekolah: kode },
    data: {
      nama: formData.get('nama') as string,
      nominalDefault: formData.get('nominalDefault') ? Number(formData.get('nominalDefault')) : null,
      berulang: formData.get('berulang') === '1',
      aktif: formData.get('aktif') === '1',
      keterangan: (formData.get('keterangan') as string) || null,
    },
  })
  revalidatePath('/keuangan/jenis-tagihan')
  redirect('/keuangan/jenis-tagihan')
}

export async function deleteJenisTagihan(id: number) {
  const { kode } = await getSession()
  await prisma.jenisTagihan.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/keuangan/jenis-tagihan')
}

export async function createTagihan(formData: FormData) {
  const { kode } = await getSession()
  await prisma.tagihan.create({
    data: {
      kodeSekolah: kode,
      siswaId: Number(formData.get('siswaId')),
      jenisTagihanId: Number(formData.get('jenisTagihanId')),
      tahunAjaranId: Number(formData.get('tahunAjaranId')),
      semesterId: formData.get('semesterId') ? Number(formData.get('semesterId')) : null,
      nominal: Number(formData.get('nominal')),
      jatuhTempo: formData.get('jatuhTempo') ? new Date(formData.get('jatuhTempo') as string) : null,
      keterangan: (formData.get('keterangan') as string) || null,
      status: 'belum_bayar',
    },
  })
  revalidatePath('/keuangan/tagihan')
  redirect('/keuangan/tagihan')
}

export async function updateTagihan(id: number, formData: FormData) {
  const { kode } = await getSession()
  await prisma.tagihan.updateMany({
    where: { id, kodeSekolah: kode },
    data: {
      nominal: Number(formData.get('nominal')),
      jatuhTempo: formData.get('jatuhTempo') ? new Date(formData.get('jatuhTempo') as string) : null,
      keterangan: (formData.get('keterangan') as string) || null,
      status: formData.get('status') as string,
    },
  })
  revalidatePath('/keuangan/tagihan')
  redirect('/keuangan/tagihan')
}

export async function deleteTagihan(id: number) {
  const { kode } = await getSession()
  await prisma.tagihan.deleteMany({ where: { id, kodeSekolah: kode } })
  revalidatePath('/keuangan/tagihan')
}

export async function createPembayaran(formData: FormData) {
  const { kode, userId } = await getSession()
  const tagihanId = Number(formData.get('tagihanId'))
  const tagihan = await prisma.tagihan.findFirst({ where: { id: tagihanId, kodeSekolah: kode } })
  if (!tagihan) throw new Error('Tagihan tidak ditemukan')

  await prisma.pembayaran.create({
    data: {
      kodeSekolah: kode,
      tagihanId,
      siswaId: tagihan.siswaId,
      jumlah: Number(formData.get('jumlah')),
      tanggalBayar: new Date(formData.get('tanggalBayar') as string),
      metode: (formData.get('metode') as string) || null,
      catatan: (formData.get('catatan') as string) || null,
      status: 'menunggu',
    },
  })
  revalidatePath('/keuangan/pembayaran')
  redirect('/keuangan/pembayaran')
}

export async function verifikasiPembayaran(id: number) {
  const { kode, userId } = await getSession()
  const p = await prisma.pembayaran.findFirst({ where: { id, kodeSekolah: kode } })
  if (!p) return

  await prisma.pembayaran.updateMany({
    where: { id, kodeSekolah: kode },
    data: { status: 'terverifikasi', diverifikasiOleh: userId, diverifikasiAt: new Date() },
  })

  // Update status tagihan
  const totalBayar = await prisma.pembayaran.aggregate({
    where: { tagihanId: p.tagihanId, status: 'terverifikasi' },
    _sum: { jumlah: true },
  })
  const tagihan = await prisma.tagihan.findUnique({ where: { id: p.tagihanId } })
  if (tagihan) {
    const total = (totalBayar._sum.jumlah ?? 0)
    const status = total >= tagihan.nominal ? 'lunas' : 'cicilan'
    await prisma.tagihan.update({ where: { id: p.tagihanId }, data: { status } })
  }

  revalidatePath('/keuangan/pembayaran')
}

export async function tolakPembayaran(id: number, alasan: string) {
  const { kode, userId } = await getSession()
  await prisma.pembayaran.updateMany({
    where: { id, kodeSekolah: kode },
    data: { status: 'ditolak', alasanTolak: alasan, diverifikasiOleh: userId, diverifikasiAt: new Date() },
  })
  revalidatePath('/keuangan/pembayaran')
}
