import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { updateTahunAjaran } from '@/app/actions/master'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export default async function EditTahunAjaranPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireRole(['admin_sekolah', 'tata_usaha'])
  const ta = await prisma.tahunAjaran.findUnique({ where: { id: Number(id) } })
  if (!ta) notFound()

  const action = updateTahunAjaran.bind(null, ta.id)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Edit Tahun Ajaran</h1>
        <Link href="/master/tahun-ajaran" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-200">← Kembali</Link>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 max-w-lg">
        <form action={action} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Nama <span className="text-red-500">*</span></label>
            <input name="nama" required defaultValue={ta.nama} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Tanggal Mulai <span className="text-red-500">*</span></label>
              <input name="tanggalMulai" type="date" required defaultValue={new Date(ta.tanggalMulai).toISOString().split('T')[0]} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Tanggal Selesai <span className="text-red-500">*</span></label>
              <input name="tanggalSelesai" type="date" required defaultValue={new Date(ta.tanggalSelesai).toISOString().split('T')[0]} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Simpan</button>
            <Link href="/master/tahun-ajaran" className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-200">Batal</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
