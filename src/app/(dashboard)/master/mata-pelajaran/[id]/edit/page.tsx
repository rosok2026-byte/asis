import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { updateMataPelajaran } from '@/app/actions/master'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export default async function EditMapelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireRole(['admin_sekolah', 'tata_usaha'])
  const mp = await prisma.mataPelajaran.findUnique({ where: { id: Number(id) } })
  if (!mp) notFound()
  const action = updateMataPelajaran.bind(null, mp.id)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Edit Mata Pelajaran</h1>
        <Link href="/master/mata-pelajaran" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">← Kembali</Link>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 max-w-md">
        <form action={action} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Kode *</label>
            <input name="kode" required defaultValue={mp.kode} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Nama *</label>
            <input name="nama" required defaultValue={mp.nama} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Kelompok</label>
            <input name="kelompok" defaultValue={mp.kelompok || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Simpan</button>
            <Link href="/master/mata-pelajaran" className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">Batal</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
