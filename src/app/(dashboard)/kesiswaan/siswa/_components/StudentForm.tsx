import Link from 'next/link'

const religions = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu']
interface StudentValue {
  id: number; nis: string; nisn: string | null; nama: string; jenisKelamin: string; tempatLahir: string | null
  tanggalLahir: Date | null; agama: string | null; alamat: string | null; noHp: string | null; tahunMasuk: string | null; status: string
}

export default function StudentForm({ action, student, error }: {
  action: (data: FormData) => void | Promise<void>
  student?: StudentValue
  error?: string
}) {
  const input = 'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
  return <form action={action} className="max-w-3xl space-y-6 rounded-xl bg-white p-6 shadow-sm">
    {student && <input type="hidden" name="id" value={student.id} />}
    {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error === 'nis' ? 'NIS sudah digunakan di sekolah ini.' : error === 'account' ? 'Username sudah digunakan atau data akun belum memenuhi syarat.' : 'Periksa kembali data siswa.'}</p>}
    <section><h2 className="font-semibold text-[#1e3a5f]">Data Pribadi</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-gray-700">NIS<input required name="nis" maxLength={20} defaultValue={student?.nis} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">NISN<input name="nisn" maxLength={20} defaultValue={student?.nisn ?? ''} className={input} /></label>
      <label className="text-sm font-medium text-gray-700 sm:col-span-2">Nama Lengkap<input required name="nama" maxLength={200} defaultValue={student?.nama} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">Jenis Kelamin<select name="jenisKelamin" required defaultValue={student?.jenisKelamin ?? 'L'} className={input}><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></label>
      <label className="text-sm font-medium text-gray-700">Agama<select name="agama" defaultValue={student?.agama ?? ''} className={input}><option value="">Pilih agama</option>{religions.map((religion) => <option key={religion}>{religion}</option>)}</select></label>
      <label className="text-sm font-medium text-gray-700">Tempat Lahir<input name="tempatLahir" maxLength={100} defaultValue={student?.tempatLahir ?? ''} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">Tanggal Lahir<input name="tanggalLahir" type="date" defaultValue={student?.tanggalLahir?.toISOString().slice(0, 10)} className={input} /></label>
      <label className="text-sm font-medium text-gray-700">Nomor HP<input name="noHp" maxLength={20} defaultValue={student?.noHp ?? ''} className={input} /></label>
      {!student && <label className="text-sm font-medium text-gray-700">Tahun Masuk<input name="tahunMasuk" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} defaultValue={new Date().getFullYear()} className={input} /></label>}
      {student && <label className="text-sm font-medium text-gray-700">Status<select name="status" defaultValue={student.status} className={input}><option value="aktif">Aktif</option><option value="lulus">Lulus</option><option value="keluar">Keluar</option><option value="pindah">Pindah</option></select></label>}
      <label className="text-sm font-medium text-gray-700 sm:col-span-2">Alamat<textarea name="alamat" rows={3} defaultValue={student?.alamat ?? ''} className={input} /></label>
    </div></section>
    {!student && <details className="rounded-lg border border-gray-200 p-4"><summary className="cursor-pointer text-sm font-semibold text-[#1e3a5f]">Akun Login (opsional)</summary><label className="mt-4 flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" name="buatAkun" value="true" />Buat akun login untuk siswa</label><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-gray-700">Username<input name="username" maxLength={50} className={input} /></label><label className="text-sm font-medium text-gray-700">Password<input name="password" type="password" minLength={6} autoComplete="new-password" className={input} /></label></div><p className="mt-2 text-xs text-gray-500">Isi username dan password jika kotak pembuatan akun dipilih.</p></details>}
    <div className="flex gap-3 border-t border-gray-100 pt-4"><button className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">{student ? 'Simpan Perubahan' : 'Simpan Siswa'}</button><Link href={student ? `/kesiswaan/siswa/${student.id}` : '/kesiswaan/siswa'} className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-700">Batal</Link></div>
  </form>
}
