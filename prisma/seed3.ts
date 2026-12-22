import { PrismaClient } from '@prisma/client'
import type { Role } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import bcrypt from 'bcryptjs'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function upsertUser(kodeSekolah: string, username: string, name: string, role: Role) {
  const ex = await prisma.user.findFirst({ where: { kodeSekolah, username } })
  if (!ex) {
    await prisma.user.create({
      data: {
        kodeSekolah, name, username,
        password: await bcrypt.hash('password123', 10),
        tipe: 'sekolah', role, aktif: true,
      },
    })
    console.log(`  ✅ ${role}: ${username}`)
  }
}

async function main() {
  // Buat SMAB002 jika belum ada
  await prisma.sekolah.upsert({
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
  console.log('✅ SMAB002 siap')

  // Akun SMAB002
  const roles: Array<[string, string, Role]> = [
    ['admin', 'Admin Sekolah (SMAB002)', 'admin_sekolah'],
    ['kepsek', 'Kepala Sekolah (SMAB002)', 'kepala_sekolah'],
    ['tata_usaha', 'Tata Usaha (SMAB002)', 'tata_usaha'],
    ['bendahara', 'Bendahara (SMAB002)', 'bendahara'],
    ['guru1', 'Guru Satu (SMAB002)', 'guru'],
    ['walikelas1', 'Wali Kelas Satu (SMAB002)', 'wali_kelas'],
    ['siswa1', 'Siswa Satu (SMAB002)', 'siswa'],
    ['ortu1', 'Orang Tua Satu (SMAB002)', 'orang_tua'],
  ]
  for (const [u, n, r] of roles) await upsertUser('SMAB002', u, n, r)

  // Data master SMPA001 — tahun ajaran dan kelas
  const taEx = await prisma.tahunAjaran.findFirst({ where: { kodeSekolah: 'SMPA001' } })
  if (!taEx) {
    const ta = await prisma.tahunAjaran.create({
      data: { kodeSekolah: 'SMPA001', nama: '2026/2027', tanggalMulai: new Date('2026-07-14'), tanggalSelesai: new Date('2027-06-30'), aktif: true },
    })
    await prisma.semester.createMany({
      data: [
        { kodeSekolah: 'SMPA001', tahunAjaranId: ta.id, nomor: '1', tanggalMulai: new Date('2026-07-14'), tanggalSelesai: new Date('2026-12-20'), aktif: true },
        { kodeSekolah: 'SMPA001', tahunAjaranId: ta.id, nomor: '2', tanggalMulai: new Date('2027-01-05'), tanggalSelesai: new Date('2027-06-14'), aktif: false },
      ],
    })
    console.log('✅ Tahun ajaran + semester SMPA001')
  }

  const ta = await prisma.tahunAjaran.findFirst({ where: { kodeSekolah: 'SMPA001' } })!
  const semGanjil = await prisma.semester.findFirst({ where: { kodeSekolah: 'SMPA001', nomor: '1' } })!

  const kelasEx = await prisma.kelas.findFirst({ where: { kodeSekolah: 'SMPA001' } })
  if (!kelasEx) {
    const kelas7 = await prisma.kelas.create({ data: { kodeSekolah: 'SMPA001', nama: '7', tingkat: 7 } })
    const rombel = await prisma.rombel.create({
      data: { kodeSekolah: 'SMPA001', tahunAjaranId: ta!.id, kelasId: kelas7.id, nama: '7-A', ruangan: 'R.701', kapasitas: 32 },
    })
    const mapel = await prisma.mataPelajaran.create({
      data: { kodeSekolah: 'SMPA001', kode: 'MTK', nama: 'Matematika', kelompok: 'Wajib', aktif: true },
    })
    const userGuru = await prisma.user.findFirst({ where: { kodeSekolah: 'SMPA001', username: 'guru1' } })
    const guru = await prisma.guru.create({
      data: { kodeSekolah: 'SMPA001', userId: userGuru!.id, nama: 'Guru Satu', jenisKelamin: 'L', aktif: true },
    })
    const penugasan = await prisma.penugasanGuru.create({
      data: { kodeSekolah: 'SMPA001', guruId: guru.id, rombelId: rombel.id, mataPelajaranId: mapel.id, semesterId: semGanjil!.id },
    })
    const hari = new Date().getDay() || 1
    await prisma.jadwalPelajaran.create({
      data: { kodeSekolah: 'SMPA001', semesterId: semGanjil!.id, rombelId: rombel.id, penugasanGuruId: penugasan.id, hari, jamMulai: '07:00', jamSelesai: '07:45', ruangan: 'R.701' },
    })

    const userSiswa = await prisma.user.findFirst({ where: { kodeSekolah: 'SMPA001', username: 'siswa1' } })
    const siswa = await prisma.siswa.create({
      data: { kodeSekolah: 'SMPA001', userId: userSiswa!.id, nis: '001', nama: 'Siswa Satu', jenisKelamin: 'L', status: 'aktif', tahunMasuk: '2026' },
    })
    await prisma.siswaRombel.create({
      data: { kodeSekolah: 'SMPA001', siswaId: siswa.id, rombelId: rombel.id, tahunAjaranId: ta!.id, nomorAbsen: '01' },
    })

    const userOrtu = await prisma.user.findFirst({ where: { kodeSekolah: 'SMPA001', username: 'ortu1' } })
    const ortu = await prisma.orangTua.create({
      data: { kodeSekolah: 'SMPA001', userId: userOrtu!.id, nama: 'Ayah Siswa Satu', hubungan: 'Ayah' },
    })
    await prisma.relasiOrangTuaSiswa.create({
      data: { kodeSekolah: 'SMPA001', orangTuaId: ortu.id, siswaId: siswa.id, hubungan: 'Ayah', waliUtama: true },
    })

    const jt = await prisma.jenisTagihan.create({
      data: { kodeSekolah: 'SMPA001', nama: 'SPP', nominalDefault: 500000, berulang: true, aktif: true },
    })
    await prisma.tagihan.create({
      data: { kodeSekolah: 'SMPA001', siswaId: siswa.id, jenisTagihanId: jt.id, tahunAjaranId: ta!.id, semesterId: semGanjil!.id, nominal: 500000, jatuhTempo: new Date(Date.now() + 30*24*60*60*1000), status: 'belum_bayar' },
    })
    await prisma.presensiSiswa.create({
      data: { kodeSekolah: 'SMPA001', siswaId: siswa.id, penugasanGuruId: penugasan.id, tanggal: new Date(), status: 'hadir', dicatatOleh: userGuru!.id },
    })
    console.log('✅ Data master SMPA001 selesai')
  } else {
    console.log('⏭ Data master sudah ada')
  }

  console.log('\n✅ SEED LENGKAP!')
  console.log('Platform Admin : PLATFORM / superadmin / admin123')
  console.log('Sekolah        : SMPA001 / admin,kepsek,tata_usaha,bendahara,guru1,walikelas1,siswa1,ortu1 / password123')
}

main().catch(console.error).finally(async () => { await prisma.$disconnect(); await pool.end() })
