import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { AssignmentForm } from '../../_components/AssignmentForm'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const
export default async function EditAssignmentPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireRole([...roles]); const { id: rawId } = await params; const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()
  const school = actor.kodeSekolah!
  const [assignment, gurus, rombels, subjects, semesters] = await Promise.all([
    prisma.penugasanGuru.findFirst({ where: { id, kodeSekolah: school } }),
    prisma.guru.findMany({ where: { kodeSekolah: school, aktif: true, deletedAt: null }, orderBy: { nama: 'asc' }, select: { id: true, nama: true } }),
    prisma.rombel.findMany({ where: { kodeSekolah: school }, include: { kelas: true }, orderBy: { nama: 'asc' } }),
    prisma.mataPelajaran.findMany({ where: { kodeSekolah: school, aktif: true }, orderBy: { nama: 'asc' }, select: { id: true, kode: true, nama: true } }),
    prisma.semester.findMany({ where: { kodeSekolah: school }, include: { tahunAjaran: true }, orderBy: { id: 'desc' } }),
  ])
  if (!assignment) notFound()
  return <section className="space-y-5"><div><Link href="/akademik/penugasan" className="text-sm text-blue-700">← Kembali</Link><h1 className="mt-2 text-2xl font-bold text-gray-900">Edit Penugasan</h1></div><AssignmentForm id={id} selected={assignment} gurus={gurus.map((x) => ({ id: x.id, label: x.nama }))} rombels={rombels.map((x) => ({ id: x.id, label: `${x.nama} (${x.kelas.nama})` }))} subjects={subjects.map((x) => ({ id: x.id, label: `${x.kode} — ${x.nama}` }))} semesters={semesters.map((x) => ({ id: x.id, label: `${x.tahunAjaran.nama} · ${x.nomor === '1' ? 'Ganjil' : 'Genap'}` }))} /></section>
}
