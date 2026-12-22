import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { deleteParent } from './actions'

export default async function ParentsPage({ searchParams }: { searchParams: Promise<{ search?: string; success?: string; error?: string }> }) {
  const user = await requireRole(['admin_sekolah', 'tata_usaha', 'kepala_sekolah'])
  const params = await searchParams
  const search = params.search?.trim() ?? ''
  const parents = await prisma.orangTua.findMany({
    where: { kodeSekolah: user.kodeSekolah!, ...(search ? { OR: [{ nama: { contains: search, mode: 'insensitive' } }, { noHp: { contains: search, mode: 'insensitive' } }] } : {}) },
    include: { user: { select: { username: true } }, siswa: { include: { siswa: { select: { id: true, nama: true } } } } },
    orderBy: { nama: 'asc' },
  })
  const canEdit = user.role === 'admin_sekolah' || user.role === 'tata_usaha'
  const success: Record<string, string> = { created: 'Data orang tua berhasil ditambahkan.', updated: 'Data orang tua diperbarui.', deleted: 'Data orang tua dihapus.' }
  return <div className="space-y-6"><header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">Kesiswaan / Orang Tua</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Data Orang Tua / Wali</h1></div>{canEdit && <Link href="/kesiswaan/orang-tua/create" className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">+ Tambah</Link>}</header>
    {params.success && success[params.success] && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success[params.success]}</p>}{params.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">Permintaan tidak dapat diproses.</p>}
    <form className="flex gap-3 rounded-xl bg-white p-4 shadow-sm"><label htmlFor="search" className="sr-only">Cari orang tua</label><input id="search" name="search" defaultValue={search} placeholder="Cari nama atau nomor HP" className="min-w-56 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm" /><button className="rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white">Cari</button>{search && <Link href="/kesiswaan/orang-tua" className="rounded-lg bg-gray-100 px-4 py-2 text-sm">Reset</Link>}</form>
    <section className="overflow-x-auto rounded-xl bg-white shadow-sm"><table className="w-full min-w-[750px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Nama</th><th className="px-5 py-3">Hubungan</th><th className="px-5 py-3">No. HP</th><th className="px-5 py-3">Siswa Terhubung</th><th className="px-5 py-3">Akun</th><th className="px-5 py-3">Aksi</th></tr></thead><tbody className="divide-y divide-gray-100">{parents.map((parent) => <tr key={parent.id}><td className="px-5 py-3 font-semibold">{parent.nama}</td><td className="px-5 py-3">{parent.hubungan ?? '—'}</td><td className="px-5 py-3">{parent.noHp ?? '—'}</td><td className="px-5 py-3">{parent.siswa.length ? parent.siswa.map((relation) => relation.siswa.nama).join(', ') : <span className="text-gray-400">Belum terhubung</span>}</td><td className="px-5 py-3">{parent.user?.username ?? '—'}</td><td className="px-5 py-3"><div className="flex gap-3"><Link className="text-blue-600 hover:underline" href={`/kesiswaan/orang-tua/${parent.id}`}>Detail</Link>{canEdit && <><Link className="text-blue-600 hover:underline" href={`/kesiswaan/orang-tua/${parent.id}/edit`}>Edit</Link><form action={deleteParent}><input type="hidden" name="id" value={parent.id} /><button className="text-red-600 hover:underline">Hapus</button></form></>}</div></td></tr>)}{!parents.length && <tr><td colSpan={6} className="px-5 py-12 text-center text-gray-500">Belum ada data orang tua/wali.</td></tr>}</tbody></table></section>
  </div>
}
