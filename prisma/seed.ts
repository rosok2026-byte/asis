import { PrismaClient } from '@prisma/client'
import type { Role } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import bcrypt from 'bcryptjs'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Seeding database...')

  // ── Platform Admin ──────────────────────────────────────────────
  const superadmin = await prisma.user.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Platform Administrator',
      username: 'superadmin',
      email: 'admin@asis.id',
      password: await bcrypt.hash('admin123', 10),
      tipe: 'platform_admin',
      role: 'platform_admin',
      aktif: true,
    },
  })
  console.log('✅ Platform Admin:', superadmin.username)

  // ── Sekolah 1 ────────────────────────────────────────────────────
  const sekolah1 = await prisma.sekolah.upsert({
    where: { kodeSekolah: 'SMPA001' },
    update: {},
    create: {
      kodeSekolah: 'SMPA001',
      nama: 'SMP Alam Nusantara',
      jenjang: 'SMP',
      kota: 'Bandung',
      provinsi: 'Jawa Barat',
      status: 'aktif',
      aktifSejak: new Date(),
    },
  })
  console.log('✅ Sekolah 1:', sekolah1.nama)

  // Akun untuk sekolah 1
  const roles: Array<{ username: string; name: string; role: Role }> = [
    { username: 'admin', name: 'Admin Sekolah (SMPA001)', role: 'admin_sekolah' },
    { username: 'kepsek', name: 'Kepala Sekolah (SMPA001)', role: 'kepala_sekolah' },
    { username: 'tata_usaha', name: 'Tata Usaha (SMPA001)', role: 'tata_usaha' },
    { username: 'bendahara', name: 'Bendahara (SMPA001)', role: 'bendahara' },
    { username: 'guru1', name: 'Guru Satu (SMPA001)', role: 'guru' },
    { username: 'walikelas1', name: 'Wali Kelas Satu (SMPA001)', role: 'wali_kelas' },
    { username: 'siswa1', name: 'Siswa Satu (SMPA001)', role: 'siswa' },
    { username: 'ortu1', name: 'Orang Tua Satu (SMPA001)', role: 'orang_tua' },
  ]

  for (const r of roles) {
    await prisma.user.upsert({
      where: { id: await getUserId('SMPA001', r.username) },
      update: {},
      create: {
        kodeSekolah: 'SMPA001',
        name: r.name,
        username: r.username,
        password: await bcrypt.hash('password123', 10),
        tipe: 'sekolah',
        role: r.role,
        aktif: true,
      },
    })
    console.log(`  ✅ ${r.role}: ${r.username}`)
  }

  // ── Sekolah 2 ────────────────────────────────────────────────────
  const sekolah2 = await prisma.sekolah.upsert({
    where: { kodeSekolah: 'SMAB002' },
    update: {},
    create: {
      kodeSekolah: 'SMAB002',
      nama: 'SMA Bangsa Maju',
      jenjang: 'SMA',
      kota: 'Surabaya',
      provinsi: 'Jawa Timur',
      status: 'aktif',
      aktifSejak: new Date(),
    },
  })
  console.log('✅ Sekolah 2:', sekolah2.nama)

  for (const r of roles) {
    await prisma.user.upsert({
      where: { id: await getUserId('SMAB002', r.username) },
      update: {},
      create: {
        kodeSekolah: 'SMAB002',
        name: r.name.replace('SMPA001', 'SMAB002'),
        username: r.username,
        password: await bcrypt.hash('password123', 10),
        tipe: 'sekolah',
        role: r.role,
        aktif: true,
      },
    })
  }
  console.log('✅ Semua akun SMAB002 dibuat')

  // ── Data Master SMPA001 ──────────────────────────────────────────
  const ta = await prisma.tahunAjaran.create({
    data: {
      kodeSekolah: 'SMPA001',
      nama: '2026/2027',
      tanggalMulai: new Date('2026-07-14'),
      tanggalSelesai: new Date('2027-06-30'),
      aktif: true,
    },
  })

  const semGanjil = await prisma.semester.create({
    data: {
      kodeSekolah: 'SMPA001',
      tahunAjaranId: ta.id,
      nomor: '1',
      tanggalMulai: new Date('2026-07-14'),
      tanggalSelesai: new Date('2026-12-20'),
      aktif: true,
    },
  })

  await prisma.semester.create({
    data: {
      kodeSekolah: 'SMPA001',
      tahunAjaranId: ta.id,
      nomor: '2',
      tanggalMulai: new Date('2027-01-05'),
      tanggalSelesai: new Date('2027-06-14'),
      aktif: false,
    },
  })

  // Kelas 7
  const kelas7 = await prisma.kelas.create({
    data: { kodeSekolah: 'SMPA001', nama: '7', tingkat: 7 },
  })

  const rombel7A = await prisma.rombel.create({
    data: {
      kodeSekolah: 'SMPA001',
      tahunAjaranId: ta.id,
      kelasId: kelas7.id,
      nama: '7-A',
      ruangan: 'R.701',
      kapasitas: 32,
    },
  })

  // Mata pelajaran
  const mapelData = [
    { kode: 'MTK', nama: 'Matematika', kelompok: 'Wajib' },
    { kode: 'BIN', nama: 'Bahasa Indonesia', kelompok: 'Wajib' },
    { kode: 'ING', nama: 'Bahasa Inggris', kelompok: 'Wajib' },
    { kode: 'IPA', nama: 'IPA', kelompok: 'Wajib' },
    { kode: 'IPS', nama: 'IPS', kelompok: 'Wajib' },
  ]

  const mapel = await Promise.all(
    mapelData.map((m) =>
      prisma.mataPelajaran.create({
        data: { kodeSekolah: 'SMPA001', ...m, aktif: true },
      })
    )
  )

  // Guru
  const userGuru = await prisma.user.findFirst({
    where: { kodeSekolah: 'SMPA001', username: 'guru1' },
  })!

  const guru = await prisma.guru.create({
    data: {
      kodeSekolah: 'SMPA001',
      userId: userGuru!.id,
      nama: 'Guru Satu',
      jenisKelamin: 'L',
      aktif: true,
    },
  })

  // Penugasan guru
  const penugasan = await prisma.penugasanGuru.create({
    data: {
      kodeSekolah: 'SMPA001',
      guruId: guru.id,
      rombelId: rombel7A.id,
      mataPelajaranId: mapel[0].id, // Matematika
      semesterId: semGanjil.id,
    },
  })

  // Jadwal
  const hariIni = new Date().getDay() // 0=Sun, 1=Mon...
  const hariIso = hariIni === 0 ? 7 : hariIni // convert ke ISO (1=Mon...7=Sun)
  const hariJadwal = hariIso <= 6 ? hariIso : 1

  await prisma.jadwalPelajaran.create({
    data: {
      kodeSekolah: 'SMPA001',
      semesterId: semGanjil.id,
      rombelId: rombel7A.id,
      penugasanGuruId: penugasan.id,
      hari: hariJadwal,
      jamMulai: '07:00',
      jamSelesai: '07:45',
      ruangan: 'R.701',
    },
  })

  // Siswa
  const userSiswa = await prisma.user.findFirst({
    where: { kodeSekolah: 'SMPA001', username: 'siswa1' },
  })

  const siswa = await prisma.siswa.create({
    data: {
      kodeSekolah: 'SMPA001',
      userId: userSiswa!.id,
      nis: '001',
      nisn: '0012345678',
      nama: 'Siswa Satu',
      jenisKelamin: 'L',
      status: 'aktif',
      tahunMasuk: '2026',
    },
  })

  await prisma.siswaRombel.create({
    data: {
      kodeSekolah: 'SMPA001',
      siswaId: siswa.id,
      rombelId: rombel7A.id,
      tahunAjaranId: ta.id,
      nomorAbsen: '01',
    },
  })

  // Orang tua
  const userOrtu = await prisma.user.findFirst({
    where: { kodeSekolah: 'SMPA001', username: 'ortu1' },
  })

  const ortu = await prisma.orangTua.create({
    data: {
      kodeSekolah: 'SMPA001',
      userId: userOrtu!.id,
      nama: 'Ayah Siswa Satu',
      hubungan: 'Ayah',
    },
  })

  await prisma.relasiOrangTuaSiswa.create({
    data: {
      kodeSekolah: 'SMPA001',
      orangTuaId: ortu.id,
      siswaId: siswa.id,
      hubungan: 'Ayah',
      waliUtama: true,
    },
  })

  // Jenis tagihan & tagihan
  const jenisTagihan = await prisma.jenisTagihan.create({
    data: {
      kodeSekolah: 'SMPA001',
      nama: 'SPP',
      nominalDefault: 500000,
      berulang: true,
      aktif: true,
      keterangan: 'Iuran bulanan sekolah',
    },
  })

  await prisma.tagihan.create({
    data: {
      kodeSekolah: 'SMPA001',
      siswaId: siswa.id,
      jenisTagihanId: jenisTagihan.id,
      tahunAjaranId: ta.id,
      semesterId: semGanjil.id,
      nominal: 500000,
      jatuhTempo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'belum_bayar',
      keterangan: 'SPP Semester Ganjil 2026/2027',
    },
  })

  // Presensi hari ini
  await prisma.presensiSiswa.create({
    data: {
      kodeSekolah: 'SMPA001',
      siswaId: siswa.id,
      penugasanGuruId: penugasan.id,
      tanggal: new Date(),
      status: 'hadir',
      dicatatOleh: userGuru!.id,
    },
  })

  console.log('\n✅ Seeding selesai!')
  console.log('\nAkun demo:')
  console.log('  Platform Admin: PLATFORM / superadmin / admin123')
  console.log('  Sekolah SMPA001: admin, kepsek, tata_usaha, bendahara,')
  console.log('                   guru1, walikelas1, siswa1, ortu1')
  console.log('  Password semua akun sekolah: password123')
}

async function getUserId(kodeSekolah: string, username: string): Promise<number> {
  const user = await prisma.user.findFirst({ where: { kodeSekolah, username } })
  return user?.id ?? -1
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
