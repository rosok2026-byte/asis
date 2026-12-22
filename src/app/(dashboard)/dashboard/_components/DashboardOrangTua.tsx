import Link from 'next/link'

interface Anak {
  id: number
  nama: string
  nis: string
  status: string
  siswaRombel: Array<{ rombel: { nama: string } }>
  tagihan: Array<{ id: number; nominal: number; jatuhTempo: Date | null; jenisTagihan: { nama: string } }>
}

interface Props {
  anak: Anak[]
  presensiAnak: Record<number, Record<string, number>>
}

const STATUS_COLORS: Record<string, string> = {
  hadir: 'bg-green-100 text-green-700',
  izin: 'bg-blue-100 text-blue-700',
  sakit: 'bg-yellow-100 text-yellow-700',
  alpa: 'bg-red-100 text-red-700',
  terlambat: 'bg-purple-100 text-purple-700',
}

export default function DashboardOrangTua({ anak, presensiAnak }: Props) {
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div>
      <div className="bg-gradient-to-r from-[#1e3a5f] to-blue-600 text-white rounded-2xl p-6 mb-6">
        <h1 className="text-xl font-bold mb-1">Halo 👋</h1>
        <p className="text-blue-200 text-sm">{today}</p>
      </div>

      {anak.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">👨‍👩‍👧</div>
          <div className="text-gray-600 font-medium">Belum ada anak yang terhubung</div>
          <div className="text-gray-400 text-sm mt-1">Hubungi administrator sekolah untuk menghubungkan akun Anda</div>
        </div>
      ) : (
        <div className="space-y-6">
          {anak.map((a) => {
            const presensi = presensiAnak[a.id] ?? {}
            const rombel = a.siswaRombel[0]?.rombel?.nama
            const tagihanBelumLunas = a.tagihan

            return (
              <div key={a.id} className="bg-white rounded-xl shadow-sm overflow-hidden border-t-4 border-blue-500">
                <div className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-lg font-bold text-[#1e3a5f]">{a.nama}</h2>
                      <div className="text-sm text-gray-500">NIS: {a.nis}{rombel && ` · Kelas ${rombel}`}</div>
                    </div>
                    <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                      {a.status === 'aktif' ? 'Aktif' : a.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Presensi */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                        📊 Presensi {new Date().toLocaleDateString('id-ID', { month: 'long' })}
                      </div>
                      {Object.keys(presensi).length === 0 ? (
                        <div className="text-xs text-gray-400">Belum ada data</div>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(presensi).map(([s, t]) => (
                            <span key={s} className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[s] ?? 'bg-gray-100'}`}>
                              {t}× {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Tagihan */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                        💰 Tagihan Belum Lunas
                      </div>
                      {tagihanBelumLunas.length === 0 ? (
                        <div className="text-xs text-green-600 font-medium">🎉 Semua lunas!</div>
                      ) : (
                        <div className="space-y-1">
                          {tagihanBelumLunas.slice(0, 3).map((t) => (
                            <div key={t.id} className="flex justify-between text-xs">
                              <span>{t.jenisTagihan.nama}</span>
                              <span className="font-bold text-red-600">Rp {t.nominal.toLocaleString('id-ID')}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2 mt-4">
                    <Link href={`/akademik/penilaian`} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700">
                      📝 Nilai
                    </Link>
                    <Link href={`/presensi/siswa`} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700">
                      ✅ Presensi
                    </Link>
                    <Link href={`/keuangan/tagihan`} className="px-3 py-1.5 bg-yellow-500 text-white rounded-lg text-xs font-medium hover:bg-yellow-600">
                      💰 Tagihan
                    </Link>
                    {tagihanBelumLunas.length > 0 && (
                      <Link href={`/keuangan/pembayaran/create`} className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700">
                        💳 Bayar
                      </Link>
                    )}
                    <Link href={`/presensi/izin/create`} className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs font-medium hover:bg-purple-700">
                      📄 Izin/Sakit
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
