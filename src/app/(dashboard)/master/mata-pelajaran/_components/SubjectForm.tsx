import Link from 'next/link'

export default function SubjectForm({ action, subject, error }: {
  action: (data: FormData) => void | Promise<void>
  subject?: { id: number; kode: string; nama: string; kelompok: string | null; aktif: boolean }
  error?: string
}) {
  const input = 'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
  return <form action={action} className="max-w-2xl space-y-5 rounded-xl bg-white p-6 shadow-sm">
    {subject && <input type="hidden" name="id" value={subject.id} />}
    {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error === 'duplicate' ? 'Kode mata pelajaran sudah digunakan.' : 'Periksa kembali kode, nama, dan kelompok mata pelajaran.'}</p>}
    <div className="grid gap-4 sm:grid-cols-[1fr_2fr]"><label className="block text-sm font-medium text-gray-700">Kode<input required name="kode" maxLength={20} defaultValue={subject?.kode} placeholder="MTK, BIN" className={input} /></label><label className="block text-sm font-medium text-gray-700">Nama Mata Pelajaran<input required name="nama" maxLength={100} defaultValue={subject?.nama} placeholder="Matematika" className={input} /></label></div>
    <label className="block text-sm font-medium text-gray-700">Kelompok<input name="kelompok" maxLength={50} defaultValue={subject?.kelompok ?? ''} placeholder="Wajib, Peminatan, Muatan Lokal" className={input} /></label>
    {subject && <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" name="aktif" value="true" defaultChecked={subject.aktif} />Mata pelajaran aktif</label>}
    <div className="flex gap-3 border-t border-gray-100 pt-4"><button className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">{subject ? 'Simpan Perubahan' : 'Tambah Mata Pelajaran'}</button><Link href="/master/mata-pelajaran" className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-700">Batal</Link></div>
  </form>
}
