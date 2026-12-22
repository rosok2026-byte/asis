import Link from 'next/link'

export default function AcademicYearForm({ action, year, error }: {
  action: (formData: FormData) => void | Promise<void>
  year?: { id: number; nama: string; tanggalMulai: Date; tanggalSelesai: Date }
  error?: string
}) {
  const input = 'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
  return <form action={action} className="max-w-2xl space-y-5 rounded-xl bg-white p-6 shadow-sm">
    {year && <input type="hidden" name="id" value={year.id} />}
    {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error === 'duplicate' ? 'Nama tahun ajaran sudah digunakan.' : 'Data belum valid. Pastikan tanggal selesai setelah tanggal mulai.'}</p>}
    <label className="block text-sm font-medium text-gray-700">Nama Tahun Ajaran<input required name="nama" maxLength={20} defaultValue={year?.nama} placeholder="Contoh: 2026/2027" className={input} /></label>
    <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium text-gray-700">Tanggal Mulai<input required name="tanggalMulai" type="date" defaultValue={year?.tanggalMulai.toISOString().slice(0, 10)} className={input} /></label><label className="block text-sm font-medium text-gray-700">Tanggal Selesai<input required name="tanggalSelesai" type="date" defaultValue={year?.tanggalSelesai.toISOString().slice(0, 10)} className={input} /></label></div>
    <div className="flex gap-3 border-t border-gray-100 pt-4"><button className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">{year ? 'Simpan Perubahan' : 'Tambah Tahun Ajaran'}</button><Link href="/master/tahun-ajaran" className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-700">Batal</Link></div>
  </form>
}
