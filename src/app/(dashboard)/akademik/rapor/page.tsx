import Link from 'next/link'
import { requireRole } from '@/lib/authorization'
import { getRaporContext } from '@/lib/rapor'

type Params = Promise<{ semesterId?: string; siswaId?: string }>
const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah', 'guru', 'wali_kelas', 'siswa', 'orang_tua'] as const
const semesterLabel = (semester: { nomor: string; tahunAjaran: { nama: string } }) => `${semester.tahunAjaran.nama} · ${semester.nomor === '1' ? 'Ganjil' : 'Genap'}`
const average = (values: number[]) => values.length ? values.reduce((total, value) => total + value, 0) / values.length : 0

export default async function ReportCardPage({ searchParams }: { searchParams: Params }) {
  const actor = await requireRole([...roles])
  const params = await searchParams
  const semesterId = Number(params.semesterId) || undefined
  const siswaId = Number(params.siswaId) || undefined
  const context = await getRaporContext(actor, semesterId, siswaId)
  if (!context) return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-800">Akses rapor tidak tersedia untuk akun ini.</p>

  const subjectMap = new Map<number, { name: string; grades: number[] }>()
  for (const grade of context.grades) {
    const subjectId = grade.penugasanGuru.mataPelajaranId
    const subject = subjectMap.get(subjectId) ?? { name: grade.penugasanGuru.mataPelajaran.nama, grades: [] }
    subject.grades.push(grade.nilai)
    subjectMap.set(subjectId, subject)
  }
  const subjects = [...subjectMap.values()]
  const overallAverage = average(context.grades.map((grade) => grade.nilai))
  const pdfHref = context.student && context.semester
    ? `/api/akademik/rapor?${new URLSearchParams({ siswaId: String(context.student.id), semesterId: String(context.semester.id) })}`
    : undefined

  return <section className="space-y-5"><header className="flex flex-wrap items-end justify-between gap-3"><div><Link href="/akademik/penilaian" className="text-sm text-blue-700 print:hidden">← Penilaian</Link><h1 className="mt-2 text-2xl font-bold text-[#1e3a5f]">Rapor Hasil Belajar</h1><p className="mt-1 text-sm text-gray-500">Rekap nilai berdasarkan mata pelajaran dan semester.</p></div>{pdfHref && <a href={pdfHref} className="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white print:hidden">Unduh PDF</a>}</header>
    <form className="flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow-sm print:hidden"><label className="min-w-48 flex-1 text-sm font-medium text-gray-700">Siswa<select name="siswaId" defaultValue={context.student?.id ?? ''} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5"><option value="">Pilih siswa</option>{context.students.map((student) => <option key={student.id} value={student.id}>{student.nama} · NIS {student.nis}</option>)}</select></label><label className="min-w-48 flex-1 text-sm font-medium text-gray-700">Semester<select name="semesterId" defaultValue={context.semester?.id ?? ''} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2.5"><option value="">Pilih semester</option>{context.semesters.map((semester) => <option key={semester.id} value={semester.id}>{semesterLabel(semester)}</option>)}</select></label><button className="rounded-lg bg-[#1e3a5f] px-4 py-2.5 text-sm font-semibold text-white">Tampilkan Rapor</button></form>
    {!context.student || !context.semester ? <div className="rounded-xl bg-white p-8 text-center text-sm text-gray-500">Pilih siswa dan semester untuk melihat rapor.</div> : <article className="space-y-5 rounded-xl bg-white p-6 shadow-sm print:rounded-none print:shadow-none"><header className="border-b border-gray-200 pb-4 text-center"><h2 className="text-xl font-bold text-gray-900">Rapor Hasil Belajar</h2><p className="mt-1 text-sm text-gray-600">{semesterLabel(context.semester)}</p></header><dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2"><dt className="text-gray-500">Nama Siswa</dt><dd className="font-semibold">{context.student.nama}</dd><dt className="text-gray-500">NIS</dt><dd>{context.student.nis}</dd><dt className="text-gray-500">Kelas Aktif</dt><dd>{context.student.siswaRombel[0] ? `${context.student.siswaRombel[0].rombel.kelas.nama} · ${context.student.siswaRombel[0].rombel.nama}` : 'Belum ditempatkan'}</dd><dt className="text-gray-500">Rata-rata Nilai</dt><dd className="font-semibold">{context.grades.length ? overallAverage.toFixed(2) : '—'}</dd></dl>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-4 py-3">Mata Pelajaran</th><th className="px-4 py-3">Jumlah Nilai</th><th className="px-4 py-3">Rata-rata</th></tr></thead><tbody className="divide-y divide-gray-100">{subjects.map((subject) => <tr key={subject.name}><td className="px-4 py-3 font-medium">{subject.name}</td><td className="px-4 py-3">{subject.grades.length}</td><td className="px-4 py-3 font-semibold">{average(subject.grades).toFixed(2)}</td></tr>)}{!subjects.length && <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-500">Belum ada nilai pada semester ini.</td></tr>}</tbody></table></div>
      {context.grades.length > 0 && <section><h3 className="mb-2 font-semibold text-gray-800">Rincian Penilaian</h3><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-4 py-3">Mata Pelajaran</th><th className="px-4 py-3">Jenis Penilaian</th><th className="px-4 py-3">Nilai</th></tr></thead><tbody className="divide-y divide-gray-100">{context.grades.map((grade) => <tr key={grade.id}><td className="px-4 py-3">{grade.penugasanGuru.mataPelajaran.nama}</td><td className="px-4 py-3">{grade.jenisNilai}</td><td className="px-4 py-3 font-medium">{grade.nilai}</td></tr>)}</tbody></table></div></section>}</article>}
  </section>
}
