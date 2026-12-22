import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { deleteKelas } from '@/app/actions/master'
import Link from 'next/link'

export default async function KelasPage() {
  const actor = await requireRole(['admin_sekolah', 'tata_usaha', 'kepala_sekolah'])
  const data = await prisma.kelas.findMany({
    where: { kodeSekolah: actor.kodeSekolah! },
    orderBy: { tingkat: 'asc' },
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Kelas</h1>
        {['admin_sekolah', 'tata_usaha'].includes(actor.role) && (
          <Link href="/master/kelas/create" className="px-4 py-2 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700">+ Tambah</Link>
        )}
      </div>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Nama</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Tingkat</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr><td colSpan={3}><div className="text-center py-16 text-gray-400"><div className="text-4xl mb-2">🏷️</div><div>Belum ada kelas</div></div></td></tr>
            ) : data.map(k => (
              <tr key={k.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-semibold">{k.nama}</td>
                <td className="px-4 py-3 text-gray-600">Tingkat {k.tingkat}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link href={`/master/kelas/${k.id}/edit`} className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700">Edit</Link>
                    <form action={deleteKelas.bind(null, k.id)}>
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
