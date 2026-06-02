import { usePWAInstall } from '../../hooks/usePWAInstall'
import { Download, X, Shirt } from 'lucide-react'

export default function InstallPrompt() {
  const { isInstallable, isInstalled, install, dismiss } = usePWAInstall()

  if (!isInstallable || isInstalled) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center flex-shrink-0">
            <Shirt size={20} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900">Instalar UniPro</p>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
              Agrega la app a tu pantalla de inicio para acceso rápido sin navegador.
            </p>
          </div>
          <button
            onClick={dismiss}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors flex-shrink-0"
          >
            <X size={15} />
          </button>
        </div>
        <div className="flex gap-2 mt-3">
          <button
            onClick={dismiss}
            className="flex-1 btn-secondary text-xs py-1.5"
          >
            Ahora no
          </button>
          <button
            onClick={install}
            className="flex-1 btn-primary text-xs py-1.5 justify-center"
          >
            <Download size={13} /> Instalar
          </button>
        </div>
      </div>
    </div>
  )
}
