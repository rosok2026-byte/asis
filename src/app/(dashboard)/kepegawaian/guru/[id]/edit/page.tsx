import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { updateGuru } from '@/app/actions/kepegawaian'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export default async function EditGuruPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireRole(['admin_sekolah', 'tata_usaha'])
  const guru = await prisma.guru.findUnique({ where: { id: Number(id) } })
  if (!guru) notFound()
  const action = updateGuru.bind(null, guru.id)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Edit Guru</h1>
        <Link href="/kepegawaian/guru" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">← Kembali</Link>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 max-w-2xl">
        <form action={action} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Nama Lengkap *</label>
            <input name="nama" required defaultValue={guru.nama} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Jenis Kelamin *</label>
              <select name="jenisKelamin" required defaultValue={guru.jenisKelamin || 'L'} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Status Kepegawaian</label>
              <select name="statusKepegawaian" defaultValue={guru.statusKepegawaian || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">-</option>
                {['PNS','PPPK','GTY','GTT','Honorer'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">NIP</label>
              <input name="nip" defaultValue={guru.nip || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">NUPTK</label>
              <input name="nuptk" defaultValue={guru.nuptk || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">No. HP</label>
              <input name="noHp" defaultValue={guru.noHp || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Email</label>
              <input name="email" type="email" defaultValue={guru.email || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Simpan</button>
            <Link href="/kepegawaian/guru" className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">Batal</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
