import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/authorization'
import { updateAttendance } from '../../actions'

const statuses = [['hadir','Hadir'],['izin','Izin'],['sakit','Sakit'],['alpa','Alpa'],['terlambat','Terlambat']]
export default async function EditAttendancePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const actor = await requireRole(['admin_sekolah','tata_usaha','guru','wali_kelas'])
  const { id: rawId } = await params
  const { error } = await searchParams
  const id = Number(rawId)
  if (!Number.isInteger(id) || id < 1) notFound()
  const row = await prisma.presensiSiswa.findFirst({ where: { id, kodeSekolah: actor.kodeSekolah! }, include: { siswa: { select: { nama: true } }, penugasanGuru: { include: { guru: { select: { userId: true } }, rombel: { select: { nama: true } }, mataPelajaran: { select: { nama: true } } } } } })
  if (!row) notFound()
  if ((actor.role === 'guru' || actor.role === 'wali_kelas') && row.penugasanGuru.guru.userId !== Number(actor.id)) redirect('/dashboard')
  return <div className="max-w-xl space-y-6"><header><p className="text-sm text-gray-500">Presensi / Siswa / Edit</p><h1 className="mt-1 text-2xl font-bold text-[#1e3a5f]">Edit Presensi</h1></header>{error&&<p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">Data presensi tidak valid.</p>}<div className="rounded-xl bg-white p-5 text-sm shadow-sm"><p><span className="text-gray-500">Siswa:</span> {row.siswa.nama}</p><p className="mt-2"><span className="text-gray-500">Rombel:</span> {row.penugasanGuru.rombel.nama}</p><p className="mt-2"><span className="text-gray-500">Mata Pelajaran:</span> {row.penugasanGuru.mataPelajaran.nama}</p><p className="mt-2"><span className="text-gray-500">Tanggal:</span> {row.tanggal.toLocaleDateString('id-ID',{timeZone:'UTC'})}</p></div><form action={updateAttendance} className="space-y-5 rounded-xl bg-white p-6 shadow-sm"><input type="hidden" name="id" value={id}/><label className="block text-sm font-medium">Status<select required name="status" defaultValue={row.status} className="mt-1 w-full rounded-lg border px-3 py-2">{statuses.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label className="block text-sm font-medium">Keterangan<input maxLength={200} name="keterangan" defaultValue={row.keterangan??''} className="mt-1 w-full rounded-lg border px-3 py-2"/></label><div className="flex gap-3"><button className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white">Simpan</button><Link href="/presensi/siswa" className="rounded-lg border px-4 py-2.5 text-sm">Batal</Link></div></form></div>
}
