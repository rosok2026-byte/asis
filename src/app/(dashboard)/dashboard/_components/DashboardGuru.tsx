import Link from 'next/link'
import type { Role } from '@/types'

const HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

interface Props {
  guru: {
    id: number
    nama: string
    penugasan: Array<{ id: number; mataPelajaran: { nama: string }; rombel: { nama: string }; semester: { aktif: boolean } }>
    waliKelas: Array<{ rombel: { nama: string; siswaRombel: Array<unknown> } }>
  } | null
  jadwalHariIni: Array<{
    id: number
    hari: number
    jamMulai: string
    jamSelesai: string
    ruangan: string | null
    rombel: { nama: string }
    penugasanGuru: { mataPelajaran: { nama: string } }
  }>
  role: Role
}

export default function DashboardGuru({ guru, jadwalHariIni, role }: Props) {
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const hariIni = new Date().getDay() || 7
  const kelasAktif = guru?.penugasan.filter((p) => p.semester.aktif) ?? []
  const kelasWali = guru?.waliKelas[0]

  return (
    <div>
      {/* Welcome */}
      <div className="bg-gradient-to-r from-[#1e3a5f] to-blue-600 text-white rounded-2xl p-6 mb-6">
        <h1 className="text-xl font-bold mb-1">Halo, {guru?.nama ?? 'Guru'} 👋</h1>
        <p className="text-blue-200 text-sm">{today}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-blue-500">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Kelas Diajar</div>
          <div className="text-3xl font-bold text-[#1e3a5f]">{kelasAktif.length}</div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-green-500">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Jadwal Hari Ini</div>
          <div className="text-3xl font-bold text-[#1e3a5f]">{jadwalHariIni.length}</div>
        </div>
        {kelasWali && (
          <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-purple-500">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Siswa Wali Kelas</div>
            <div className="text-3xl font-bold text-[#1e3a5f]">{kelasWali.rombel.siswaRombel.length}</div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Jadwal Hari Ini */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="font-semibold text-[#1e3a5f] mb-4">🗓️ Jadwal {HARI[hariIni]} Ini</div>
          {jadwalHariIni.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <div className="text-3xl mb-2">😌</div>
              <div className="text-sm">Tidak ada jadwal hari ini</div>
            </div>
          ) : (
            <div className="space-y-3">
              {jadwalHariIni.map((j) => (
                <div key={j.id} className="flex gap-3 items-start p-3 bg-blue-50 rounded-lg">
                  <div className="bg-blue-100 rounded-lg p-2 text-center min-w-[64px]">
                    <div className="text-sm font-bold text-blue-700">{j.jamMulai}</div>
                    <div className="text-xs text-blue-500">{j.jamSelesai}</div>
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{j.penugasanGuru.mataPelajaran.nama}</div>
                    <div className="text-xs text-gray-500">{j.rombel.nama}{j.ruangan && ` · ${j.ruangan}`}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link href="/akademik/jadwal/lihat" className="text-xs text-blue-500 mt-3 block">Lihat semua jadwal →</Link>
        </div>

        {/* Kelas yang diajar */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="font-semibold text-[#1e3a5f] mb-4">📚 Kelas yang Diajar</div>
          {kelasAktif.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">Belum ada penugasan semester ini</div>
          ) : (
            <div className="space-y-2">
              {kelasAktif.map((p) => (
                <div key={p.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <div className="font-medium text-sm">{p.mataPelajaran.nama}</div>
                    <div className="text-xs text-gray-400">{p.rombel.nama}</div>
                  </div>
                  <div className="flex gap-2">
                    <Link href="/akademik/penilaian/create" className="text-xs text-blue-500 hover:underline">Nilai</Link>
                    <span className="text-gray-200">|</span>
                    <Link href="/presensi/siswa/create" className="text-xs text-blue-500 hover:underline">Presensi</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Kelas Perwalian */}
      {kelasWali && (
        <div className="bg-white rounded-xl p-5 shadow-sm mt-6">
          <div className="font-semibold text-[#1e3a5f] mb-3">👨‍👩‍👧 Kelas Perwalian — {kelasWali.rombel.nama}</div>
          <div className="flex gap-4">
            <Link href="/kesiswaan/siswa" className="px-4 py-2 bg-[#1e3a5f] text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
              Daftar Siswa
            </Link>
            <Link href="/presensi/izin?status=menunggu" className="px-4 py-2 bg-yellow-500 text-white rounded-lg text-sm font-medium hover:bg-yellow-600 transition-colors">
              Izin Menunggu
            </Link>
          </div>
        </div>
      )}

      {/* Shortcut */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        {[
          { href: '/akademik/jadwal/lihat', icon: '🗓️', label: 'Jadwal Saya', color: '#2563eb' },
          { href: '/presensi/siswa/create', icon: '✅', label: 'Input Presensi', color: '#16a34a' },
          { href: '/akademik/penilaian/create', icon: '📝', label: 'Input Nilai', color: '#9333ea' },
          { href: '/presensi/izin', icon: '📄', label: 'Pengajuan Izin', color: '#ca8a04' },
        ].map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="bg-white rounded-xl p-5 text-center shadow-sm hover:shadow-md transition-shadow"
            style={{ borderTop: `4px solid ${s.color}` }}
          >
            <div className="text-3xl mb-2">{s.icon}</div>
            <div className="text-sm font-semibold text-gray-700">{s.label}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
