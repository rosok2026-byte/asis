import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles=['guru','wali_kelas','siswa','orang_tua'] as const
const days=['','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']
export default async function MySchedulePage(){
 const user=await requireRole([...roles]);const school=user.kodeSekolah!;let rombelIds:number[]=[];let teacherId:number|undefined
 if(user.role==='guru'||user.role==='wali_kelas'){const teacher=await prisma.guru.findFirst({where:{userId:Number(user.id),kodeSekolah:school,deletedAt:null},select:{id:true}});teacherId=teacher?.id}
 if(user.role==='siswa'){const student=await prisma.siswa.findFirst({where:{userId:Number(user.id),kodeSekolah:school,deletedAt:null},select:{id:true}});if(student){const links=await prisma.siswaRombel.findMany({where:{siswaId:student.id,kodeSekolah:school},select:{rombelId:true}});rombelIds=links.map(x=>x.rombelId)}}
 if(user.role==='orang_tua'){const parent=await prisma.orangTua.findFirst({where:{userId:Number(user.id),kodeSekolah:school},select:{id:true, siswa:{select:{id:true}}}});const child=parent?.siswa[0];if(child){const links=await prisma.siswaRombel.findMany({where:{siswaId:child.id,kodeSekolah:school},select:{rombelId:true}});rombelIds=links.map(x=>x.rombelId)}}
 const where={kodeSekolah:school,...(teacherId?{penugasanGuru:{guruId:teacherId}}:{}),...((user.role==='guru'||user.role==='wali_kelas')&&!teacherId?{id:-1}:{}),...(rombelIds.length?{rombelId:{in:rombelIds}}:{...(user.role==='siswa'||user.role==='orang_tua'?{id:-1}:{})})}
 const rows=await prisma.jadwalPelajaran.findMany({where,include:{rombel:{include:{kelas:true}},penugasanGuru:{include:{guru:true,mataPelajaran:true}}},orderBy:[{hari:'asc'},{jamMulai:'asc'}]})
 const grouped=days.slice(1).map((name,i)=>({name,rows:rows.filter(x=>x.hari===i+1)}))
 return <section className="space-y-5"><div><h1 className="text-2xl font-bold text-gray-900">Jadwal Saya</h1><p className="mt-1 text-sm text-gray-500">Jadwal pelajaran sesuai akun Anda.</p></div>{grouped.map(day=><section key={day.name} className="overflow-hidden rounded-xl bg-white shadow-sm"><h2 className="border-b px-4 py-3 font-semibold">{day.name}</h2>{day.rows.length?<div className="divide-y">{day.rows.map(x=><div key={x.id} className="grid gap-1 px-4 py-3 sm:grid-cols-[130px_1fr_1fr_1fr]"><p className="font-medium text-gray-900">{x.jamMulai}–{x.jamSelesai}</p><p>{x.penugasanGuru.mataPelajaran.nama}</p><p>{x.rombel.nama} ({x.rombel.kelas.nama})</p><p className="text-gray-500">{x.penugasanGuru.guru.nama}{x.ruangan?` · ${x.ruangan}`:''}</p></div>)}</div>:<p className="px-4 py-4 text-sm text-gray-500">Tidak ada jadwal.</p>}</section>)}</section>
}
