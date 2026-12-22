import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { updateSiswa } from '@/app/actions/kesiswaan'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export default async function EditSiswaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireRole(['admin_sekolah', 'tata_usaha'])
  const siswa = await prisma.siswa.findUnique({ where: { id: Number(id) } })
  if (!siswa) notFound()
  const action = updateSiswa.bind(null, siswa.id)

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Edit Siswa</h1>
        <Link href="/kesiswaan/siswa" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">← Kembali</Link>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 max-w-2xl">
        <form action={action} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">NIS *</label>
              <input name="nis" required defaultValue={siswa.nis} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">NISN</label>
              <input name="nisn" defaultValue={siswa.nisn || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Nama Lengkap *</label>
            <input name="nama" required defaultValue={siswa.nama} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Jenis Kelamin *</label>
              <select name="jenisKelamin" required defaultValue={siswa.jenisKelamin} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Status</label>
              <select name="status" defaultValue={siswa.status} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {['aktif','lulus','keluar','pindah'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Tempat Lahir</label>
              <input name="tempatLahir" defaultValue={siswa.tempatLahir || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Tanggal Lahir</label>
              <input name="tanggalLahir" type="date" defaultValue={siswa.tanggalLahir ? new Date(siswa.tanggalLahir).toISOString().split('T')[0] : ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">No. HP</label>
              <input name="noHp" defaultValue={siswa.noHp || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Alamat</label>
            <textarea name="alamat" rows={2} defaultValue={siswa.alamat || ''} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700">Simpan</button>
            <Link href="/kesiswaan/siswa" className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">Batal</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
