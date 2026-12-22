import Link from 'next/link'
import {requireRole} from '@/lib/authorization'
import {BillTypeForm} from '../_components/BillTypeForm'
const roles=['admin_sekolah','bendahara','kepala_sekolah'] as const
export default async function CreateBillTypePage(){await requireRole([...roles]);return <section className="space-y-5"><div><Link href="/keuangan/jenis-tagihan" className="text-sm text-blue-700">← Kembali</Link><h1 className="mt-2 text-2xl font-bold">Tambah Jenis Tagihan</h1></div><BillTypeForm/></section>}
