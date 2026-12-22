export default function FormCard({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 max-w-2xl">
      {title && <h2 className="text-base font-semibold text-[#1e3a5f] mb-5 pb-3 border-b border-gray-100">{title}</h2>}
      {children}
    </div>
  )
}
