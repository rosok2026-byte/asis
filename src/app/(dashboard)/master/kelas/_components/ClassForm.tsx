import Link from 'next/link'

export default function ClassForm({ action, kelas, error }: {
  action: (data: FormData) => void | Promise<void>
  kelas?: { id: number; nama: string; tingkat: number }
  error?: string
}) {
  const input = 'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
  return <form action={action} className="max-w-xl space-y-5 rounded-xl bg-white p-6 shadow-sm">
    {kelas && <input type="hidden" name="id" value={kelas.id} />}
    {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error === 'duplicate' ? 'Nama kelas sudah digunakan di sekolah ini.' : 'Nama kelas atau tingkat belum valid.'}</p>}
    <label className="block text-sm font-medium text-gray-700">Nama Kelas<input name="nama" required maxLength={20} defaultValue={kelas?.nama} placeholder="Contoh: X, 7, VII" className={input} /></label>
    <label className="block text-sm font-medium text-gray-700">Tingkat<input name="tingkat" required type="number" min={1} max={12} defaultValue={kelas?.tingkat} className={input} /><span className="mt-1 block text-xs font-normal text-gray-500">SD 1–6, SMP 7–9, SMA/SMK 10–12.</span></label>
    <div className="flex gap-3 border-t border-gray-100 pt-4"><button className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">{kelas ? 'Simpan Perubahan' : 'Tambah Kelas'}</button><Link href="/master/kelas" className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-700">Batal</Link></div>
  </form>
}
