import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { aktifkanTahunAjaran, deleteTahunAjaran } from '@/app/actions/master'
import Badge from '@/components/ui/Badge'

export default async function TahunAjaranPage() {
  const session = await auth()
  const kode = (session?.user as any)?.kodeSekolah
  if (!kode) redirect('/login')

  const data = await prisma.tahunAjaran.findMany({
    where: { kodeSekolah: kode },
    include: { semester: true },
    orderBy: { tanggalMulai: 'desc' },
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Tahun Ajaran</h1>
        <Link href="/master/tahun-ajaran/create" className="px-4 py-2 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700">
          + Tambah
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Nama</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Mulai</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Selesai</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Semester</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan={6}><div className="text-center py-16 text-gray-400"><div className="text-4xl mb-2">📅</div><div>Belum ada tahun ajaran</div></div></td></tr>
            ) : data.map((ta) => (
              <tr key={ta.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-semibold">{ta.nama}</td>
                <td className="px-4 py-3 text-gray-600">{new Date(ta.tanggalMulai).toLocaleDateString('id-ID')}</td>
                <td className="px-4 py-3 text-gray-600">{new Date(ta.tanggalSelesai).toLocaleDateString('id-ID')}</td>
                <td className="px-4 py-3 text-gray-600">{ta.semester.length} semester</td>
                <td className="px-4 py-3">
                  <Badge label={ta.aktif ? 'Aktif' : 'Tidak Aktif'} color={ta.aktif ? 'green' : 'gray'} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {!ta.aktif && (
                      <form action={aktifkanTahunAjaran.bind(null, ta.id)}>
                        <button className="px-3 py-1 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700">Aktifkan</button>
                      </form>
                    )}
                    <Link href={`/master/tahun-ajaran/${ta.id}/edit`} className="px-3 py-1 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700">Edit</Link>
                    {!ta.aktif && (
                      <form action={deleteTahunAjaran.bind(null, ta.id)}>
                        <button className="px-3 py-1 bg-red-500 text-white rounded text-xs font-medium hover:bg-red-600"
                          onClick={() => confirm('Hapus tahun ajaran ini?')}>Hapus</button>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
