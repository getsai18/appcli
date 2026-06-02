import { PackageOpen } from 'lucide-react'

export default function EmptyState({ message = 'No hay registros disponibles', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
      <PackageOpen size={48} className="mb-4 opacity-50" />
      <p className="text-sm">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
