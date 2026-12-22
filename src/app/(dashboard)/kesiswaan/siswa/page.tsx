import Link from 'next/link'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { archiveStudent } from './actions'

const readable = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah', 'wali_kelas'] as const

export default async function StudentsPage({ searchParams }: {
  searchParams: Promise<{ search?: string; status?: string; page?: string; success?: string; error?: string }>
}) {
  const user = await requireRole([...readable])
  const params = await searchParams
  const search = params.search?.trim() ?? ''
  const status = ['aktif', 'lulus', 'keluar', 'pindah'].includes(params.status ?? '') ? params.status : undefined
  const page = Math.max(1, Number(params.page) || 1)
  const where: Prisma.SiswaWhereInput = {
    kodeSekolah: user.kodeSekolah!,
    deletedAt: null,
    ...(status ? { status } : {}),
    ...(search ? { OR: [{ nama: { contains: search, mode: 'insensitive' } }, { nis: { contains: search, mode: 'insensitive' } }, { nisn: { contains: search, mode: 'insensitive' } }] } : {}),
  }
  if (user.role === 'wali_kelas') {
    const homerooms = await prisma.waliKelas.findMany({ where: { kodeSekolah: user.kodeSekolah!, guru: { userId: Number(user.id) } }, select: { rombelId: true } })
    where.siswaRombel = { some: { rombelId: { in: homerooms.length ? homerooms.map((item) => item.rombelId) : [-1] } } }
  }
  const [students, total] = await Promise.all([
    prisma.siswa.findMany({ where, include: { siswaRombel: { where: { tahunAjaran: { aktif: true } }, include: { rombel: true }, take: 1 } }, orderBy: { nama: 'asc' }, skip: (page - 1) * 30, take: 30 }),
    prisma.siswa.count({ where }),
  ])
  const pages = Math.max(1, Math.ceil(total / 30))
  const canEdit = user.role === 'admin_sekolah' || user.role === 'tata_usaha'
  const messages: Record<string, string> = { created: 'Siswa berhasil ditambahkan.', updated: 'Data siswa diperbarui.', archived: 'Data siswa diarsipkan.' }

  return <div className="space-y-6"><header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">Kesiswaan / Data Siswa</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Data Siswa</h1></div>{canEdit && <Link href="/kesiswaan/siswa/create" className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">+ Tambah Siswa</Link>}</header>
    {params.success && messages[params.success] && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{messages[params.success]}</p>}{params.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">Data siswa tidak dapat diproses.</p>}
    <form className="flex flex-wrap gap-3 rounded-xl bg-white p-4 shadow-sm"><label htmlFor="search" className="sr-only">Cari siswa</label><input id="search" name="search" defaultValue={search} placeholder="Cari nama, NIS, atau NISN" className="min-w-56 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm" /><label htmlFor="status" className="sr-only">Status siswa</label><select id="status" name="status" defaultValue={status ?? ''} className="rounded-lg border border-gray-200 px-3 py-2 text-sm"><option value="">Semua status</option><option value="aktif">Aktif</option><option value="lulus">Lulus</option><option value="keluar">Keluar</option><option value="pindah">Pindah</option></select><button className="rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white">Cari</button>{(search || status) && <Link href="/kesiswaan/siswa" className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700">Reset</Link>}</form>
    <section className="overflow-x-auto rounded-xl bg-white shadow-sm"><table className="w-full min-w-[750px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">NIS</th><th className="px-5 py-3">Nama</th><th className="px-5 py-3">Kelas Aktif</th><th className="px-5 py-3">L/P</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Aksi</th></tr></thead><tbody className="divide-y divide-gray-100">{students.map((student) => <tr key={student.id}><td className="px-5 py-3 font-mono">{student.nis}</td><td className="px-5 py-3"><span className="font-semibold">{student.nama}</span>{student.nisn && <span className="block text-xs text-gray-500">NISN: {student.nisn}</span>}</td><td className="px-5 py-3">{student.siswaRombel[0]?.rombel.nama ?? '—'}</td><td className="px-5 py-3">{student.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</td><td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${student.status === 'aktif' ? 'bg-green-100 text-green-800' : student.status === 'keluar' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-800'}`}>{student.status[0].toUpperCase() + student.status.slice(1)}</span></td><td className="px-5 py-3"><div className="flex gap-3"><Link className="text-blue-600 hover:underline" href={`/kesiswaan/siswa/${student.id}`}>Detail</Link>{canEdit && <Link className="text-blue-600 hover:underline" href={`/kesiswaan/siswa/${student.id}/edit`}>Edit</Link>}{user.role === 'admin_sekolah' && <form action={archiveStudent}><input type="hidden" name="id" value={student.id} /><button className="text-red-600 hover:underline">Arsipkan</button></form>}</div></td></tr>)}{!students.length && <tr><td colSpan={6} className="px-5 py-12 text-center text-gray-500">Belum ada data siswa yang cocok.</td></tr>}</tbody></table></section>
    <nav className="flex items-center justify-between text-sm text-gray-600" aria-label="Halaman data siswa"><span>{total} siswa · Halaman {page} dari {pages}</span><div className="flex gap-2">{page > 1 && <Link className="rounded-lg bg-white px-3 py-2 shadow-sm" href={`/kesiswaan/siswa?${new URLSearchParams({ search, status: status ?? '', page: String(page - 1) })}`}>Sebelumnya</Link>}{page < pages && <Link className="rounded-lg bg-white px-3 py-2 shadow-sm" href={`/kesiswaan/siswa?${new URLSearchParams({ search, status: status ?? '', page: String(page + 1) })}`}>Berikutnya</Link>}</div></nav>
  </div>
}
