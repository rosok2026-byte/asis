import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import SemesterForm from '../../_components/SemesterForm'
import { saveSemester } from '../../actions'

export default async function EditSemesterPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const user = await requireRole(['admin_sekolah', 'tata_usaha', 'kepala_sekolah'])
  const [{ id: rawId }, { error }, years] = await Promise.all([
    params,
    searchParams,
    prisma.tahunAjaran.findMany({ where: { kodeSekolah: user.kodeSekolah! }, select: { id: true, nama: true }, orderBy: { tanggalMulai: 'desc' } }),
  ])
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()
  const semester = await prisma.semester.findFirst({ where: { id, kodeSekolah: user.kodeSekolah! } })
  if (!semester) notFound()
  return <div className="space-y-6"><header><p className="text-sm text-gray-500">Data Master / Semester / Edit</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Edit Semester</h1></header><SemesterForm action={saveSemester} years={years} semester={semester} error={error} /></div>
}
