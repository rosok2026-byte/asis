import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { updateRombel } from '@/app/actions/master'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export default async function EditRombelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const actor = await requireRole(['admin_sekolah', 'tata_usaha'])
  const [rombel, kelas] = await Promise.all([
    prisma.rombel.findUnique({ where: { id: Number(id) }, include: { tahunAjaran: true } }),
    prisma.kelas.findMany({ where: { kodeSekolah: actor.kodeSekolah! }, orderBy: { tingkat: 'asc' } }),
  ])
  if (!rombel) notFound()
  const action = updateRombel.bind(null, rombel.id)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Edit Rombel</h1>
        <Link href="/master/rombel" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">← Kembali</Link>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 max-w-lg">
        <div className="mb-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
          Tahun Ajaran: <strong>{rombel.tahunAjaran.nama}</strong> (tidak bisa diubah)
        </div>
        <form action={action} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Kelas *</label>
            <select name="kelasId" required defaultValue={rombel.kelasId} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              {kelas.map(k => <option key={k.id} value={k.id}>{k.nama} (Tingkat {k.tingkat})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Nama Rombel *</label>
            <input name="nama" required defaultValue={rombel.nama} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Ruangan</label>
              <input name="ruangan" defaultValue={rombel.ruangan || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Kapasitas</label>
              <input name="kapasitas" type="number" defaultValue={rombel.kapasitas} min="1" max="60" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Simpan</button>
            <Link href="/master/rombel" className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">Batal</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
