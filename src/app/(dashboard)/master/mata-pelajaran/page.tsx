import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { deleteMataPelajaran } from '@/app/actions/master'
import Link from 'next/link'

export default async function MataPelajaranPage() {
  const actor = await requireRole(['admin_sekolah', 'tata_usaha', 'kepala_sekolah'])
  const data = await prisma.mataPelajaran.findMany({
    where: { kodeSekolah: actor.kodeSekolah! },
    orderBy: { nama: 'asc' },
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Mata Pelajaran</h1>
        {['admin_sekolah', 'tata_usaha'].includes(actor.role) && (
          <Link href="/master/mata-pelajaran/create" className="px-4 py-2 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700">+ Tambah</Link>
        )}
      </div>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Kode</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Nama</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Kelompok</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan={5}><div className="text-center py-16 text-gray-400"><div className="text-4xl mb-2">📚</div><div>Belum ada mata pelajaran</div></div></td></tr>
            ) : data.map(mp => (
              <tr key={mp.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3"><code className="bg-gray-100 px-2 py-0.5 rounded text-xs">{mp.kode}</code></td>
                <td className="px-4 py-3 font-semibold">{mp.nama}</td>
                <td className="px-4 py-3 text-gray-500">{mp.kelompok || '-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${mp.aktif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {mp.aktif ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link href={`/master/mata-pelajaran/${mp.id}/edit`} className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700">Edit</Link>
                    <form action={deleteMataPelajaran.bind(null, mp.id)}>
                      <button className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600">Hapus</button>
                    </form>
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
