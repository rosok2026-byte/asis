import { notFound } from 'next/navigation'
import { requireRole } from '@/lib/authorization'
import { prisma } from '@/lib/prisma'
import { updateSchool } from '../../actions'
import SchoolForm from '../../_components/SchoolForm'

export default async function EditSchoolPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  await requireRole(['platform_admin'])
  const [{ id: rawId }, { error }] = await Promise.all([params, searchParams])
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()
  const school = await prisma.sekolah.findUnique({ where: { id } })
  if (!school) notFound()
  return <div className="space-y-6"><header><p className="text-sm text-gray-500">Platform / Sekolah / Edit</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Edit {school.nama}</h1></header><SchoolForm action={updateSchool} school={school} creating={false} error={error} /></div>
}
