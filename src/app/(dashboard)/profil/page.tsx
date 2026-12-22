import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function ProfilPage() {
  const session = await auth()
  if (!session) redirect('/login')
  const user = session.user as any
  const isAdmin = user.role === 'admin_sekolah' || user.role === 'kepala_sekolah'

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#1e3a5f]">Profil Saya</h1>
        {isAdmin && (
          <Link
            href="/profil/institusi"
            className="flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            🏫 Pengaturan Institusi
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Info Akun */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-[#1e3a5f] mb-4 pb-3 border-b border-gray-100">Info Akun</h2>
          <table className="text-sm w-full">
            <tbody>
              {[
                ['Nama', user.name],
                ['Username', user.username ?? '-'],
                ['Email', user.email ?? '-'],
                ['Role', user.role?.replace('_', ' ')],
                ['Kode Sekolah', user.kodeSekolah ?? 'Platform Admin'],
              ].map(([k, v]) => (
                <tr key={k} className="border-b border-gray-50 last:border-0">
                  <td className="text-gray-500 py-2.5 w-36 text-xs uppercase tracking-wide font-medium">{k}</td>
                  <td className="font-medium py-2.5">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 p-3 bg-yellow-50 rounded-lg text-xs text-yellow-700 border border-yellow-200">
            🔒 Username dan password hanya bisa diubah oleh Admin Sekolah.
          </div>
        </div>

        {/* Pengaturan Institusi — card shortcut */}
        {isAdmin && (
          <div className="bg-white rounded-xl p-6 shadow-sm border-2 border-dashed border-gray-200 hover:border-blue-300 transition-colors">
            <h2 className="font-semibold text-[#1e3a5f] mb-4 pb-3 border-b border-gray-100">🏫 Pengaturan Institusi</h2>
            <p className="text-sm text-gray-500 mb-5">
              Ubah nama sekolah, logo, jenjang, kepala sekolah, alamat, dan kontak sekolah.
            </p>
            <div className="space-y-2 text-sm text-gray-600 mb-5">
              {[
                '✏️ Nama & jenjang sekolah',
                '🖼️ Upload/ganti logo sekolah',
                '👤 Nama kepala sekolah',
                '📍 Alamat lengkap',
                '📞 Telepon, email, website',
              ].map((item) => (
                <div key={item}>{item}</div>
              ))}
            </div>
            <Link
              href="/profil/institusi"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e3a5f] text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              🏫 Buka Pengaturan Institusi →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
