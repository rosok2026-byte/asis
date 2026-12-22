import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

export default async function StudentDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ success?: string }> }) {
  const user = await requireRole(['admin_sekolah', 'tata_usaha', 'kepala_sekolah', 'wali_kelas'])
  const [{ id: rawId }, messages] = await Promise.all([params, searchParams])
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()
  let allowedRombelIds: number[] | undefined
  if (user.role === 'wali_kelas') {
    const assignments = await prisma.waliKelas.findMany({ where: { kodeSekolah: user.kodeSekolah!, guru: { userId: Number(user.id) } }, select: { rombelId: true } })
    allowedRombelIds = assignments.map((item) => item.rombelId)
  }
  const student = await prisma.siswa.findFirst({
    where: { id, kodeSekolah: user.kodeSekolah!, deletedAt: null, ...(allowedRombelIds ? { siswaRombel: { some: { rombelId: { in: allowedRombelIds.length ? allowedRombelIds : [-1] } } } } : {}) },
    include: {
      siswaRombel: { include: { rombel: { include: { kelas: true } }, tahunAjaran: true }, orderBy: { tahunAjaran: { tanggalMulai: 'desc' } } },
      orangTua: { include: { orangTua: true } },
      tagihan: { include: { jenisTagihan: true }, orderBy: { createdAt: 'desc' }, take: 5 },
    },
  })
  if (!student) notFound()
  const canEdit = user.role === 'admin_sekolah' || user.role === 'tata_usaha'

  return <div className="space-y-6"><header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">Kesiswaan / Siswa / Detail</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">{student.nama}</h1></div><div className="flex gap-2">{canEdit && <><Link href={`/kesiswaan/siswa/${id}/penempatan`} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">Kelola Penempatan</Link><Link href={`/kesiswaan/siswa/${id}/edit`} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Edit</Link></> }<Link href="/kesiswaan/siswa" className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700">Kembali</Link></div></header>
    {messages.success === 'updated' && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">Data siswa berhasil diperbarui.</p>}
    {messages.success === 'placement-saved' && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">Penempatan siswa berhasil disimpan.</p>}
    {messages.success === 'placement-removed' && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">Penempatan siswa pada tahun ajaran aktif dihapus.</p>}
    <div className="grid gap-6 lg:grid-cols-2"><section className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Data Pribadi</h2><dl className="grid grid-cols-[140px_1fr] gap-y-3 text-sm"><dt className="text-gray-500">NIS</dt><dd className="font-mono">{student.nis}</dd><dt className="text-gray-500">NISN</dt><dd>{student.nisn ?? '—'}</dd><dt className="text-gray-500">Jenis Kelamin</dt><dd>{student.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</dd><dt className="text-gray-500">Tempat/Tanggal Lahir</dt><dd>{student.tempatLahir ?? '—'} · {student.tanggalLahir?.toLocaleDateString('id-ID') ?? '—'}</dd><dt className="text-gray-500">Agama</dt><dd>{student.agama ?? '—'}</dd><dt className="text-gray-500">No. HP</dt><dd>{student.noHp ?? '—'}</dd><dt className="text-gray-500">Alamat</dt><dd>{student.alamat ?? '—'}</dd><dt className="text-gray-500">Status</dt><dd>{student.status}</dd></dl></section>
      <section className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Riwayat Kelas</h2>{student.siswaRombel.length ? <ul className="divide-y divide-gray-100">{student.siswaRombel.map((record) => <li key={record.id} className="flex justify-between gap-3 py-3 first:pt-0 last:pb-0 text-sm"><span className="font-medium">{record.rombel.nama} · {record.rombel.kelas.nama}</span><span className="text-gray-500">{record.tahunAjaran.nama}</span></li>)}</ul> : <p className="text-sm text-gray-500">Belum ada data penempatan kelas.</p>}</section></div>
    <section className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Orang Tua / Wali</h2>{student.orangTua.length ? <ul className="divide-y divide-gray-100">{student.orangTua.map((relation) => <li key={relation.id} className="flex flex-wrap justify-between gap-2 py-3 first:pt-0 last:pb-0 text-sm"><span><strong>{relation.orangTua.nama}</strong> · {relation.hubungan ?? 'Hubungan belum diatur'}{relation.waliUtama && <span className="ml-2 rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-800">Wali utama</span>}</span><span className="text-gray-500">{relation.orangTua.noHp ?? '—'}</span></li>)}</ul> : <p className="text-sm text-gray-500">Belum ada orang tua/wali yang terhubung.</p>}</section>
    {['admin_sekolah', 'bendahara', 'kepala_sekolah'].includes(user.role) && <section className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Tagihan Terakhir</h2>{student.tagihan.length ? <ul className="divide-y divide-gray-100">{student.tagihan.map((bill) => <li key={bill.id} className="flex justify-between gap-3 py-3 first:pt-0 last:pb-0 text-sm"><span>{bill.jenisTagihan.nama}</span><span className="font-semibold">Rp {bill.nominal.toLocaleString('id-ID')} · {bill.status.replaceAll('_', ' ')}</span></li>)}</ul> : <p className="text-sm text-gray-500">Belum ada tagihan.</p>}</section>}
  </div>
}
