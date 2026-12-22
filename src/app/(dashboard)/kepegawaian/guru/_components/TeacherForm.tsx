import Link from 'next/link'

const religions = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu']
const degrees = ['D3', 'S1', 'S2', 'S3']
const employment = ['PNS', 'PPPK', 'GTY', 'GTT', 'Honorer']
interface TeacherValue {
  id: number; nama: string; nip: string | null; nuptk: string | null; jenisKelamin: string | null; tempatLahir: string | null
  tanggalLahir: Date | null; agama: string | null; noHp: string | null; email: string | null; alamat: string | null
  pendidikanTerakhir: string | null; statusKepegawaian: string | null; aktif: boolean
}

export default function TeacherForm({ action, teacher, error }: { action: (data: FormData) => void | Promise<void>; teacher?: TeacherValue; error?: string }) {
  const input = 'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
  return <form action={action} className="max-w-3xl space-y-6 rounded-xl bg-white p-6 shadow-sm">
    {teacher && <input type="hidden" name="id" value={teacher.id} />}
    {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error === 'account' ? 'Username sudah digunakan atau data akun belum lengkap.' : 'Periksa kembali data guru.'}</p>}
    <section><h2 className="font-semibold text-[#1e3a5f]">Data Pribadi</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-gray-700 sm:col-span-2">Nama Lengkap<input required name="nama" maxLength={200} defaultValue={teacher?.nama} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">NIP<input name="nip" maxLength={30} defaultValue={teacher?.nip ?? ''} className={input} /></label><label className="text-sm font-medium text-gray-700">NUPTK<input name="nuptk" maxLength={20} defaultValue={teacher?.nuptk ?? ''} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">Jenis Kelamin<select name="jenisKelamin" required defaultValue={teacher?.jenisKelamin ?? 'L'} className={input}><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></label><label className="text-sm font-medium text-gray-700">Agama<select name="agama" defaultValue={teacher?.agama ?? ''} className={input}><option value="">Pilih agama</option>{religions.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="text-sm font-medium text-gray-700">Tempat Lahir<input name="tempatLahir" maxLength={100} defaultValue={teacher?.tempatLahir ?? ''} className={input} /></label><label className="text-sm font-medium text-gray-700">Tanggal Lahir<input name="tanggalLahir" type="date" defaultValue={teacher?.tanggalLahir?.toISOString().slice(0, 10)} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">Nomor HP<input name="noHp" maxLength={20} defaultValue={teacher?.noHp ?? ''} className={input} /></label><label className="text-sm font-medium text-gray-700">Email<input name="email" type="email" maxLength={100} defaultValue={teacher?.email ?? ''} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">Pendidikan Terakhir<select name="pendidikanTerakhir" defaultValue={teacher?.pendidikanTerakhir ?? ''} className={input}><option value="">Pilih</option>{degrees.map((item) => <option key={item}>{item}</option>)}</select></label><label className="text-sm font-medium text-gray-700">Status Kepegawaian<select name="statusKepegawaian" defaultValue={teacher?.statusKepegawaian ?? ''} className={input}><option value="">Pilih</option>{employment.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="text-sm font-medium text-gray-700 sm:col-span-2">Alamat<textarea name="alamat" rows={3} defaultValue={teacher?.alamat ?? ''} className={input} /></label>
      {teacher && <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" name="aktif" value="true" defaultChecked={teacher.aktif} />Guru aktif</label>}
    </div></section>
    {!teacher && <details className="rounded-lg border border-gray-200 p-4"><summary className="cursor-pointer text-sm font-semibold text-[#1e3a5f]">Akun Login (opsional)</summary><label className="mt-4 flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" name="buatAkun" value="true" />Buat akun login untuk guru</label><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-gray-700">Username<input name="username" maxLength={50} className={input} /></label><label className="text-sm font-medium text-gray-700">Password<input name="password" type="password" minLength={6} autoComplete="new-password" className={input} /></label></div></details>}
    <div className="flex gap-3 border-t border-gray-100 pt-4"><button className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">{teacher ? 'Simpan Perubahan' : 'Tambah Guru'}</button><Link href={teacher ? `/kepegawaian/guru/${teacher.id}` : '/kepegawaian/guru'} className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-700">Batal</Link></div>
  </form>
}
