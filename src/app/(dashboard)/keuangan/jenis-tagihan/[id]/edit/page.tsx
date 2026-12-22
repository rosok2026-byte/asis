import Link from 'next/link'
import {notFound} from 'next/navigation'
import {prisma} from '@/lib/prisma'
import {requireRole} from '@/lib/authorization'
import {BillTypeForm} from '../../_components/BillTypeForm'
const roles=['admin_sekolah','bendahara','kepala_sekolah'] as const
export default async function EditBillTypePage({params}:{params:Promise<{id:string}>}){const actor=await requireRole([...roles]);const {id:raw}=await params;const id=Number(raw);if(!Number.isInteger(id)||id<1)notFound();const item=await prisma.jenisTagihan.findFirst({where:{id,kodeSekolah:actor.kodeSekolah!}});if(!item)notFound();return <section className="space-y-5"><div><Link href="/keuangan/jenis-tagihan" className="text-sm text-blue-700">← Kembali</Link><h1 className="mt-2 text-2xl font-bold">Edit: {item.nama}</h1></div><BillTypeForm id={id} value={item}/></section>}
