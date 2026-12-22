import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { updateKelas } from '@/app/actions/master'
import Link from 'next/link'
import { notFound } from 'next/navigation'
export default async function EditKelasPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireRole(['admin_sekolah', 'tata_usaha'])
  const k = await prisma.kelas.findUnique({ where: { id: Number(id) } })
  if (!k) notFound()
  const action = updateKelas.bind(null, k.id)
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Edit Kelas</h1>
        <Link href="/master/kelas" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">← Kembali</Link>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 max-w-md">
        <form action={action} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Nama Kelas *</label>
            <input name="nama" required defaultValue={k.nama} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Tingkat *</label>
            <input name="tingkat" type="number" min="1" max="12" required defaultValue={k.tingkat} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Simpan</button>
            <Link href="/master/kelas" className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">Batal</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
