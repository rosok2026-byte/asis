import Link from 'next/link'

const levels = ['SD', 'SMP', 'SMA', 'SMK', 'MI', 'MTs', 'MA']

export interface SchoolValues {
  id?: number
  kodeSekolah?: string
  nama?: string
  jenjang?: string | null
  npsn?: string | null
  kota?: string | null
  provinsi?: string | null
  telepon?: string | null
  email?: string | null
  website?: string | null
  catatan?: string | null
}

export default function SchoolForm({ action, school, creating, error }: {
  action: (formData: FormData) => void | Promise<void>
  school?: SchoolValues
  creating: boolean
  error?: string
}) {
  const inputClass = 'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm'
  return (
    <form action={action} className="max-w-3xl space-y-5 rounded-xl bg-white p-6 shadow-sm">
      {school?.id && <input type="hidden" name="id" value={school.id} />}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error === 'duplicate' ? 'Kode sekolah sudah digunakan.' : 'Data belum valid. Periksa kembali semua kolom.'}</p>}
      <div><h2 className="font-semibold text-[#1e3a5f]">Data Sekolah</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">
        {creating && <label className="text-sm font-medium text-gray-700">Kode Sekolah<input required name="kodeSekolah" maxLength={20} pattern="[A-Za-z0-9]+" autoCapitalize="characters" defaultValue={school?.kodeSekolah} className={inputClass} /><span className="mt-1 block text-xs font-normal text-gray-500">Huruf dan angka saja; kode tidak dapat diubah.</span></label>}
        <label className="text-sm font-medium text-gray-700">Jenjang<select required name="jenjang" defaultValue={school?.jenjang ?? ''} className={inputClass}><option value="">Pilih jenjang</option>{levels.map((level) => <option key={level}>{level}</option>)}</select></label>
        <label className="text-sm font-medium text-gray-700 sm:col-span-2">Nama Sekolah<input required name="nama" maxLength={200} defaultValue={school?.nama} className={inputClass} /></label>
        <label className="text-sm font-medium text-gray-700">NPSN<input name="npsn" maxLength={20} defaultValue={school?.npsn ?? ''} className={inputClass} /></label>
        <label className="text-sm font-medium text-gray-700">Kota<input name="kota" maxLength={100} defaultValue={school?.kota ?? ''} className={inputClass} /></label>
        <label className="text-sm font-medium text-gray-700">Provinsi<input name="provinsi" maxLength={100} defaultValue={school?.provinsi ?? ''} className={inputClass} /></label>
        <label className="text-sm font-medium text-gray-700">Telepon<input name="telepon" maxLength={20} defaultValue={school?.telepon ?? ''} className={inputClass} /></label>
        <label className="text-sm font-medium text-gray-700">Email<input name="email" type="email" maxLength={100} defaultValue={school?.email ?? ''} className={inputClass} /></label>
        <label className="text-sm font-medium text-gray-700">Website<input name="website" type="url" maxLength={100} defaultValue={school?.website ?? ''} className={inputClass} /></label>
        <label className="text-sm font-medium text-gray-700 sm:col-span-2">Catatan<textarea name="catatan" rows={3} defaultValue={school?.catatan ?? ''} className={inputClass} /></label>
      </div></div>
      {creating && <div><h2 className="font-semibold text-[#1e3a5f]">Akun Admin Sekolah Pertama</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-gray-700">Username<input required name="adminUsername" maxLength={50} pattern="[A-Za-z0-9_-]+" className={inputClass} /></label>
        <label className="text-sm font-medium text-gray-700">Nama Admin<input required name="adminName" maxLength={100} className={inputClass} /></label>
        <label className="text-sm font-medium text-gray-700 sm:col-span-2">Password awal<input required name="adminPassword" type="password" minLength={8} autoComplete="new-password" className={inputClass} /><span className="mt-1 block text-xs font-normal text-gray-500">Minimal 8 karakter.</span></label>
      </div></div>}
      <div className="flex gap-3 border-t border-gray-100 pt-4"><button className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">{creating ? 'Buat Sekolah' : 'Simpan Perubahan'}</button><Link href={creating ? '/platform/sekolah' : `/platform/sekolah/${school?.id}`} className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700">Batal</Link></div>
    </form>
  )
}
