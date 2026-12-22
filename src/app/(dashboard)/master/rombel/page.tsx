import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { deleteRombel } from './actions'

export default async function RombelsPage({ searchParams }: {
  searchParams: Promise<{ tahunAjaranId?: string; success?: string; error?: string }>
}) {
  const user = await requireRole(['admin_sekolah', 'tata_usaha', 'kepala_sekolah'])
  const params = await searchParams
  const years = await prisma.tahunAjaran.findMany({ where: { kodeSekolah: user.kodeSekolah! }, orderBy: { tanggalMulai: 'desc' } })
  const selected = Number(params.tahunAjaranId)
  const yearId = years.some((year) => year.id === selected) ? selected : years.find((year) => year.aktif)?.id
  const rombels = await prisma.rombel.findMany({
    where: { kodeSekolah: user.kodeSekolah!, ...(yearId ? { tahunAjaranId: yearId } : {}) },
    include: { kelas: true, tahunAjaran: true, waliKelas: { include: { guru: true } }, _count: { select: { siswaRombel: true } } },
    orderBy: { nama: 'asc' },
  })
  const success: Record<string, string> = { created: 'Rombel ditambahkan.', updated: 'Rombel diperbarui.', deleted: 'Rombel dihapus.' }
  const errors: Record<string, string> = { 'in-use': 'Rombel masih dipakai siswa, wali kelas, penugasan, atau jadwal.', 'not-found': 'Rombel tidak ditemukan.' }

  return <div className="space-y-6"><header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">Data Master / Rombel</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Rombongan Belajar</h1></div><Link href="/master/rombel/create" className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">+ Tambah Rombel</Link></header>
    {params.success && success[params.success] && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{success[params.success]}</p>}{params.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{errors[params.error] ?? 'Operasi gagal.'}</p>}
    <form className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow-sm"><label htmlFor="tahunAjaranId" className="text-sm font-medium text-gray-700">Tahun Ajaran</label><select id="tahunAjaranId" name="tahunAjaranId" defaultValue={yearId ?? ''} className="rounded-lg border border-gray-200 px-3 py-2 text-sm"><option value="">Semua tahun ajaran</option>{years.map((year) => <option key={year.id} value={year.id}>{year.nama}{year.aktif ? ' (Aktif)' : ''}</option>)}</select><button className="rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white">Terapkan</button></form>
    <section className="overflow-x-auto rounded-xl bg-white shadow-sm"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Nama Rombel</th><th className="px-5 py-3">Kelas</th><th className="px-5 py-3">Tahun Ajaran</th><th className="px-5 py-3">Ruangan</th><th className="px-5 py-3">Siswa/Kapasitas</th><th className="px-5 py-3">Wali Kelas</th><th className="px-5 py-3">Aksi</th></tr></thead><tbody className="divide-y divide-gray-100">{rombels.map((rombel) => <tr key={rombel.id}><td className="px-5 py-3 font-semibold">{rombel.nama}</td><td className="px-5 py-3">{rombel.kelas.nama}</td><td className="px-5 py-3">{rombel.tahunAjaran.nama}</td><td className="px-5 py-3">{rombel.ruangan ?? '—'}</td><td className="px-5 py-3">{rombel._count.siswaRombel} / {rombel.kapasitas}</td><td className="px-5 py-3">{rombel.waliKelas?.guru.nama ?? 'Belum ditetapkan'}</td><td className="px-5 py-3"><div className="flex gap-3"><Link className="text-blue-600 hover:underline" href={`/master/rombel/${rombel.id}/edit`}>Edit</Link><form action={deleteRombel}><input type="hidden" name="id" value={rombel.id} /><button className="text-red-600 hover:underline">Hapus</button></form></div></td></tr>)}{!rombels.length && <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-500">Belum ada rombel untuk tahun ajaran ini.</td></tr>}</tbody></table></section>
  </div>
}
