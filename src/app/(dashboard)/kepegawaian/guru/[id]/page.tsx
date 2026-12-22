import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

export default async function TeacherDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ success?: string }> }) {
  const user = await requireRole(['admin_sekolah', 'tata_usaha', 'kepala_sekolah'])
  const [{ id: rawId }, messages] = await Promise.all([params, searchParams])
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()
  const teacher = await prisma.guru.findFirst({
    where: { id, kodeSekolah: user.kodeSekolah!, deletedAt: null },
    include: {
      user: { select: { username: true } },
      penugasan: { include: { rombel: true, mataPelajaran: true, semester: true }, orderBy: { createdAt: 'desc' } },
      waliKelas: { include: { rombel: true, tahunAjaran: true }, orderBy: { createdAt: 'desc' } },
    },
  })
  if (!teacher) notFound()
  return <div className="space-y-6"><header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-gray-500">Kepegawaian / Guru / Detail</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">{teacher.nama}</h1></div><div className="flex gap-2"><Link href={`/kepegawaian/guru/${id}/edit`} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Edit</Link><Link href="/kepegawaian/guru" className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-700">Kembali</Link></div></header>
    {messages.success === 'updated' && <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">Data guru berhasil diperbarui.</p>}
    <div className="grid gap-6 lg:grid-cols-2"><section className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Data Pribadi</h2><dl className="grid grid-cols-[150px_1fr] gap-y-3 text-sm"><dt className="text-gray-500">NIP</dt><dd>{teacher.nip ?? '—'}</dd><dt className="text-gray-500">NUPTK</dt><dd>{teacher.nuptk ?? '—'}</dd><dt className="text-gray-500">Jenis Kelamin</dt><dd>{teacher.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</dd><dt className="text-gray-500">Tempat/Tanggal Lahir</dt><dd>{teacher.tempatLahir ?? '—'} · {teacher.tanggalLahir?.toLocaleDateString('id-ID') ?? '—'}</dd><dt className="text-gray-500">Agama</dt><dd>{teacher.agama ?? '—'}</dd><dt className="text-gray-500">Nomor HP</dt><dd>{teacher.noHp ?? '—'}</dd><dt className="text-gray-500">Email</dt><dd>{teacher.email ?? '—'}</dd><dt className="text-gray-500">Pendidikan</dt><dd>{teacher.pendidikanTerakhir ?? '—'}</dd><dt className="text-gray-500">Kepegawaian</dt><dd>{teacher.statusKepegawaian ?? '—'}</dd><dt className="text-gray-500">Akun</dt><dd>{teacher.user?.username ?? 'Belum ada akun'}</dd></dl></section>
      <div className="space-y-6"><section className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Wali Kelas</h2>{teacher.waliKelas.length ? <ul className="divide-y divide-gray-100">{teacher.waliKelas.map((item) => <li key={item.id} className="py-3 first:pt-0 last:pb-0 text-sm"><strong>{item.rombel.nama}</strong><span className="text-gray-500"> · {item.tahunAjaran.nama}</span></li>)}</ul> : <p className="text-sm text-gray-500">Belum menjadi wali kelas.</p>}</section>
        <section className="rounded-xl bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold text-[#1e3a5f]">Penugasan Mengajar</h2>{teacher.penugasan.length ? <ul className="divide-y divide-gray-100">{teacher.penugasan.map((item) => <li key={item.id} className="py-3 first:pt-0 last:pb-0 text-sm"><strong>{item.mataPelajaran.nama}</strong><span className="text-gray-500"> · {item.rombel.nama} · {item.semester.nomor === '1' ? 'Ganjil' : 'Genap'}</span></li>)}</ul> : <p className="text-sm text-gray-500">Belum ada penugasan.</p>}</section></div>
    </div>
  </div>
}
