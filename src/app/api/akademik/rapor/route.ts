import { NextResponse } from 'next/server'
import { requireRole } from '@/lib/authorization'
import { getRaporContext } from '@/lib/rapor'
import { makeRaporPdf } from '@/lib/rapor-pdf'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah', 'guru', 'wali_kelas', 'siswa', 'orang_tua'] as const

export async function GET(request: Request) {
  const actor = await requireRole([...roles])
  const params = new URL(request.url).searchParams
  const studentId = Number(params.get('siswaId')) || undefined
  const semesterId = Number(params.get('semesterId')) || undefined
  const context = await getRaporContext(actor, semesterId, studentId)
  if (!context) return new NextResponse('Forbidden', { status: 403 })
  if (!context.student || !context.semester) return new NextResponse('Rapor tidak ditemukan', { status: 404 })

  const semesterLabel = `${context.semester.tahunAjaran.nama} · ${context.semester.nomor === '1' ? 'Ganjil' : 'Genap'}`
  const lines: string[][] = [
    ['RAPOR HASIL BELAJAR'],
    [`Nama Siswa: ${context.student.nama}`],
    [`NIS: ${context.student.nis}`],
    [`Kelas Aktif: ${context.student.siswaRombel[0] ? `${context.student.siswaRombel[0].rombel.kelas.nama} · ${context.student.siswaRombel[0].rombel.nama}` : 'Belum ditempatkan'}`],
    [`Semester: ${semesterLabel}`],
    [],
    ['MATA PELAJARAN', 'JUMLAH NILAI', 'RATA-RATA'],
  ]
  const subjectMap = new Map<number, { name: string; values: number[] }>()
  for (const grade of context.grades) {
    const id = grade.penugasanGuru.mataPelajaranId
    const subject = subjectMap.get(id) ?? { name: grade.penugasanGuru.mataPelajaran.nama, values: [] }
    subject.values.push(grade.nilai)
    subjectMap.set(id, subject)
  }
  for (const subject of subjectMap.values()) {
    const average = subject.values.reduce((sum, value) => sum + value, 0) / subject.values.length
    lines.push([subject.name, String(subject.values.length), average.toFixed(2)])
  }
  if (!subjectMap.size) lines.push(['Belum ada nilai pada semester ini.'])
  lines.push([], ['RINCIAN PENILAIAN'], ['MATA PELAJARAN', 'JENIS', 'NILAI'])
  for (const grade of context.grades) lines.push([grade.penugasanGuru.mataPelajaran.nama, grade.jenisNilai, String(grade.nilai)])

  const safeStudentNumber = context.student.nis.replace(/[^A-Za-z0-9_-]/g, '_')
  const safeYear = context.semester.tahunAjaran.nama.replace(/[^A-Za-z0-9_-]/g, '-')
  const filename = `rapor-${safeStudentNumber}-${safeYear}-${context.semester.nomor}.pdf`
  return new NextResponse(makeRaporPdf(lines), { headers: { 'Cache-Control': 'private, no-store', 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${filename}"`, 'X-Content-Type-Options': 'nosniff' } })
}
