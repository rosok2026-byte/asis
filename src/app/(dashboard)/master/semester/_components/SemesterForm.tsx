import Link from 'next/link'

interface YearOption { id: number; nama: string }
interface SemesterValue { id: number; tahunAjaranId: number; nomor: string; tanggalMulai: Date; tanggalSelesai: Date }

export default function SemesterForm({ action, years, semester, error }: {
  action: (data: FormData) => void | Promise<void>
  years: YearOption[]
  semester?: SemesterValue
  error?: string
}) {
  const input = 'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
  return <form action={action} className="max-w-2xl space-y-5 rounded-xl bg-white p-6 shadow-sm">
    {semester && <input type="hidden" name="id" value={semester.id} />}
    {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error === 'duplicate' ? 'Semester tersebut sudah tersedia untuk tahun ajaran ini.' : 'Periksa kembali tahun ajaran dan tanggal semester.'}</p>}
    <label className="block text-sm font-medium text-gray-700">Tahun Ajaran<select name="tahunAjaranId" required defaultValue={semester?.tahunAjaranId ?? ''} className={input}><option value="">Pilih tahun ajaran</option>{years.map((year) => <option key={year.id} value={year.id}>{year.nama}</option>)}</select></label>
    <label className="block text-sm font-medium text-gray-700">Semester<select name="nomor" required defaultValue={semester?.nomor ?? '1'} className={input}><option value="1">1 — Ganjil</option><option value="2">2 — Genap</option></select></label>
    <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium text-gray-700">Tanggal Mulai<input name="tanggalMulai" type="date" required defaultValue={semester?.tanggalMulai.toISOString().slice(0, 10)} className={input} /></label><label className="block text-sm font-medium text-gray-700">Tanggal Selesai<input name="tanggalSelesai" type="date" required defaultValue={semester?.tanggalSelesai.toISOString().slice(0, 10)} className={input} /></label></div>
    <div className="flex gap-3 border-t border-gray-100 pt-4"><button className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">{semester ? 'Simpan Perubahan' : 'Tambah Semester'}</button><Link href="/master/semester" className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-700">Batal</Link></div>
  </form>
}
