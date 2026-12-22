import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import ParentForm from '../../_components/ParentForm'
import { updateParent } from '../../actions'

export default async function EditParentPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const user = await requireRole(['admin_sekolah', 'tata_usaha'])
  const [{ id: rawId }, { error }] = await Promise.all([params, searchParams])
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()
  const [parent, students] = await Promise.all([
    prisma.orangTua.findFirst({ where: { id, kodeSekolah: user.kodeSekolah! }, include: { siswa: { select: { siswaId: true } } } }),
    prisma.siswa.findMany({ where: { kodeSekolah: user.kodeSekolah!, status: 'aktif', deletedAt: null }, select: { id: true, nama: true, nis: true }, orderBy: { nama: 'asc' } }),
  ])
  if (!parent) notFound()
  return <div className="space-y-6"><header><p className="text-sm text-gray-500">Kesiswaan / Orang Tua / Edit</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Edit: {parent.nama}</h1></header><ParentForm action={updateParent} students={students} parent={parent} selectedIds={parent.siswa.map((relation) => relation.siswaId)} error={error} /></div>
}
