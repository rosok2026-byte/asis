import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { ScheduleForm } from '../../_components/ScheduleForm'
const roles = ['admin_sekolah','tata_usaha','kepala_sekolah'] as const
export default async function EditSchedulePage({params}:{params:Promise<{id:string}>}) {
  const actor=await requireRole([...roles]); const {id:rawId}=await params; const id=Number(rawId); if(!Number.isInteger(id)||id<1)notFound(); const school=actor.kodeSekolah!
  const [schedule,semesters,rombels,assignments]=await Promise.all([
    prisma.jadwalPelajaran.findFirst({where:{id,kodeSekolah:school}}),
    prisma.semester.findMany({where:{kodeSekolah:school},include:{tahunAjaran:true},orderBy:{id:'desc'}}),
    prisma.rombel.findMany({where:{kodeSekolah:school},include:{kelas:true},orderBy:{nama:'asc'}}),
    prisma.penugasanGuru.findMany({where:{kodeSekolah:school},include:{guru:true,rombel:true,mataPelajaran:true,semester:{include:{tahunAjaran:true}}},orderBy:{semesterId:'desc'}}),
  ]); if(!schedule)notFound()
  return <section className="space-y-5"><div><Link href="/akademik/jadwal" className="text-sm text-blue-700">← Kembali</Link><h1 className="mt-2 text-2xl font-bold text-gray-900">Edit Jadwal</h1></div><ScheduleForm id={id} selected={schedule} semesters={semesters.map((x)=>({id:x.id,label:`${x.tahunAjaran.nama} · ${x.nomor==='1'?'Ganjil':'Genap'}`}))} rombels={rombels.map((x)=>({id:x.id,label:`${x.nama} (${x.kelas.nama})`}))} assignments={assignments.map((x)=>({id:x.id,label:`${x.guru.nama} · ${x.mataPelajaran.nama} · ${x.rombel.nama} · ${x.semester.tahunAjaran.nama}`}))}/></section>
}
