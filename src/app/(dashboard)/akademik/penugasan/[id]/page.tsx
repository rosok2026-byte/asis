import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'

const roles = ['admin_sekolah', 'tata_usaha', 'kepala_sekolah'] as const
export default async function AssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requireRole([...roles]); const { id: rawId } = await params; const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()
  const data = await prisma.penugasanGuru.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! }, include: { guru: true, rombel: { include: { kelas: true } }, mataPelajaran: true, semester: { include: { tahunAjaran: true } }, jadwal: { orderBy: [{ hari: 'asc' }, { jamMulai: 'asc' }] } } })
  if (!data) notFound()
  const day = ['','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']
  return <section className="space-y-5"><div><Link href="/akademik/penugasan" className="text-sm text-blue-700">← Kembali</Link><h1 className="mt-2 text-2xl font-bold text-gray-900">Detail Penugasan</h1></div><div className="grid gap-4 rounded-xl bg-white p-6 shadow-sm sm:grid-cols-2">{[['Guru',data.guru.nama],['Mata Pelajaran',data.mataPelajaran.nama],['Rombel',`${data.rombel.nama} (${data.rombel.kelas.nama})`],['Semester',`${data.semester.tahunAjaran.nama} · ${data.semester.nomor === '1' ? 'Ganjil' : 'Genap'}`]].map(([label,value])=><div key={label}><p className="text-sm text-gray-500">{label}</p><p className="mt-1 font-medium text-gray-900">{value}</p></div>)}</div><div className="flex gap-3"><Link className="rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm text-white" href={`/akademik/penugasan/${id}/edit`}>Edit</Link><Link className="rounded-lg bg-gray-100 px-4 py-2 text-sm" href="/akademik/penugasan">Daftar</Link></div><div className="overflow-x-auto rounded-xl bg-white shadow-sm"><h2 className="px-4 pt-4 font-semibold">Jadwal terkait</h2><table className="mt-3 w-full text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr>{['Hari','Jam','Ruangan'].map((x)=><th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{data.jadwal.map((x)=><tr key={x.id}><td className="px-4 py-3">{day[x.hari]}</td><td className="px-4 py-3">{x.jamMulai}–{x.jamSelesai}</td><td className="px-4 py-3">{x.ruangan ?? '—'}</td></tr>)}{data.jadwal.length===0&&<tr><td colSpan={3} className="px-4 py-6 text-center text-gray-500">Belum ada jadwal terkait.</td></tr>}</tbody></table></div></section>
}
