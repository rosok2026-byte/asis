import Link from 'next/link'
import type { Role } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { deleteUser, toggleUser } from './actions'

const roles = ['admin_sekolah', 'kepala_sekolah', 'tata_usaha', 'bendahara', 'guru', 'wali_kelas', 'siswa', 'orang_tua'] as const
const roleLabels: Record<string, string> = { admin_sekolah: 'Admin Sekolah', kepala_sekolah: 'Kepala Sekolah', tata_usaha: 'Tata Usaha', bendahara: 'Bendahara', guru: 'Guru', wali_kelas: 'Wali Kelas', siswa: 'Siswa', orang_tua: 'Orang Tua' }
const messages: Record<string, string> = { created: 'Pengguna berhasil ditambahkan.', updated: 'Pengguna berhasil diperbarui.', deleted: 'Pengguna berhasil dihapus.', activated: 'Akun berhasil diaktifkan.', deactivated: 'Akun berhasil dinonaktifkan.' }

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; role?: string; status?: string; page?: string; success?: string; error?: string }> }) {
  const actor = await requireRole(['admin_sekolah'])
  const params = await searchParams
  const q = params.q?.trim() ?? ''
  const role = roles.includes((params.role ?? '') as typeof roles[number]) ? params.role : ''
  const status = ['aktif', 'nonaktif'].includes(params.status ?? '') ? params.status : ''
  const page = Math.max(1, Number(params.page) || 1)
  const where = { kodeSekolah: actor.kodeSekolah!, tipe: 'sekolah' as const, role: role ? role as Role : { in: [...roles] as Role[] }, ...(q ? { OR: [{ name: { contains: q } }, { username: { contains: q } }] } : {}), ...(status ? { aktif: status === 'aktif' } : {}) }
  const [users, total] = await Promise.all([
    prisma.user.findMany({ where, orderBy: [{ role: 'asc' }, { name: 'asc' }], skip: (page - 1) * 30, take: 30, select: { id: true, name: true, username: true, role: true, aktif: true, lastLoginAt: true } }),
    prisma.user.count({ where }),
  ])
  const pages = Math.max(1, Math.ceil(total / 30))
  const query = new URLSearchParams({ ...(q ? { q } : {}), ...(role ? { role } : {}), ...(status ? { status } : {}) })
  const errorMessages: Record<string, string> = { self: 'Akun Anda sendiri tidak dapat dihapus atau dinonaktifkan.', 'not-found': 'Pengguna tidak ditemukan.' }
  return <div className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">Pengaturan / Pengguna</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Pengguna Sekolah</h1><p className="mt-1 text-sm text-gray-500">{total} akun</p></div><Link href="/pengaturan/users/create" className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">+ Tambah Pengguna</Link></header>
    {params.success && messages[params.success] && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{messages[params.success]}</p>}{params.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{errorMessages[params.error] ?? 'Operasi gagal.'}</p>}
    <form className="flex flex-wrap gap-3 rounded-xl bg-white p-4 shadow-sm"><input name="q" defaultValue={q} placeholder="Cari nama atau username" className="min-w-56 flex-1 rounded-lg border px-3 py-2 text-sm"/><select name="role" defaultValue={role} className="rounded-lg border px-3 py-2 text-sm"><option value="">Semua role</option>{roles.map((item)=><option key={item} value={item}>{roleLabels[item]}</option>)}</select><select name="status" defaultValue={status} className="rounded-lg border px-3 py-2 text-sm"><option value="">Semua status</option><option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option></select><button className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-semibold text-white">Terapkan</button></form>
    <section className="overflow-x-auto rounded-xl bg-white shadow-sm"><table className="w-full min-w-[800px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Nama</th><th className="px-5 py-3">Username</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Login Terakhir</th><th className="px-5 py-3">Aksi</th></tr></thead><tbody className="divide-y divide-gray-100">{users.map((user)=><tr key={user.id}><td className="px-5 py-3 font-semibold">{user.name}</td><td className="px-5 py-3">{user.username ?? '—'}</td><td className="px-5 py-3">{roleLabels[user.role] ?? user.role}</td><td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.aktif?'bg-green-50 text-green-700':'bg-gray-100 text-gray-600'}`}>{user.aktif?'Aktif':'Nonaktif'}</span></td><td className="px-5 py-3">{user.lastLoginAt ? new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'}).format(user.lastLoginAt) : 'Belum pernah'}</td><td className="px-5 py-3"><div className="flex flex-wrap gap-3"><Link className="text-blue-600 hover:underline" href={`/pengaturan/users/${user.id}/edit`}>Edit</Link>{user.id!==Number(actor.id)&&<><form action={toggleUser}><input type="hidden" name="id" value={user.id}/><button className="text-amber-700 hover:underline">{user.aktif?'Nonaktifkan':'Aktifkan'}</button></form><form action={deleteUser}><input type="hidden" name="id" value={user.id}/><button className="text-red-600 hover:underline">Hapus</button></form></>}</div></td></tr>)}{!users.length&&<tr><td colSpan={6} className="px-5 py-12 text-center text-gray-500">Tidak ada pengguna yang cocok.</td></tr>}</tbody></table></section>
    {pages>1&&<nav aria-label="Halaman pengguna" className="flex items-center justify-between text-sm"><span>Halaman {page} dari {pages}</span><div className="flex gap-3">{page>1&&<Link className="text-blue-600 hover:underline" href={`?${query.toString()}&page=${page-1}`}>Sebelumnya</Link>}{page<pages&&<Link className="text-blue-600 hover:underline" href={`?${query.toString()}&page=${page+1}`}>Berikutnya</Link>}</div></nav>}
  </div>
}
