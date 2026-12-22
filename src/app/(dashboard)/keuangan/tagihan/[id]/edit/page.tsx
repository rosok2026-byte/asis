import Link from 'next/link'
import {notFound} from 'next/navigation'
import {prisma} from '@/lib/prisma'
import {requireRole} from '@/lib/authorization'
import {BillForm} from '../../_components/BillForm'
const roles=['admin_sekolah','bendahara','kepala_sekolah'] as const
export default async function EditBillPage({params}:{params:Promise<{id:string}>}){const actor=await requireRole([...roles]);const {id:raw}=await params;const id=Number(raw);if(!Number.isInteger(id)||id<1)notFound();const school=actor.kodeSekolah!;const [bill,types]=await Promise.all([prisma.tagihan.findFirst({where:{id,kodeSekolah:school},include:{siswa:true}}),prisma.jenisTagihan.findMany({where:{kodeSekolah:school,aktif:true},orderBy:{nama:'asc'},select:{id:true,nama:true}})]);if(!bill)notFound();return <section className="space-y-5"><div><Link href={`/keuangan/tagihan/${id}`} className="text-sm text-blue-700">← Detail Tagihan</Link><h1 className="mt-2 text-2xl font-bold">Edit Tagihan</h1></div><BillForm id={id} value={bill} students={[{id:bill.siswa.id,label:`${bill.siswa.nama} — NIS ${bill.siswa.nis}`}]} types={types.map(x=>({id:x.id,label:x.nama}))} years={[]} semesters={[]}/></section>}
