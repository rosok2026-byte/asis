import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { saveStudentPlacement } from '../../actions'

const errors: Record<string, string> = {
  invalid: 'Pilihan rombel tidak valid untuk tahun ajaran aktif.',
  'no-year': 'Belum ada tahun ajaran aktif. Aktifkan tahun ajaran terlebih dahulu.',
  inactive: 'Siswa berstatus nonaktif tidak dapat ditempatkan ke rombel.',
  full: 'Kapasitas rombel sudah penuh.',
}

export default async function StudentPlacementPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const actor = await requireRole(['admin_sekolah', 'tata_usaha'])
  const [{ id: rawId }, query] = await Promise.all([params, searchParams])
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()

  const [student, year] = await Promise.all([
    prisma.siswa.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah!, deletedAt: null }, select: { id: true, nama: true, nis: true, status: true } }),
    prisma.tahunAjaran.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, aktif: true }, select: { id: true, nama: true } }),
  ])
  if (!student) notFound()
  const placement = year ? await prisma.siswaRombel.findFirst({ where: { kodeSekolah: actor.kodeSekolah!, siswaId: id, tahunAjaranId: year.id }, select: { rombelId: true, nomorAbsen: true } }) : null
  const rombels = year ? await prisma.rombel.findMany({
    where: { kodeSekolah: actor.kodeSekolah!, tahunAjaranId: year.id },
    include: { kelas: true, _count: { select: { siswaRombel: true } } },
    orderBy: [{ kelas: { tingkat: 'asc' } }, { nama: 'asc' }],
  }) : []

  return <div className="max-w-2xl space-y-6"><header><p className="text-sm text-gray-500">Kesiswaan / Siswa / Penempatan Kelas</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Penempatan Kelas</h1><p className="mt-2 text-sm text-gray-600">{student.nama} · NIS {student.nis}</p></header>
    {query.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{errors[query.error] ?? 'Penempatan gagal disimpan.'}</p>}
    {!year ? <section className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-gray-700">Belum ada tahun ajaran aktif. Aktifkan tahun ajaran sebelum menempatkan siswa.</p></section> : <form action={saveStudentPlacement} className="space-y-5 rounded-xl bg-white p-6 shadow-sm">
      <input type="hidden" name="id" value={student.id}/>
      <p className="text-sm text-gray-600">Tahun ajaran aktif: <strong>{year.nama}</strong></p>
      <label htmlFor="rombelId" className="block text-sm font-medium text-gray-700">Rombongan belajar
        <select id="rombelId" name="rombelId" defaultValue={placement?.rombelId ?? ''} disabled={student.status !== 'aktif'} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm disabled:bg-gray-100">
          <option value="">Belum ditempatkan</option>
          {rombels.map((rombel) => {
            const countWithoutStudent = rombel._count.siswaRombel - (placement?.rombelId === rombel.id ? 1 : 0)
            return <option key={rombel.id} value={rombel.id} disabled={countWithoutStudent >= rombel.kapasitas && placement?.rombelId !== rombel.id}>{rombel.kelas.nama} · {rombel.nama} ({countWithoutStudent}/{rombel.kapasitas} siswa)</option>
          })}
        </select>
      </label>
      <label htmlFor="nomorAbsen" className="block text-sm font-medium text-gray-700">Nomor absen (opsional)
        <input id="nomorAbsen" name="nomorAbsen" maxLength={10} defaultValue={placement?.nomorAbsen ?? ''} disabled={student.status !== 'aktif'} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm disabled:bg-gray-100"/>
      </label>
      {student.status !== 'aktif' && <p className="text-sm text-amber-800">Status siswa saat ini: {student.status}. Ubah status menjadi aktif untuk mengelola penempatan.</p>}
      {!rombels.length && <p className="text-sm text-amber-800">Belum ada rombel pada tahun ajaran ini.</p>}
      <div className="flex gap-3"><button disabled={student.status !== 'aktif'} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Simpan Penempatan</button><Link href={`/kesiswaan/siswa/${student.id}`} className="rounded-lg bg-gray-100 px-4 py-2.5 text-sm text-gray-700">Kembali</Link></div>
    </form>}
  </div>
}
