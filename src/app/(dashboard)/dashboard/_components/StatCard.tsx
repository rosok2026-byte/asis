interface StatCardProps {
  label: string
  value: string | number
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple'
  sub?: string
}

const colors = {
  blue:   'border-blue-500',
  green:  'border-green-500',
  red:    'border-red-500',
  yellow: 'border-yellow-500',
  purple: 'border-purple-500',
}

export default function StatCard({ label, value, color = 'blue', sub }: StatCardProps) {
  return (
    <div className={`bg-white rounded-xl p-5 shadow-sm border-l-4 ${colors[color]}`}>
      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-3xl font-bold text-[#1e3a5f]">{typeof value === 'number' ? value.toLocaleString('id-ID') : value}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  )
}
