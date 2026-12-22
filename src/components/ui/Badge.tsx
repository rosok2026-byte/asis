type Color = 'green' | 'red' | 'blue' | 'yellow' | 'purple' | 'gray'

const colors: Record<Color, string> = {
  green:  'bg-green-100 text-green-700',
  red:    'bg-red-100 text-red-700',
  blue:   'bg-blue-100 text-blue-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  purple: 'bg-purple-100 text-purple-700',
  gray:   'bg-gray-100 text-gray-600',
}

export default function Badge({ label, color = 'blue' }: { label: string; color?: Color }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${colors[color]}`}>
      {label}
    </span>
  )
}
