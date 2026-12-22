import 'server-only'
import { prisma } from '@/lib/prisma'
import type { SessionUser } from '@/types'

const managers = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const

export async function getRaporContext(actor: SessionUser, requestedSemesterId?: number, requestedStudentId?: number) {
  const school = actor.kodeSekolah
  if (!school) return null

  let studentIds: number[] | undefined
  let assignedRombelIds: number[] | undefined
  let teacherId: number | undefined
  let forceSingleStudent = false

  if (actor.role === 'siswa') {
    const student = await prisma.siswa.findFirst({ where: { kodeSekolah: school, userId: Number(actor.id), deletedAt: null }, select: { id: true } })
    studentIds = student ? [student.id] : []
    forceSingleStudent = true
  } else if (actor.role === 'orang_tua') {
    const parent = await prisma.orangTua.findFirst({ where: { kodeSekolah: school, userId: Number(actor.id) }, select: { id: true } })
    const relations = parent ? await prisma.relasiOrangTuaSiswa.findMany({ where: { kodeSekolah: school, orangTuaId: parent.id, siswa: { deletedAt: null } }, select: { siswaId: true } }) : []
    studentIds = relations.map((relation) => relation.siswaId)
    forceSingleStudent = true
  } else if (actor.role === 'guru') {
    const teacher = await prisma.guru.findFirst({ where: { kodeSekolah: school, userId: Number(actor.id), deletedAt: null }, select: { id: true } })
    teacherId = teacher?.id
    const records = teacher ? await prisma.penilaian.findMany({ where: { kodeSekolah: school, penugasanGuru: { guruId: teacher.id } }, distinct: ['siswaId'], select: { siswaId: true } }) : []
    studentIds = records.map((record) => record.siswaId)
  } else if (actor.role === 'wali_kelas') {
    const teacher = await prisma.guru.findFirst({ where: { kodeSekolah: school, userId: Number(actor.id), deletedAt: null }, select: { id: true } })
    const homerooms = teacher ? await prisma.waliKelas.findMany({ where: { kodeSekolah: school, guruId: teacher.id }, select: { rombelId: true } }) : []
    assignedRombelIds = homerooms.map((homeroom) => homeroom.rombelId)
    const records = assignedRombelIds.length ? await prisma.siswaRombel.findMany({ where: { kodeSekolah: school, rombelId: { in: assignedRombelIds } }, distinct: ['siswaId'], select: { siswaId: true } }) : []
    studentIds = records.map((record) => record.siswaId)
  } else if (!managers.includes(actor.role as (typeof managers)[number])) {
    return null
  }

  const studentFilter = studentIds ? { id: { in: studentIds.length ? studentIds : [-1] } } : {}
  const [students, semesters] = await Promise.all([
    prisma.siswa.findMany({ where: { kodeSekolah: school, deletedAt: null, ...studentFilter }, select: { id: true, nis: true, nama: true, siswaRombel: { where: { tahunAjaran: { aktif: true } }, include: { rombel: { include: { kelas: true } } }, take: 1 } }, orderBy: { nama: 'asc' } }),
    prisma.semester.findMany({ where: { kodeSekolah: school }, include: { tahunAjaran: true }, orderBy: [{ tahunAjaran: { tanggalMulai: 'desc' } }, { nomor: 'asc' }] }),
  ])

  const activeSemester = semesters.find((semester) => semester.aktif)
  const semester = semesters.find((item) => item.id === requestedSemesterId) ?? activeSemester ?? semesters[0]
  const requestedIsAllowed = requestedStudentId !== undefined && students.some((student) => student.id === requestedStudentId)
  const selectedStudentId = requestedIsAllowed ? requestedStudentId : forceSingleStudent ? students[0]?.id : undefined
  const student = students.find((item) => item.id === selectedStudentId)
  const gradeWhere = student && semester ? {
    kodeSekolah: school,
    siswaId: student.id,
    semesterId: semester.id,
    ...(teacherId ? { penugasanGuru: { guruId: teacherId } } : {}),
    ...(assignedRombelIds ? { penugasanGuru: { rombelId: { in: assignedRombelIds.length ? assignedRombelIds : [-1] } } } : {}),
  } : { id: -1 }
  const grades = student && semester ? await prisma.penilaian.findMany({ where: gradeWhere, include: { penugasanGuru: { include: { mataPelajaran: true, rombel: { include: { kelas: true } } } } }, orderBy: [{ penugasanGuru: { mataPelajaran: { nama: 'asc' } } }, { jenisNilai: 'asc' }] }) : []

  return { school, students, semesters, semester: semester ?? null, student: student ?? null, grades }
}
