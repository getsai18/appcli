import { CheckCircle, XCircle, Info, X } from 'lucide-react'

const icons = {
  success: <CheckCircle size={18} className="text-green-500" />,
  error:   <XCircle size={18} className="text-red-500" />,
  info:    <Info size={18} className="text-blue-500" />,
}

const colors = {
  success: 'border-green-200 bg-green-50',
  error:   'border-red-200 bg-red-50',
  info:    'border-blue-200 bg-blue-50',
}

export default function ToastContainer({ toasts }) {
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg min-w-[280px] ${colors[t.type]} animate-fade-in`}
        >
          {icons[t.type]}
          <p className="text-sm text-gray-800 flex-1">{t.message}</p>
        </div>
      ))}
    </div>
  )
}
