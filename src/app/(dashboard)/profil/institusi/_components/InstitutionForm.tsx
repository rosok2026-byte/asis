'use client'

import Link from 'next/link'
import { deleteInstitutionLogo, updateInstitution } from '../../actions'
import { useState } from 'react'

type School = {
  nama: string
  npsn: string | null
  jenjang: string | null
  kepalaSekolah: string | null
  alamat: string | null
  kota: string | null
  provinsi: string | null
  kodePos: string | null
  telepon: string | null
  email: string | null
  website: string | null
  logo: string | null
  kodeSekolah: string
}

const JENJANG = ['SD', 'SMP', 'SMA', 'SMK', 'MI', 'MTs', 'MA']

export function InstitutionForm({
  school,
  editable,
  success,
  error,
}: {
  school: School
  editable: boolean
  success?: string
  error?: string
}) {
  const [preview, setPreview] = useState<string | null>(null)

  const inputClass =
    'mt-1 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-600'

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (ev) => setPreview(ev.target?.result as string)
      reader.readAsDataURL(file)
    }
  }

  const logoSrc = preview ?? school.logo ?? null

  return (
    <section className="space-y-6 max-w-3xl">
      <header className="flex items-center justify-between">
        <div>
          <Link href="/profil" className="text-sm text-blue-600 hover:underline">
            ← Profil Saya
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-[#1e3a5f]">Pengaturan Institusi</h1>
        </div>
      </header>

      {/* Alert */}
      {(success || error) && (
        <div
          className={`rounded-xl p-4 text-sm border ${
            error
              ? 'bg-red-50 text-red-700 border-red-200'
              : 'bg-green-50 text-green-700 border-green-200'
          }`}
        >
          {error
            ? '❌ Data institusi tidak valid. Periksa kembali isian dan ukuran file logo.'
            : success === 'logo-deleted'
            ? '✅ Logo sekolah berhasil dihapus.'
            : '✅ Data institusi berhasil diperbarui.'}
        </div>
      )}

      <form action={updateInstitution} encType="multipart/form-data" className="space-y-5">
        {/* Logo & Identitas */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-[#1e3a5f] mb-5 pb-3 border-b border-gray-100 text-base">
            🖼️ Logo & Identitas Utama
          </h2>

          {/* Logo Preview */}
          <div className="flex flex-wrap items-start gap-5 mb-6">
            <div className="flex-shrink-0">
              {logoSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={logoSrc}
                  alt="Logo sekolah"
                  className="w-24 h-24 rounded-xl border-2 border-gray-200 object-contain p-1 bg-white"
                />
              ) : (
                <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center text-4xl bg-gray-50">
                  🏫
                </div>
              )}
            </div>

            <div className="flex-1">
              <p className="font-semibold text-gray-700 mb-1">Logo Sekolah</p>
              <p className="text-xs text-gray-400 mb-3">
                Format: JPG, PNG, atau WEBP. Ukuran maksimal 2 MB.<br />
                Disarankan ukuran persegi (mis. 200×200 px).
              </p>
              {editable && (
                <>
                  <input
                    type="file"
                    name="logo"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#1e3a5f] file:text-white hover:file:bg-blue-700 cursor-pointer"
                  />
                  <input type="hidden" name="kodeSekolah" value={school.kodeSekolah} />
                  {school.logo && !preview && (
                    <button
                      formAction={deleteInstitutionLogo}
                      formNoValidate
                      className="mt-2 ml-0 inline-block px-3 py-1.5 rounded-lg border border-red-200 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      🗑️ Hapus Logo
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Nama & Jenjang */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Nama Sekolah <span className="text-red-500">*</span>
              </label>
              <input
                required
                name="nama"
                maxLength={200}
                defaultValue={school.nama}
                disabled={!editable}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Jenjang <span className="text-red-500">*</span>
              </label>
              <select
                name="jenjang"
                defaultValue={school.jenjang ?? ''}
                disabled={!editable}
                className={inputClass}
              >
                {JENJANG.map((j) => (
                  <option key={j} value={j}>{j}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">NPSN</label>
              <input name="npsn" maxLength={20} defaultValue={school.npsn ?? ''} disabled={!editable} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Kode Sekolah</label>
              <input disabled value={school.kodeSekolah} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Kepala Sekolah</label>
              <input name="kepalaSekolah" maxLength={200} defaultValue={school.kepalaSekolah ?? ''} disabled={!editable} className={inputClass} />
            </div>
          </div>
        </div>

        {/* Alamat & Kontak */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-[#1e3a5f] mb-5 pb-3 border-b border-gray-100 text-base">
            📍 Alamat & Kontak
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Alamat Lengkap</label>
              <textarea
                name="alamat"
                maxLength={500}
                defaultValue={school.alamat ?? ''}
                disabled={!editable}
                rows={2}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                ['Kota / Kabupaten', 'kota', school.kota, 100],
                ['Provinsi', 'provinsi', school.provinsi, 100],
                ['Kode Pos', 'kodePos', school.kodePos, 10],
                ['Telepon', 'telepon', school.telepon, 20],
              ].map(([label, name, value, maxLen]) => (
                <div key={name as string}>
                  <label className="block text-sm font-medium text-gray-700">{label as string}</label>
                  <input name={name as string} maxLength={maxLen as number} defaultValue={(value as string) ?? ''} disabled={!editable} className={inputClass} />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input type="email" name="email" maxLength={100} defaultValue={school.email ?? ''} disabled={!editable} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Website</label>
                <input type="url" name="website" maxLength={100} defaultValue={school.website ?? ''} disabled={!editable} placeholder="https://sekolah.sch.id" className={inputClass} />
              </div>
            </div>
          </div>
        </div>

        {editable && (
          <div className="flex gap-3">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              💾 Simpan Perubahan
            </button>
            <Link
              href="/profil"
              className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-200 transition-colors"
            >
              Batal
            </Link>
          </div>
        )}
      </form>
    </section>
  )
}
