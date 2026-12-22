import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

export default async function ParentDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ success?: string }> }) {
  const user = await requireRole(['admin_sekolah', 'tata_usaha', 'kepala_sekolah'])
  const [{ id: rawId }, messages] = await Promise.all([params, searchParams])
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()
  const parent = await prisma.orangTua.findFirst({ where: { id, kodeSekolah: user.kodeSekolah! }, include: { user: { select: { username: true } }, siswa: { include: { siswa: { include: { siswaRombel: { where: { tahunAjaran: { aktif: true } }, include: { rombel: true }, take: 1 } } } } } } })
  if (!parent) notFound()
  const canEdit = user.role === 'admin_sekolah' || user.role === 'tata_usaha'
  return <div className="space-y-6"><header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">Kesiswaan / Orang Tua / Detail</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">{parent.nama}</h1></div><div className="flex gap-2">{canEdit && <Link href={`/kesiswaan/orang-tua/${id}/edit`} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Edit</Link>}<Link href="/kesiswaan/orang-tua" className="rounded-lg bg-gray-100 px-4 py-2 text-sm">Kembali</Link></div></header>
    {messages.success === 'updated' && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">Data orang tua berhasil diperbarui.</p>}
    <section className="grid gap-6 lg:grid-cols-2"><div className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Data Pribadi</h2><dl className="grid grid-cols-[120px_1fr] gap-y-3 text-sm"><dt className="text-gray-500">Hubungan</dt><dd>{parent.hubungan ?? '—'}</dd><dt className="text-gray-500">NIK</dt><dd>{parent.nik ?? '—'}</dd><dt className="text-gray-500">Jenis Kelamin</dt><dd>{parent.jenisKelamin === 'L' ? 'Laki-laki' : parent.jenisKelamin === 'P' ? 'Perempuan' : '—'}</dd><dt className="text-gray-500">No. HP</dt><dd>{parent.noHp ?? '—'}</dd><dt className="text-gray-500">Email</dt><dd>{parent.email ?? '—'}</dd><dt className="text-gray-500">Pekerjaan</dt><dd>{parent.pekerjaan ?? '—'}</dd><dt className="text-gray-500">Akun</dt><dd>{parent.user?.username ?? '—'}</dd></dl></div><div className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Anak / Siswa Terhubung</h2>{parent.siswa.length ? <ul className="divide-y divide-gray-100">{parent.siswa.map((relation) => <li key={relation.id} className="flex justify-between gap-3 py-3 first:pt-0 last:pb-0 text-sm"><div><p className="font-semibold">{relation.siswa.nama}</p><p className="text-gray-500">NIS {relation.siswa.nis} · {relation.hubungan ?? parent.hubungan ?? 'Hubungan belum diatur'}</p></div><span className="text-gray-500">{relation.siswa.siswaRombel[0]?.rombel.nama ?? 'Belum ditempatkan'}</span></li>)}</ul> : <p className="text-sm text-gray-500">Belum ada siswa yang terhubung.</p>}</div></section>
  </div>
}
