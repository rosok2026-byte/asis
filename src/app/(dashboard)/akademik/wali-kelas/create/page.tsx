import Link from 'next/link'
import {prisma} from '@/lib/prisma'
import {requireRole} from '@/lib/authorization'
import {HomeroomForm} from '../_components/HomeroomForm'
const roles=['admin_sekolah','tata_usaha','kepala_sekolah'] as const
export default async function CreateHomeroomPage(){const actor=await requireRole([...roles]);const school=actor.kodeSekolah!;const [gurus,rombels,years]=await Promise.all([prisma.guru.findMany({where:{kodeSekolah:school,aktif:true,deletedAt:null},orderBy:{nama:'asc'},select:{id:true,nama:true}}),prisma.rombel.findMany({where:{kodeSekolah:school},include:{kelas:true,tahunAjaran:true},orderBy:{nama:'asc'}}),prisma.tahunAjaran.findMany({where:{kodeSekolah:school},orderBy:{tanggalMulai:'desc'},select:{id:true,nama:true}})]);return <section className="space-y-5"><div><Link href="/akademik/wali-kelas" className="text-sm text-blue-700">← Kembali</Link><h1 className="mt-2 text-2xl font-bold text-gray-900">Tetapkan Wali Kelas</h1></div><HomeroomForm gurus={gurus.map(x=>({id:x.id,label:x.nama}))} rombels={rombels.map(x=>({id:x.id,label:`${x.nama} (${x.kelas.nama} · ${x.tahunAjaran.nama})`}))} years={years.map(x=>({id:x.id,label:x.nama}))}/></section>}
