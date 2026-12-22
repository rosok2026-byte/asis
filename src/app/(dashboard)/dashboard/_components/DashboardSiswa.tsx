import Link from 'next/link'

const HARI = ['', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

interface Props {
  siswa: { nama: string; nis: string } | null
  jadwal: Array<{ id: number; jamMulai: string; jamSelesai: string; ruangan: string | null; penugasanGuru: { mataPelajaran: { nama: string }; guru: { nama: string } }; rombel: { nama: string } }>
  presensi: Record<string, number>
  nilai: Array<{ id: number; jenisNilai: string; nilai: number; penugasanGuru: { mataPelajaran: { nama: string } } }>
  tagihan: Array<{ id: number; nominal: number; jatuhTempo: Date | null; jenisTagihan: { nama: string } }>
}

const STATUS_COLORS: Record<string, string> = {
  hadir:     'bg-green-100 text-green-700',
  izin:      'bg-blue-100 text-blue-700',
  sakit:     'bg-yellow-100 text-yellow-700',
  alpa:      'bg-red-100 text-red-700',
  terlambat: 'bg-purple-100 text-purple-700',
}

export default function DashboardSiswa({ siswa, jadwal, presensi, nilai, tagihan }: Props) {
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const hariIni = new Date().getDay() || 7
  const bulanIni = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

  return (
    <div>
      {/* Welcome */}
      <div className="bg-gradient-to-r from-[#1e3a5f] to-blue-600 text-white rounded-2xl p-6 mb-6">
        <h1 className="text-xl font-bold mb-1">Halo, {siswa?.nama ?? 'Siswa'} 👋</h1>
        <p className="text-blue-200 text-sm">{today}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Jadwal Hari Ini */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="font-semibold text-[#1e3a5f] mb-4">🗓️ Jadwal {HARI[hariIni]} Ini</div>
          {jadwal.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">Tidak ada jadwal hari ini</div>
          ) : (
            <div className="space-y-3">
              {jadwal.map((j) => (
                <div key={j.id} className="flex gap-3 items-start p-3 bg-blue-50 rounded-lg">
                  <div className="bg-blue-100 rounded-lg p-2 text-center min-w-[60px]">
                    <div className="text-sm font-bold text-blue-700">{j.jamMulai}</div>
                    <div className="text-xs text-blue-500">{j.jamSelesai}</div>
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{j.penugasanGuru.mataPelajaran.nama}</div>
                    <div className="text-xs text-gray-500">{j.penugasanGuru.guru.nama}{j.ruangan && ` · ${j.ruangan}`}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link href="/akademik/jadwal/lihat" className="text-xs text-blue-500 mt-3 block">Lihat jadwal lengkap →</Link>
        </div>

        {/* Presensi Bulan Ini */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="font-semibold text-[#1e3a5f] mb-4">✅ Presensi {bulanIni}</div>
          {Object.keys(presensi).length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">Belum ada data presensi bulan ini</div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {Object.entries(presensi).map(([status, total]) => (
                <div key={status} className={`px-4 py-2 rounded-full text-sm font-semibold ${STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-700'}`}>
                  {total}× {status.charAt(0).toUpperCase() + status.slice(1)}
                </div>
              ))}
            </div>
          )}
          <Link href="/presensi/siswa" className="text-xs text-blue-500 mt-3 block">Lihat detail →</Link>
        </div>

        {/* Nilai Terbaru */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="font-semibold text-[#1e3a5f] mb-4">📝 Nilai Terbaru</div>
          {nilai.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">Belum ada data nilai</div>
          ) : (
            <div className="space-y-2">
              {nilai.map((n) => (
                <div key={n.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <div className="font-medium text-sm">{n.penugasanGuru.mataPelajaran.nama}</div>
                    <div className="text-xs text-gray-400">{n.jenisNilai}</div>
                  </div>
                  <div className={`text-xl font-bold ${n.nilai >= 75 ? 'text-green-600' : n.nilai >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {n.nilai}
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link href="/akademik/penilaian" className="text-xs text-blue-500 mt-3 block">Lihat semua nilai →</Link>
        </div>

        {/* Tagihan */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="font-semibold text-[#1e3a5f] mb-4">💰 Tagihan Belum Lunas</div>
          {tagihan.length === 0 ? (
            <div className="text-center py-8 text-green-600 text-sm font-medium">🎉 Semua tagihan sudah lunas!</div>
          ) : (
            <div className="space-y-2">
              {tagihan.map((t) => (
                <div key={t.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <div className="font-medium text-sm">{t.jenisTagihan.nama}</div>
                    {t.jatuhTempo && (
                      <div className={`text-xs ${new Date(t.jatuhTempo) < new Date() ? 'text-red-500' : 'text-gray-400'}`}>
                        Jatuh tempo: {new Date(t.jatuhTempo).toLocaleDateString('id-ID')}
                      </div>
                    )}
                  </div>
                  <div className="font-bold text-red-600 text-sm">Rp {t.nominal.toLocaleString('id-ID')}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Shortcut */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        {[
          { href: '/akademik/jadwal/lihat', icon: '🗓️', label: 'Jadwal', color: '#2563eb' },
          { href: '/akademik/penilaian', icon: '📝', label: 'Nilai Saya', color: '#16a34a' },
          { href: '/presensi/siswa', icon: '✅', label: 'Presensi', color: '#ca8a04' },
          { href: '/presensi/izin/create', icon: '📄', label: 'Ajukan Izin', color: '#9333ea' },
        ].map((s) => (
          <Link key={s.href} href={s.href} className="bg-white rounded-xl p-5 text-center shadow-sm hover:shadow-md transition-shadow" style={{ borderTop: `4px solid ${s.color}` }}>
            <div className="text-3xl mb-2">{s.icon}</div>
            <div className="text-sm font-semibold text-gray-700">{s.label}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
