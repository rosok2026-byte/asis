import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { toggleSchoolStatus } from './actions'

interface Props {
  searchParams: Promise<{ search?: string; status?: string; page?: string; success?: string; error?: string }>
}

export default async function SchoolsPage({ searchParams }: Props) {
  await requireRole(['platform_admin'])
  const params = await searchParams
  const search = params.search?.trim() ?? ''
  const status = ['aktif', 'nonaktif'].includes(params.status ?? '') ? params.status : undefined
  const page = Math.max(1, Number(params.page) || 1)
  const where = {
    ...(status ? { status } : {}),
    ...(search ? { OR: [{ nama: { contains: search, mode: 'insensitive' as const } }, { kodeSekolah: { contains: search, mode: 'insensitive' as const } }] } : {}),
  }
  const [schools, total] = await Promise.all([
    prisma.sekolah.findMany({ where, orderBy: { nama: 'asc' }, skip: (page - 1) * 20, take: 20 }),
    prisma.sekolah.count({ where }),
  ])
  const pages = Math.max(1, Math.ceil(total / 20))

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">Platform / Sekolah</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Kelola Sekolah</h1></div><Link href="/platform/sekolah/create" className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">+ Tambah Sekolah</Link></header>

      {params.success && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{params.success === 'created' ? 'Sekolah berhasil dibuat.' : 'Perubahan sekolah berhasil disimpan.'}</p>}
      {params.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">Tidak dapat memproses permintaan sekolah. Periksa kembali data lalu coba lagi.</p>}

      <form className="flex flex-wrap gap-3 rounded-xl bg-white p-4 shadow-sm">
        <label className="sr-only" htmlFor="search">Cari sekolah</label><input id="search" name="search" defaultValue={search} placeholder="Cari nama atau kode sekolah" className="min-w-56 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm" />
        <label className="sr-only" htmlFor="status">Status sekolah</label><select id="status" name="status" defaultValue={status ?? ''} className="rounded-lg border border-gray-200 px-3 py-2 text-sm"><option value="">Semua status</option><option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option></select>
        <button className="rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white">Terapkan</button>
        {(search || status) && <Link href="/platform/sekolah" className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700">Reset</Link>}
      </form>

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm"><table className="w-full min-w-[800px] text-left text-sm">
        <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-4 py-3">Kode</th><th className="px-4 py-3">Nama</th><th className="px-4 py-3">Jenjang</th><th className="px-4 py-3">Kota</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Aktif Sejak</th><th className="px-4 py-3">Aksi</th></tr></thead>
        <tbody className="divide-y divide-gray-100">{schools.map((school) => <tr key={school.id}>
          <td className="px-4 py-3 font-mono text-xs">{school.kodeSekolah}</td><td className="px-4 py-3 font-medium text-gray-800">{school.nama}</td><td className="px-4 py-3">{school.jenjang ?? '—'}</td><td className="px-4 py-3">{school.kota ?? '—'}</td>
          <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${school.status === 'aktif' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{school.status === 'aktif' ? 'Aktif' : 'Nonaktif'}</span></td>
          <td className="px-4 py-3">{school.aktifSejak?.toLocaleDateString('id-ID') ?? '—'}</td>
          <td className="px-4 py-3"><div className="flex items-center gap-3"><Link className="text-blue-600 hover:underline" href={`/platform/sekolah/${school.id}`}>Detail</Link><Link className="text-blue-600 hover:underline" href={`/platform/sekolah/${school.id}/edit`}>Edit</Link><form action={toggleSchoolStatus}><input type="hidden" name="id" value={school.id} /><button className="text-amber-700 hover:underline">{school.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}</button></form></div></td>
        </tr>)}
        {!schools.length && <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">Tidak ada sekolah yang cocok dengan pencarian.</td></tr>}</tbody>
      </table></div>

      <nav className="flex items-center justify-between text-sm text-gray-600" aria-label="Halaman daftar sekolah"><span>{total} sekolah · Halaman {page} dari {pages}</span><div className="flex gap-2">{page > 1 && <Link className="rounded-lg bg-white px-3 py-2 shadow-sm" href={{ query: { search, status, page: page - 1 } }}>Sebelumnya</Link>}{page < pages && <Link className="rounded-lg bg-white px-3 py-2 shadow-sm" href={{ query: { search, status, page: page + 1 } }}>Berikutnya</Link>}</div></nav>
    </div>
  )
}
