import Link from 'next/link'

const REPORTS = [
  { href: '/laporan/siswa',      icon: '🎒', title: 'Laporan Siswa',      desc: 'Data siswa, filter status & kelas' },
  { href: '/laporan/presensi',   icon: '✅', title: 'Laporan Presensi',   desc: 'Rekap kehadiran per kelas & semester' },
  { href: '/laporan/nilai',      icon: '📝', title: 'Laporan Nilai',      desc: 'Nilai siswa per mata pelajaran' },
  { href: '/laporan/keuangan',   icon: '💰', title: 'Laporan Keuangan',   desc: 'Tagihan, pembayaran & tunggakan' },
]

export default function LaporanPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1e3a5f] mb-6">Laporan & Ekspor</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {REPORTS.map((r) => (
          <Link key={r.href} href={r.href}
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex gap-5 items-start border-l-4 border-[#1e3a5f]">
            <div className="text-4xl">{r.icon}</div>
            <div>
              <div className="font-bold text-[#1e3a5f] text-base mb-1">{r.title}</div>
              <div className="text-sm text-gray-500">{r.desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
