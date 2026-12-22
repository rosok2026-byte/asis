import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { activateSemester, deleteSemester } from './actions'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const

export default async function SemestersPage({ searchParams }: {
  searchParams: Promise<{ success?: string; error?: string }>
}) {
  const user = await requireRole([...roles])
  const params = await searchParams
  const semesters = await prisma.semester.findMany({ where: { kodeSekolah: user.kodeSekolah! }, include: { tahunAjaran: true }, orderBy: { id: 'desc' } })
  const errorMessages: Record<string, string> = {
    active: 'Semester aktif tidak dapat dihapus.',
    'in-use': 'Semester sudah dipakai dalam penugasan guru, nilai, atau tagihan.',
    invalid: 'Permintaan tidak valid.',
    'not-found': 'Semester tidak ditemukan.',
  }
  const successMessages: Record<string, string> = { created: 'Semester ditambahkan.', updated: 'Semester diperbarui.', activated: 'Semester diaktifkan.', deleted: 'Semester dihapus.' }

  return <div className="space-y-6"><header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">Data Master / Semester</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Semester</h1></div><Link href="/master/semester/create" className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">+ Tambah Semester</Link></header>
    {params.success && successMessages[params.success] && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{successMessages[params.success]}</p>}{params.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{errorMessages[params.error] ?? 'Operasi gagal.'}</p>}
    <section className="overflow-x-auto rounded-xl bg-white shadow-sm"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr><th className="px-5 py-3">Tahun Ajaran</th><th className="px-5 py-3">Semester</th><th className="px-5 py-3">Mulai</th><th className="px-5 py-3">Selesai</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Aksi</th></tr></thead><tbody className="divide-y divide-gray-100">{semesters.map((semester) => <tr key={semester.id}><td className="px-5 py-3">{semester.tahunAjaran.nama}</td><td className="px-5 py-3 font-semibold">{semester.nomor === '1' ? 'Ganjil (1)' : 'Genap (2)'}</td><td className="px-5 py-3">{semester.tanggalMulai.toLocaleDateString('id-ID')}</td><td className="px-5 py-3">{semester.tanggalSelesai.toLocaleDateString('id-ID')}</td><td className="px-5 py-3">{semester.aktif ? <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">Aktif</span> : <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">Tidak aktif</span>}</td><td className="px-5 py-3"><div className="flex gap-3">{!semester.aktif && <form action={activateSemester}><input type="hidden" name="id" value={semester.id} /><button className="text-green-700 hover:underline">Aktifkan</button></form>}<Link className="text-blue-600 hover:underline" href={`/master/semester/${semester.id}/edit`}>Edit</Link>{!semester.aktif && <form action={deleteSemester}><input type="hidden" name="id" value={semester.id} /><button className="text-red-600 hover:underline">Hapus</button></form>}</div></td></tr>)}{!semesters.length && <tr><td colSpan={6} className="px-5 py-12 text-center text-gray-500">Belum ada semester. Buat tahun ajaran terlebih dahulu.</td></tr>}</tbody></table></section>
  </div>
}
