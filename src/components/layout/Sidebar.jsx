import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, Package, Settings, ClipboardList,
  CheckSquare, Scissors, Factory, PackageCheck, X, Shirt
} from 'lucide-react'

const navSections = [
  {
    items: [
      { to: '/',             icon: LayoutDashboard, label: 'Dashboard' },
    ]
  },
  {
    title: 'Catálogos',
    items: [
      { to: '/teams',        icon: Users,           label: 'Equipos' },
      { to: '/kits',         icon: Package,         label: 'Kits' },
      { to: '/activities',   icon: Settings,        label: 'Actividades' },
    ]
  },
  {
    title: 'Producción',
    items: [
      { to: '/orders',       icon: ClipboardList,   label: 'Órdenes' },
      { to: '/tasks',        icon: CheckSquare,     label: 'Tareas' },
    ]
  },
  {
    title: 'Etapas',
    items: [
      { to: '/preproduction',  icon: Scissors,      label: 'Pre-producción' },
      { to: '/production',     icon: Factory,       label: 'Producción' },
      { to: '/postproduction', icon: PackageCheck,  label: 'Post-producción' },
    ]
  },
]

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Overlay backdrop — visible only on mobile when sidebar is open */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/50 z-20 transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-slate-900 flex flex-col z-30
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center flex-shrink-0">
              <Shirt size={20} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-tight">UniPro</p>
              <p className="text-xs text-slate-400">Gestión de Producción</p>
            </div>
          </div>
          {/* Close button — only on mobile */}
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Cerrar menú"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navSections.map((section, si) => (
            <div key={si}>
              {section.title && (
                <p className="px-3 mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {section.title}
                </p>
              )}
              <ul className="space-y-0.5">
                {section.items.map(({ to, icon: Icon, label }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={to === '/'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                        }`
                      }
                    >
                      <Icon size={17} className="flex-shrink-0" />
                      <span className="flex-1">{label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-700/50">
          <p className="text-xs text-slate-500">Uniformes Deportivos v1.0</p>
        </div>
      </aside>
    </>
  )
}
