'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const route='/akademik/penilaian';const staff=['admin_sekolah','tata_usaha','kepala_sekolah'] as const;const value=(d:FormData,k:string)=>String(d.get(k)??'').trim()
export async function savePenilaian(data:FormData){
 const actor=await requireRole([...staff,'guru','wali_kelas']);const school=actor.kodeSekolah!;const id=Number(value(data,'id'))||undefined;const studentId=Number(value(data,'siswaId'));const assignmentId=Number(value(data,'penugasanGuruId'));const semesterId=Number(value(data,'semesterId'));const jenis=value(data,'jenisNilai');const nilai=Number(value(data,'nilai'));const catatan=value(data,'catatan')
 const goBack=(): never=>redirect(`${route}${id?`/${id}/edit`:'/create'}?error=invalid`)
 if(!jenis||jenis.length>50||!Number.isFinite(nilai)||nilai<0||nilai>100||catatan.length>500)goBack()
 if(id){const current=await prisma.penilaian.findFirst({where:{id,kodeSekolah:school},include:{penugasanGuru:{select:{guru:{select:{userId:true}}}}}});if(!current)redirect(`${route}?error=not-found`);if((actor.role==='guru'||actor.role==='wali_kelas')&&current.penugasanGuru.guru.userId!==Number(actor.id))redirect('/dashboard');await prisma.penilaian.update({where:{id},data:{jenisNilai:jenis,nilai,catatan:catatan||null}});await prisma.aktivitasLog.create({data:{kodeSekolah:school,userId:Number(actor.id),aksi:'update',modul:'penilaian',subjekTipe:'Penilaian',subjekId:id,deskripsi:`Perbarui nilai ${jenis} siswa #${current.siswaId}`}});revalidatePath(route);redirect(`${route}?success=updated`)}
 if(![studentId,assignmentId,semesterId].every(n=>Number.isInteger(n)&&n>0))goBack()
 const [assignment,student]=await Promise.all([prisma.penugasanGuru.findFirst({where:{id:assignmentId,kodeSekolah:school,semesterId},include:{rombel:{select:{tahunAjaranId:true}},guru:{select:{userId:true}}}}),prisma.siswa.findFirst({where:{id:studentId,kodeSekolah:school,deletedAt:null},select:{id:true}})])
 if(!assignment||!student)return goBack()
 if((actor.role==='guru'||actor.role==='wali_kelas')&&assignment.guru.userId!==Number(actor.id))redirect('/dashboard')
 const enrollment=await prisma.siswaRombel.findFirst({where:{kodeSekolah:school,siswaId:studentId,rombelId:assignment.rombelId,tahunAjaranId:assignment.rombel.tahunAjaranId},select:{id:true}});if(!enrollment)goBack()
 await prisma.penilaian.create({data:{kodeSekolah:school,siswaId:studentId,penugasanGuruId:assignmentId,semesterId,jenisNilai:jenis,nilai,catatan:catatan||null}})
 await prisma.aktivitasLog.create({data:{kodeSekolah:school,userId:Number(actor.id),aksi:'create',modul:'penilaian',subjekTipe:'Penilaian',deskripsi:`Input nilai ${jenis} siswa #${studentId}`}});revalidatePath(route);redirect(`${route}?success=created`)
}
export async function deletePenilaian(data:FormData){const actor=await requireRole([...staff,'guru','wali_kelas']);const id=Number(value(data,'id'));if(!Number.isInteger(id)||id<1)redirect(`${route}?error=invalid`);const row=await prisma.penilaian.findFirst({where:{id,kodeSekolah:actor.kodeSekolah!},include:{penugasanGuru:{include:{guru:true}}}});if(!row)redirect(`${route}?error=not-found`);if((actor.role==='guru'||actor.role==='wali_kelas')&&row.penugasanGuru.guru.userId!==Number(actor.id))redirect('/dashboard');await prisma.$transaction([prisma.penilaian.delete({where:{id}}),prisma.aktivitasLog.create({data:{kodeSekolah:actor.kodeSekolah,userId:Number(actor.id),aksi:'delete',modul:'penilaian',subjekTipe:'Penilaian',subjekId:id,deskripsi:`Hapus nilai #${id}`}})]);revalidatePath(route);redirect(`${route}?success=deleted`)}
