import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import type { Role, SessionUser } from '@/types'
import DashboardAdmin from './_components/DashboardAdmin'
import DashboardGuru from './_components/DashboardGuru'
import DashboardSiswa from './_components/DashboardSiswa'
import DashboardOrangTua from './_components/DashboardOrangTua'
import DashboardPlatform from './_components/DashboardPlatform'

export default async function DashboardPage() {
  const session = await auth()
  if (!session) redirect('/login')

  const user = session.user as SessionUser
  const role: Role = user.role
  const kodeSekolah: string | null = user.kodeSekolah

  // ── Platform Admin ────────────────────────────────────────────────
  if (role === 'platform_admin') {
    const [jumlahSekolah, sekolahAktif] = await Promise.all([
      prisma.sekolah.count(),
      prisma.sekolah.count({ where: { status: 'aktif' } }),
    ])
    const sekolahTerbaru = await prisma.sekolah.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
    })
    return <DashboardPlatform stats={{ jumlahSekolah, sekolahAktif, sekolahNonaktif: jumlahSekolah - sekolahAktif }} sekolahTerbaru={sekolahTerbaru} />
  }

  if (!kodeSekolah) redirect('/login')

  // ── Siswa ─────────────────────────────────────────────────────────
  if (role === 'siswa') {
    const userDb = await prisma.user.findFirst({
      where: { kodeSekolah, username: user.username },
      include: { siswa: { include: { siswaRombel: { include: { rombel: { include: { kelas: true } } } } } } },
    })
    const siswa = userDb?.siswa
    if (!siswa) return <DashboardSiswa siswa={null} jadwal={[]} presensi={{}} nilai={[]} tagihan={[]} />

    const semester = await prisma.semester.findFirst({ where: { kodeSekolah, aktif: true } })
    const hariIni = new Date().getDay() || 7

    const [jadwal, nilai, tagihan] = await Promise.all([
      prisma.jadwalPelajaran.findMany({
        where: {
          hari: hariIni,
          rombel: { siswaRombel: { some: { siswaId: siswa.id } } },
        },
        include: { penugasanGuru: { include: { mataPelajaran: true, guru: true } }, rombel: true },
        orderBy: { jamMulai: 'asc' },
      }),
      semester ? prisma.penilaian.findMany({
        where: { siswaId: siswa.id, semesterId: semester.id },
        include: { penugasanGuru: { include: { mataPelajaran: true } } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }) : [],
      prisma.tagihan.findMany({
        where: { siswaId: siswa.id, status: { not: 'lunas' } },
        include: { jenisTagihan: true },
        orderBy: { jatuhTempo: 'asc' },
        take: 5,
      }),
    ])

    // Rekap presensi bulan ini
    const now = new Date()
    const presensiList = await prisma.presensiSiswa.findMany({
      where: {
        siswaId: siswa.id,
        tanggal: {
          gte: new Date(now.getFullYear(), now.getMonth(), 1),
          lte: new Date(now.getFullYear(), now.getMonth() + 1, 0),
        },
      },
    })
    const presensi = presensiList.reduce((acc: Record<string, number>, p) => {
      acc[p.status] = (acc[p.status] ?? 0) + 1
      return acc
    }, {})

    return <DashboardSiswa siswa={siswa} jadwal={jadwal} presensi={presensi} nilai={nilai} tagihan={tagihan} />
  }

  // ── Orang Tua ─────────────────────────────────────────────────────
  if (role === 'orang_tua') {
    const userDb = await prisma.user.findFirst({
      where: { kodeSekolah, username: user.username },
      include: {
        orangTua: {
          include: {
            siswa: {
              include: {
                siswa: {
                  include: {
                    tagihan: { where: { status: { not: 'lunas' } }, include: { jenisTagihan: true } },
                    siswaRombel: { include: { rombel: true } },
                  },
                },
              },
            },
          },
        },
      },
    })

    const anak = userDb?.orangTua?.siswa.map((r) => r.siswa) ?? []

    // Presensi bulan ini per anak
    const now = new Date()
    const presensiAnak: Record<number, Record<string, number>> = {}
    for (const a of anak) {
      const list = await prisma.presensiSiswa.findMany({
        where: {
          siswaId: a.id,
          tanggal: {
            gte: new Date(now.getFullYear(), now.getMonth(), 1),
            lte: new Date(now.getFullYear(), now.getMonth() + 1, 0),
          },
        },
      })
      presensiAnak[a.id] = list.reduce((acc: Record<string, number>, p) => {
        acc[p.status] = (acc[p.status] ?? 0) + 1
        return acc
      }, {})
    }

    return <DashboardOrangTua anak={anak} presensiAnak={presensiAnak} />
  }

  // ── Guru / Wali Kelas ─────────────────────────────────────────────
  if (role === 'guru' || role === 'wali_kelas') {
    const userDb = await prisma.user.findFirst({
      where: { kodeSekolah, username: user.username },
      include: {
        guru: {
          include: {
            penugasan: {
              include: { rombel: { include: { kelas: true } }, mataPelajaran: true, semester: true },
            },
            waliKelas: { include: { rombel: { include: { siswaRombel: true } } } },
          },
        },
      },
    })
    const guru = userDb?.guru ?? null

    const hariIni = new Date().getDay() || 7
    const jadwalHariIni = guru ? await prisma.jadwalPelajaran.findMany({
      where: {
        hari: hariIni,
        penugasanGuru: { guruId: guru.id },
      },
      include: { rombel: true, penugasanGuru: { include: { mataPelajaran: true } } },
      orderBy: { jamMulai: 'asc' },
    }) : []

    return <DashboardGuru guru={guru} jadwalHariIni={jadwalHariIni} role={role} />
  }

  // ── Admin / TU / Kepsek / Bendahara ──────────────────────────────
  const [jumlahSiswa, jumlahGuru, hadirHariIni, alpaHariIni, izinMenunggu] = await Promise.all([
    prisma.siswa.count({ where: { kodeSekolah, status: 'aktif', deletedAt: null } }),
    prisma.guru.count({ where: { kodeSekolah, aktif: true, deletedAt: null } }),
    prisma.presensiSiswa.count({ where: { kodeSekolah, tanggal: { gte: new Date(new Date().setHours(0,0,0,0)) }, status: 'hadir' } }),
    prisma.presensiSiswa.count({ where: { kodeSekolah, tanggal: { gte: new Date(new Date().setHours(0,0,0,0)) }, status: 'alpa' } }),
    prisma.pengajuanIzin.count({ where: { kodeSekolah, status: 'menunggu' } }),
  ])

  let keuangan = null
  if (['admin_sekolah', 'bendahara', 'kepala_sekolah'].includes(role)) {
    const [tagihanBelumBayar, pembayaranMenunggu, totalTunggakan] = await Promise.all([
      prisma.tagihan.count({ where: { kodeSekolah, status: 'belum_bayar' } }),
      prisma.pembayaran.count({ where: { kodeSekolah, status: 'menunggu' } }),
      prisma.tagihan.aggregate({ where: { kodeSekolah, status: { not: 'lunas' } }, _sum: { nominal: true } }),
    ])
    keuangan = { tagihanBelumBayar, pembayaranMenunggu, totalTunggakan: totalTunggakan._sum.nominal ?? 0 }
  }

  const izinTerbaru = await prisma.pengajuanIzin.findMany({
    where: { kodeSekolah, status: 'menunggu' },
    include: { siswa: true },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  const pembayaranMenunggu = keuangan ? await prisma.pembayaran.findMany({
    where: { kodeSekolah, status: 'menunggu' },
    include: { siswa: true, tagihan: { include: { jenisTagihan: true } } },
    orderBy: { createdAt: 'desc' },
    take: 5,
  }) : []

  const ta = await prisma.tahunAjaran.findFirst({ where: { kodeSekolah, aktif: true } })
  const jumlahRombel = ta ? await prisma.rombel.count({ where: { kodeSekolah, tahunAjaranId: ta.id } }) : 0

  return (
    <DashboardAdmin
      stats={{ jumlahSiswa, jumlahGuru, jumlahRombel, hadirHariIni, alpaHariIni, izinMenunggu }}
      keuangan={keuangan}
      izinTerbaru={izinTerbaru}
      pembayaranMenunggu={pembayaranMenunggu}
      tahunAjaran={ta?.nama ?? null}
    />
  )
}
