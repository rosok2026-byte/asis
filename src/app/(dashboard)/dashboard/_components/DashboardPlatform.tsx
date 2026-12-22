import Link from 'next/link'

interface Props {
  stats: { jumlahSekolah: number; sekolahAktif: number; sekolahNonaktif: number }
  sekolahTerbaru: Array<{ id: number; kodeSekolah: string; nama: string; jenjang: string | null; kota: string | null; status: string }>
}

export default function DashboardPlatform({ stats, sekolahTerbaru }: Props) {
  return (
    <div>
      <div className="bg-gradient-to-r from-[#1e3a5f] to-blue-600 text-white rounded-2xl p-6 mb-6">
        <h1 className="text-xl font-bold mb-1">Platform Administration</h1>
        <p className="text-blue-200 text-sm">ASIS — Aplikasi Administrasi Sekolah Indonesia</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-blue-500">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Sekolah</div>
          <div className="text-3xl font-bold text-[#1e3a5f]">{stats.jumlahSekolah}</div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-green-500">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Sekolah Aktif</div>
          <div className="text-3xl font-bold text-green-600">{stats.sekolahAktif}</div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-red-500">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Sekolah Nonaktif</div>
          <div className="text-3xl font-bold text-red-600">{stats.sekolahNonaktif}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sekolah Terbaru */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-sm">
          <div className="font-semibold text-[#1e3a5f] mb-4">🏫 Sekolah Terbaru</div>
          <div className="space-y-3">
            {sekolahTerbaru.map((s) => (
              <div key={s.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                <div>
                  <div className="font-medium text-sm">{s.nama}</div>
                  <div className="text-xs text-gray-400">{s.kodeSekolah} · {s.jenjang} · {s.kota}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${s.status === 'aktif' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {s.status}
                  </span>
                  <Link href={`/platform/sekolah/${s.id}`} className="text-xs text-blue-500 hover:underline">Detail</Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <div className="bg-white rounded-xl p-5 shadow-sm mb-4">
            <div className="font-semibold text-[#1e3a5f] mb-4">⚡ Aksi Cepat</div>
            <div className="space-y-2">
              <Link href="/platform/sekolah/create" className="block w-full text-center px-4 py-2.5 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                + Tambah Sekolah Baru
              </Link>
              <Link href="/platform/sekolah" className="block w-full text-center px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-200 transition-colors">
                Kelola Semua Sekolah
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <div className="font-semibold text-[#1e3a5f] mb-3">ℹ️ Info Platform</div>
            <table className="text-xs w-full">
              {[['Nama', 'ASIS'], ['Versi', '1.0'], ['Framework', 'Next.js 16'], ['Database', 'PostgreSQL 17']].map(([k, v]) => (
                <tr key={k}>
                  <td className="text-gray-400 py-1 w-24">{k}</td>
                  <td className="font-medium">{v}</td>
                </tr>
              ))}
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
