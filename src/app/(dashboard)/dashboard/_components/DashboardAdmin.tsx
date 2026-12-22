import StatCard from './StatCard'
import Link from 'next/link'

interface Props {
  stats: { jumlahSiswa: number; jumlahGuru: number; jumlahRombel: number; hadirHariIni: number; alpaHariIni: number; izinMenunggu: number }
  keuangan: { tagihanBelumBayar: number; pembayaranMenunggu: number; totalTunggakan: number } | null
  izinTerbaru: Array<{ id: number; siswa: { nama: string }; jenis: string; tanggalMulai: Date }>
  pembayaranMenunggu: Array<{ id: number; siswa: { nama: string }; jumlah: number; tagihan: { jenisTagihan: { nama: string } } }>
  tahunAjaran: string | null
}

export default function DashboardAdmin({ stats, keuangan, izinTerbaru, pembayaranMenunggu, tahunAjaran }: Props) {
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div>
      {/* Welcome */}
      <div className="bg-gradient-to-r from-[#1e3a5f] to-blue-600 text-white rounded-2xl p-6 mb-6">
        <h1 className="text-xl font-bold mb-1">Selamat datang 👋</h1>
        <p className="text-blue-200 text-sm">{today}{tahunAjaran && ` · Tahun Ajaran ${tahunAjaran}`}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <StatCard label="Total Siswa" value={stats.jumlahSiswa} color="blue" />
        <StatCard label="Total Guru" value={stats.jumlahGuru} color="green" />
        <StatCard label="Rombel Aktif" value={stats.jumlahRombel} color="blue" />
        <StatCard label="Hadir Hari Ini" value={stats.hadirHariIni} color="green" />
        <StatCard label="Alpa Hari Ini" value={stats.alpaHariIni} color="red" />
        <StatCard label="Izin Menunggu" value={stats.izinMenunggu} color="yellow" />
      </div>

      {/* Keuangan */}
      {keuangan && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <StatCard label="Tagihan Belum Bayar" value={keuangan.tagihanBelumBayar} color="yellow" />
          <StatCard label="Pembayaran Menunggu" value={keuangan.pembayaranMenunggu} color="purple" />
          <StatCard label="Total Tunggakan" value={`Rp ${keuangan.totalTunggakan.toLocaleString('id-ID')}`} color="red" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pembayaran menunggu */}
        {pembayaranMenunggu.length > 0 && (
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <div className="font-semibold text-[#1e3a5f] mb-4">💳 Pembayaran Menunggu Verifikasi</div>
            <div className="space-y-3">
              {pembayaranMenunggu.map((p) => (
                <div key={p.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <div className="font-medium text-sm">{p.siswa.nama}</div>
                    <div className="text-xs text-gray-400">{p.tagihan.jenisTagihan.nama}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-sm text-[#1e3a5f]">Rp {p.jumlah.toLocaleString('id-ID')}</div>
                    <Link href={`/keuangan/pembayaran`} className="text-xs text-blue-500 hover:underline">Verifikasi →</Link>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/keuangan/pembayaran?status=menunggu" className="text-xs text-blue-500 mt-3 block">
              Lihat semua →
            </Link>
          </div>
        )}

        {/* Izin menunggu */}
        {izinTerbaru.length > 0 && (
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <div className="font-semibold text-[#1e3a5f] mb-4">📄 Pengajuan Izin Menunggu</div>
            <div className="space-y-3">
              {izinTerbaru.map((iz) => (
                <div key={iz.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <div className="font-medium text-sm">{iz.siswa.nama}</div>
                    <div className="text-xs text-gray-400">
                      {iz.jenis === 'sakit' ? 'Sakit' : 'Izin'} ·{' '}
                      {new Date(iz.tanggalMulai).toLocaleDateString('id-ID')}
                    </div>
                  </div>
                  <Link href="/presensi/izin?status=menunggu" className="text-xs text-blue-500 hover:underline">Proses →</Link>
                </div>
              ))}
            </div>
            <Link href="/presensi/izin?status=menunggu" className="text-xs text-blue-500 mt-3 block">
              Lihat semua →
            </Link>
          </div>
        )}
      </div>

      {/* Shortcut */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        {[
          { href: '/kesiswaan/siswa', icon: '🎒', label: 'Data Siswa', color: '#2563eb' },
          { href: '/kepegawaian/guru', icon: '👨‍🏫', label: 'Data Guru', color: '#16a34a' },
          { href: '/akademik/jadwal', icon: '🗓️', label: 'Jadwal', color: '#9333ea' },
          { href: '/presensi/siswa', icon: '✅', label: 'Presensi', color: '#dc2626' },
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
