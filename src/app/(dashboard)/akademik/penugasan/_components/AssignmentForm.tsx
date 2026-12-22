import Link from 'next/link'
import { savePenugasan } from '../actions'

type Option = { id: number; label: string }
type Props = { id?: number; gurus: Option[]; rombels: Option[]; subjects: Option[]; semesters: Option[]; selected?: { guruId: number; rombelId: number; mataPelajaranId: number; semesterId: number } }

export function AssignmentForm({ id, gurus, rombels, subjects, semesters, selected }: Props) {
  const select = 'mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm'
  const fields: [string, string, Option[], number | undefined][] = [
    ['guruId', 'Guru', gurus, selected?.guruId], ['rombelId', 'Rombel', rombels, selected?.rombelId],
    ['mataPelajaranId', 'Mata Pelajaran', subjects, selected?.mataPelajaranId], ['semesterId', 'Semester', semesters, selected?.semesterId],
  ]
  return <form action={savePenugasan} className="max-w-2xl space-y-5 rounded-xl bg-white p-6 shadow-sm">
    {id && <input type="hidden" name="id" value={id} />}
    {fields.map(([name, label, options, value]) => <label key={name} className="block text-sm font-medium text-gray-700">{label}<select required name={name} defaultValue={value ?? ''} className={select}><option value="" disabled>Pilih {label.toLowerCase()}</option>{options.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}</select></label>)}
    <div className="flex gap-3"><button className="rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white">Simpan Penugasan</button><Link href="/akademik/penugasan" className="rounded-lg bg-gray-100 px-4 py-2 text-sm">Batal</Link></div>
  </form>
}
