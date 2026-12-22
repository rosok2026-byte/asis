import {notFound} from 'next/navigation'
import {prisma} from '@/lib/prisma'
import {requireRole} from '@/lib/authorization'
import {InstitutionForm} from './_components/InstitutionForm'
type Params=Promise<{success?:string;error?:string}>
export default async function InstitutionPage({searchParams}:{searchParams:Params}){const actor=await requireRole(['admin_sekolah','kepala_sekolah']);if(!actor.kodeSekolah)notFound();const [school,p]=await Promise.all([prisma.sekolah.findUnique({where:{kodeSekolah:actor.kodeSekolah}}),searchParams]);if(!school)notFound();return <InstitutionForm school={school} editable={actor.role==='admin_sekolah'} success={p.success} error={p.error}/>}
