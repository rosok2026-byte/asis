'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles=['admin_sekolah','tata_usaha','kepala_sekolah'] as const
const route='/akademik/wali-kelas'
const value=(data:FormData,key:string)=>String(data.get(key)??'').trim()
export async function saveWaliKelas(data:FormData){
 const actor=await requireRole([...roles]);const school=actor.kodeSekolah!;const id=Number(value(data,'id'))||undefined;const guruId=Number(value(data,'guruId'));const rombelId=Number(value(data,'rombelId'));const tahunAjaranId=Number(value(data,'tahunAjaranId'))
 if(![guruId,rombelId,tahunAjaranId].every(n=>Number.isInteger(n)&&n>0))redirect(`${route}${id?`/${id}/edit`:'/create'}?error=invalid`)
 const [guru,rombel,year,current]=await Promise.all([
  prisma.guru.findFirst({where:{id:guruId,kodeSekolah:school,aktif:true,deletedAt:null},select:{id:true,userId:true}}),
  prisma.rombel.findFirst({where:{id:rombelId,kodeSekolah:school,tahunAjaranId},select:{id:true}}),
  prisma.tahunAjaran.findFirst({where:{id:tahunAjaranId,kodeSekolah:school},select:{id:true}}),
  id?prisma.waliKelas.findFirst({where:{id,kodeSekolah:school},select:{id:true}}):Promise.resolve(true),
 ]);if(!guru||!rombel||!year||!current)redirect(`${route}?error=invalid`)
 const duplicate=await prisma.waliKelas.findFirst({where:{kodeSekolah:school,rombelId,...(id?{id:{not:id}}:{})},select:{id:true}});if(duplicate)redirect(`${route}${id?`/${id}/edit`:'/create'}?error=duplicate`)
 const saved=id?await prisma.waliKelas.update({where:{id},data:{guruId,rombelId,tahunAjaranId}}):await prisma.waliKelas.create({data:{kodeSekolah:school,guruId,rombelId,tahunAjaranId}})
 await prisma.aktivitasLog.create({data:{kodeSekolah:school,userId:Number(actor.id),aksi:id?'update':'create',modul:'wali_kelas',subjekTipe:'WaliKelas',subjekId:saved.id,deskripsi:`${id?'Perbarui':'Tetapkan'} wali kelas guru #${guruId} ke rombel #${rombelId}`}})
 revalidatePath(route);redirect(`${route}?success=${id?'updated':'created'}`)
}
export async function deleteWaliKelas(data:FormData){
 const actor=await requireRole([...roles]);const id=Number(value(data,'id'));if(!Number.isInteger(id)||id<1)redirect(`${route}?error=invalid`)
 const item=await prisma.waliKelas.findFirst({where:{id,kodeSekolah:actor.kodeSekolah!},select:{id:true,guru:{select:{nama:true}},rombel:{select:{nama:true}}}});if(!item)redirect(`${route}?error=not-found`)
 await prisma.$transaction([prisma.waliKelas.delete({where:{id}}),prisma.aktivitasLog.create({data:{kodeSekolah:actor.kodeSekolah,userId:Number(actor.id),aksi:'delete',modul:'wali_kelas',subjekTipe:'WaliKelas',subjekId:id,deskripsi:`Hapus wali kelas ${item.guru.nama} dari ${item.rombel.nama}`}})])
 revalidatePath(route);redirect(`${route}?success=deleted`)
}
