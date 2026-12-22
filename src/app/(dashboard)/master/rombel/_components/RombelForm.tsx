import Link from 'next/link'

interface YearOption { id: number; nama: string; aktif: boolean }
interface ClassOption { id: number; nama: string; tingkat: number }
interface RombelValue { id: number; tahunAjaranId: number; tahunAjaran: { nama: string }; kelasId: number; nama: string; ruangan: string | null; kapasitas: number }

export default function RombelForm({ action, years, classes, rombel, error }: {
  action: (data: FormData) => void | Promise<void>
  years: YearOption[]
  classes: ClassOption[]
  rombel?: RombelValue
  error?: string
}) {
  const input = 'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
  return <form action={action} className="max-w-3xl space-y-5 rounded-xl bg-white p-6 shadow-sm">
    {rombel && <input type="hidden" name="id" value={rombel.id} />}
    {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error === 'duplicate' ? 'Nama rombel sudah digunakan pada tahun ajaran ini.' : 'Periksa kembali kelas, tahun ajaran, dan kapasitas rombel.'}</p>}
    {rombel ? <p className="rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-800">Tahun ajaran tidak dapat diubah. Tahun ajaran saat ini: <strong>{rombel.tahunAjaran.nama}</strong></p> : <label className="block text-sm font-medium text-gray-700">Tahun Ajaran<select name="tahunAjaranId" required defaultValue={years.find((year) => year.aktif)?.id ?? ''} className={input}><option value="">Pilih tahun ajaran</option>{years.map((year) => <option key={year.id} value={year.id}>{year.nama}{year.aktif ? ' (Aktif)' : ''}</option>)}</select></label>}
    <label className="block text-sm font-medium text-gray-700">Kelas<select name="kelasId" required defaultValue={rombel?.kelasId ?? ''} className={input}><option value="">Pilih kelas</option>{classes.map((kelas) => <option key={kelas.id} value={kelas.id}>{kelas.nama} (Tingkat {kelas.tingkat})</option>)}</select></label>
    <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium text-gray-700">Nama Rombel<input name="nama" required maxLength={50} defaultValue={rombel?.nama} placeholder="Contoh: X-A, 7B" className={input} /></label><label className="block text-sm font-medium text-gray-700">Ruangan<input name="ruangan" maxLength={50} defaultValue={rombel?.ruangan ?? ''} placeholder="Contoh: R.101" className={input} /></label><label className="block text-sm font-medium text-gray-700">Kapasitas<input name="kapasitas" required type="number" min={1} max={60} defaultValue={rombel?.kapasitas ?? 32} className={input} /></label></div>
    <div className="flex gap-3 border-t border-gray-100 pt-4"><button disabled={!years.length || !classes.length} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{rombel ? 'Simpan Perubahan' : 'Tambah Rombel'}</button><Link href="/master/rombel" className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-700">Batal</Link></div>
  </form>
}
