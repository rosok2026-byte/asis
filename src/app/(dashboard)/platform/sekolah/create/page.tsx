import { requireRole } from '@/lib/authorization'
import SchoolForm from '../_components/SchoolForm'
import { createSchool } from '../actions'

export default async function CreateSchoolPage({ searchParams }: {
  searchParams: Promise<{ error?: string }>
}) {
  await requireRole(['platform_admin'])
  const { error } = await searchParams
  return <div className="space-y-6"><header><p className="text-sm text-gray-500">Platform / Sekolah / Tambah</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Tambah Sekolah</h1></header><SchoolForm action={createSchool} creating error={error} /></div>
}
