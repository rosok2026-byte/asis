import Link from 'next/link'

interface StudentOption { id: number; nama: string; nis: string }
interface ParentValue { id: number; nama: string; hubungan: string | null; jenisKelamin: string | null; nik: string | null; noHp: string | null; email: string | null; pekerjaan: string | null; alamat: string | null }

export default function ParentForm({ action, students, parent, selectedIds = [], error }: {
  action: (data: FormData) => void | Promise<void>
  students: StudentOption[]
  parent?: ParentValue
  selectedIds?: number[]
  error?: string
}) {
  const input = 'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
  return <form action={action} className="max-w-3xl space-y-6 rounded-xl bg-white p-6 shadow-sm">
    {parent && <input type="hidden" name="id" value={parent.id} />}
    {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error === 'account' ? 'Username sudah digunakan atau data akun belum lengkap.' : 'Periksa kembali data orang tua dan siswa yang dipilih.'}</p>}
    <section><h2 className="font-semibold text-[#1e3a5f]">Data Pribadi</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-gray-700 sm:col-span-2">Nama Lengkap<input required name="nama" maxLength={200} defaultValue={parent?.nama} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">Hubungan<select name="hubungan" required defaultValue={parent?.hubungan ?? 'Ayah'} className={input}>{['Ayah', 'Ibu', 'Wali', 'Kakek', 'Nenek', 'Paman', 'Bibi'].map((relation) => <option key={relation}>{relation}</option>)}</select></label>
      <label className="text-sm font-medium text-gray-700">Jenis Kelamin<select name="jenisKelamin" defaultValue={parent?.jenisKelamin ?? ''} className={input}><option value="">Pilih</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></label>
      <label className="text-sm font-medium text-gray-700">NIK<input name="nik" maxLength={20} defaultValue={parent?.nik ?? ''} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">Nomor HP<input name="noHp" maxLength={20} defaultValue={parent?.noHp ?? ''} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">Email<input name="email" type="email" maxLength={100} defaultValue={parent?.email ?? ''} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">Pekerjaan<input name="pekerjaan" maxLength={100} defaultValue={parent?.pekerjaan ?? ''} className={input} /></label>
      <label className="text-sm font-medium text-gray-700 sm:col-span-2">Alamat<textarea name="alamat" rows={3} defaultValue={parent?.alamat ?? ''} className={input} /></label>
    </div></section>
    <section><h2 className="font-semibold text-[#1e3a5f]">Siswa yang Terhubung</h2><div className="mt-3 max-h-56 space-y-2 overflow-y-auto rounded-lg border border-gray-200 p-3">{students.length ? students.map((student) => <label key={student.id} className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" name="siswaIds" value={student.id} defaultChecked={selectedIds.includes(student.id)} />{student.nama} <span className="text-gray-500">(NIS {student.nis})</span></label>) : <p className="text-sm text-gray-500">Belum ada siswa aktif.</p>}</div></section>
    {!parent && <details className="rounded-lg border border-gray-200 p-4"><summary className="cursor-pointer text-sm font-semibold text-[#1e3a5f]">Akun Login (opsional)</summary><label className="mt-4 flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" name="buatAkun" value="true" />Buat akun login untuk orang tua</label><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-gray-700">Username<input name="username" maxLength={50} className={input} /></label><label className="text-sm font-medium text-gray-700">Password<input name="password" type="password" minLength={6} autoComplete="new-password" className={input} /></label></div></details>}
    <div className="flex gap-3 border-t border-gray-100 pt-4"><button className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">{parent ? 'Simpan Perubahan' : 'Tambah Orang Tua'}</button><Link href={parent ? `/kesiswaan/orang-tua/${parent.id}` : '/kesiswaan/orang-tua'} className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-700">Batal</Link></div>
  </form>
}
