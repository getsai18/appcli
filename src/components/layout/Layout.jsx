import { useState, createContext, useContext } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu, Shirt } from 'lucide-react'
import Sidebar from './Sidebar'
import ToastContainer from '../ui/Toast'
import OfflineBanner from '../ui/OfflineBanner'
import InstallPrompt from '../ui/InstallPrompt'
import { useToast } from '../../hooks/useToast'

const ToastContext = createContext(null)
export const useToastContext = () => useContext(ToastContext)

export default function Layout() {
  const { toasts, toast } = useToast()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <ToastContext.Provider value={{ toast }}>
      <div className="flex min-h-screen bg-gray-50">

        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-h-screen lg:ml-64">

          {/* Mobile header — hidden on desktop */}
          <header className="lg:hidden sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 shadow-sm">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              aria-label="Abrir menú"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center">
                <Shirt size={14} className="text-white" />
              </div>
              <span className="font-semibold text-gray-900 text-sm">UniPro</span>
            </div>
          </header>

          {/* Offline / reconnected banner */}
          <OfflineBanner />

          {/* Page content */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-screen-2xl w-full mx-auto">
            <Outlet />
          </main>
        </div>

        <ToastContainer toasts={toasts} />
        <InstallPrompt />
      </div>
    </ToastContext.Provider>
  )
}
