import { PrismaClient } from '@prisma/client'
import type { Role } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import bcrypt from 'bcryptjs'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Seeding lanjutan...')

  // Buat akun siswa1 dan ortu1 untuk SMPA001
  const existing = await prisma.user.findFirst({
    where: { kodeSekolah: 'SMPA001', username: 'siswa1' },
  })

  if (!existing) {
    await prisma.user.create({
      data: {
        kodeSekolah: 'SMPA001',
        name: 'Siswa Satu (SMPA001)',
        username: 'siswa1',
        password: await bcrypt.hash('password123', 10),
        tipe: 'sekolah',
        role: 'siswa',
        aktif: true,
      },
    })
    console.log('✅ siswa1 dibuat')
  } else {
    console.log('⏭ siswa1 sudah ada')
  }

  const existingOrtu = await prisma.user.findFirst({
    where: { kodeSekolah: 'SMPA001', username: 'ortu1' },
  })

  if (!existingOrtu) {
    await prisma.user.create({
      data: {
        kodeSekolah: 'SMPA001',
        name: 'Orang Tua Satu (SMPA001)',
        username: 'ortu1',
        password: await bcrypt.hash('password123', 10),
        tipe: 'sekolah',
        role: 'orang_tua',
        aktif: true,
      },
    })
    console.log('✅ ortu1 dibuat')
  } else {
    console.log('⏭ ortu1 sudah ada')
  }

  // Buat semua akun SMAB002
  const rolesData: Array<{ username: string; name: string; role: Role }> = [
    { username: 'admin', name: 'Admin Sekolah (SMAB002)', role: 'admin_sekolah' },
    { username: 'kepsek', name: 'Kepala Sekolah (SMAB002)', role: 'kepala_sekolah' },
    { username: 'tata_usaha', name: 'Tata Usaha (SMAB002)', role: 'tata_usaha' },
    { username: 'bendahara', name: 'Bendahara (SMAB002)', role: 'bendahara' },
    { username: 'guru1', name: 'Guru Satu (SMAB002)', role: 'guru' },
    { username: 'walikelas1', name: 'Wali Kelas Satu (SMAB002)', role: 'wali_kelas' },
    { username: 'siswa1', name: 'Siswa Satu (SMAB002)', role: 'siswa' },
    { username: 'ortu1', name: 'Orang Tua Satu (SMAB002)', role: 'orang_tua' },
  ]

  for (const r of rolesData) {
    const ex = await prisma.user.findFirst({
      where: { kodeSekolah: 'SMAB002', username: r.username },
    })
    if (!ex) {
      await prisma.user.create({
        data: {
          kodeSekolah: 'SMAB002',
          name: r.name,
          username: r.username,
          password: await bcrypt.hash('password123', 10),
          tipe: 'sekolah',
          role: r.role,
          aktif: true,
        },
      })
      console.log(`✅ SMAB002 ${r.username}`)
    }
  }

  // Data master SMPA001
  const ta = await prisma.tahunAjaran.findFirst({
    where: { kodeSekolah: 'SMPA001' },
  })

  if (!ta) {
    console.log('⚠ Tahun ajaran belum ada, buat dulu')
    return
  }

  const semGanjil = await prisma.semester.findFirst({
    where: { kodeSekolah: 'SMPA001', nomor: '1' },
  })

  if (!semGanjil) {
    console.log('⚠ Semester belum ada')
    return
  }

  // Cek apakah data master sudah ada
  const kelasExist = await prisma.kelas.findFirst({ where: { kodeSekolah: 'SMPA001' } })
  if (kelasExist) {
    console.log('⏭ Data master sudah ada, skip')
    console.log('\n✅ Seed selesai!')
    return
  }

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

  const mapel = await prisma.mataPelajaran.create({
    data: { kodeSekolah: 'SMPA001', kode: 'MTK', nama: 'Matematika', kelompok: 'Wajib', aktif: true },
  })

  const userGuru = await prisma.user.findFirst({ where: { kodeSekolah: 'SMPA001', username: 'guru1' } })
  const guru = await prisma.guru.create({
    data: { kodeSekolah: 'SMPA001', userId: userGuru!.id, nama: 'Guru Satu', jenisKelamin: 'L', aktif: true },
  })

  const penugasan = await prisma.penugasanGuru.create({
    data: {
      kodeSekolah: 'SMPA001',
      guruId: guru.id,
      rombelId: rombel7A.id,
      mataPelajaranId: mapel.id,
      semesterId: semGanjil.id,
    },
  })

  const hariIni = new Date().getDay()
  const hariJadwal = hariIni === 0 ? 1 : hariIni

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

  const userSiswa = await prisma.user.findFirst({ where: { kodeSekolah: 'SMPA001', username: 'siswa1' } })
  const siswa = await prisma.siswa.create({
    data: {
      kodeSekolah: 'SMPA001',
      userId: userSiswa!.id,
      nis: '001',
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

  const userOrtu = await prisma.user.findFirst({ where: { kodeSekolah: 'SMPA001', username: 'ortu1' } })
  const ortu = await prisma.orangTua.create({
    data: { kodeSekolah: 'SMPA001', userId: userOrtu!.id, nama: 'Ayah Siswa Satu', hubungan: 'Ayah' },
  })

  await prisma.relasiOrangTuaSiswa.create({
    data: { kodeSekolah: 'SMPA001', orangTuaId: ortu.id, siswaId: siswa.id, hubungan: 'Ayah', waliUtama: true },
  })

  const jenisTagihan = await prisma.jenisTagihan.create({
    data: { kodeSekolah: 'SMPA001', nama: 'SPP', nominalDefault: 500000, berulang: true, aktif: true },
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
    },
  })

  console.log('\n✅ Seed selesai!')
  console.log('Login: SMPA001 / admin / password123')
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
