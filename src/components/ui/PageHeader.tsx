import Link from 'next/link'

interface Action {
  href?: string
  label: string
  variant?: 'primary' | 'secondary' | 'danger'
  onClick?: string
}

interface Props {
  title: string
  actions?: Action[]
}

const variants = {
  primary:   'bg-[#1e3a5f] text-white hover:bg-blue-700',
  secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
  danger:    'bg-red-600 text-white hover:bg-red-700',
}

export default function PageHeader({ title, actions = [] }: Props) {
  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-2xl font-bold text-[#1e3a5f]">{title}</h1>
      {actions.length > 0 && (
        <div className="flex gap-2">
          {actions.map((a) =>
            a.href ? (
              <Link
                key={a.label}
                href={a.href}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${variants[a.variant ?? 'primary']}`}
              >
                {a.label}
              </Link>
            ) : (
              <button
                key={a.label}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${variants[a.variant ?? 'primary']}`}
              >
                {a.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  )
}
