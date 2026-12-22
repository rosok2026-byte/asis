import { createKelas } from '@/app/actions/master'
import Link from 'next/link'

export default function CreateKelasPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Tambah Kelas</h1>
        <Link href="/master/kelas" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold">← Kembali</Link>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 max-w-md">
        <form action={createKelas} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Nama Kelas *</label>
            <input name="nama" required placeholder="Contoh: 7, 8, X, XI" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Tingkat *</label>
            <input name="tingkat" type="number" min="1" max="12" required placeholder="1-12" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <p className="text-xs text-gray-400 mt-1">SD=1-6, SMP=7-9, SMA/SMK=10-12</p>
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
