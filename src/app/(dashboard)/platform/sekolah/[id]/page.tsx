import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { toggleSchoolStatus } from '../actions'

export default async function SchoolDetailPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  await requireRole(['platform_admin'])
  const [{ id: rawId }, messages] = await Promise.all([params, searchParams])
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()
  const school = await prisma.sekolah.findUnique({
    where: { id },
    include: { _count: { select: { siswa: true, guru: true, users: true } }, users: { orderBy: { name: 'asc' } } },
  })
  if (!school) notFound()

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">Platform / Sekolah / Detail</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">{school.nama}</h1></div><div className="flex gap-2"><Link href={`/platform/sekolah/${id}/edit`} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Edit</Link><Link href="/platform/sekolah" className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700">Kembali</Link></div></header>
      {messages.success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{messages.success === 'updated' ? 'Data sekolah berhasil diperbarui.' : `Sekolah ${messages.success === 'activated' ? 'diaktifkan' : 'dinonaktifkan'}.`}</p>}
      {messages.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">Tidak dapat memproses permintaan.</p>}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Info Sekolah</h2><dl className="grid grid-cols-[140px_1fr] gap-y-3 text-sm"><dt className="text-gray-500">Kode Sekolah</dt><dd className="font-mono">{school.kodeSekolah}</dd><dt className="text-gray-500">Jenjang</dt><dd>{school.jenjang ?? '—'}</dd><dt className="text-gray-500">NPSN</dt><dd>{school.npsn ?? '—'}</dd><dt className="text-gray-500">Kota</dt><dd>{school.kota ?? '—'}</dd><dt className="text-gray-500">Provinsi</dt><dd>{school.provinsi ?? '—'}</dd><dt className="text-gray-500">Telepon</dt><dd>{school.telepon ?? '—'}</dd><dt className="text-gray-500">Email</dt><dd>{school.email ?? '—'}</dd><dt className="text-gray-500">Status</dt><dd>{school.status === 'aktif' ? 'Aktif' : 'Nonaktif'}</dd></dl></div>
        <div className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Statistik</h2><div className="grid grid-cols-3 gap-3">{[['Siswa', school._count.siswa], ['Guru', school._count.guru], ['Pengguna', school._count.users]].map(([label, value]) => <div key={String(label)} className="rounded-lg bg-gray-50 p-4 text-center"><div className="text-2xl font-bold text-[#1e3a5f]">{value}</div><div className="mt-1 text-xs text-gray-500">{label}</div></div>)}</div><form action={toggleSchoolStatus} className="mt-5"><input type="hidden" name="id" value={school.id} /><button className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold ${school.status === 'aktif' ? 'bg-red-50 text-red-700' : 'bg-green-600 text-white'}`}>{school.status === 'aktif' ? 'Nonaktifkan Sekolah' : 'Aktifkan Kembali'}</button></form></div>
      </section>
      <section className="overflow-x-auto rounded-xl bg-white shadow-sm"><h2 className="border-b border-gray-100 px-5 py-4 font-semibold text-[#1e3a5f]">Daftar Pengguna</h2><table className="w-full min-w-[600px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-5 py-3">Username</th><th className="px-5 py-3">Nama</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th></tr></thead><tbody className="divide-y divide-gray-100">{school.users.map((user) => <tr key={user.id}><td className="px-5 py-3 font-mono">{user.username ?? '—'}</td><td className="px-5 py-3">{user.name}</td><td className="px-5 py-3">{user.role.replaceAll('_', ' ')}</td><td className="px-5 py-3">{user.aktif ? 'Aktif' : 'Nonaktif'}</td></tr>)}{!school.users.length && <tr><td colSpan={4} className="px-5 py-8 text-center text-gray-500">Belum ada pengguna.</td></tr>}</tbody></table></section>
    </div>
  )
}
