import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { orderApi } from '../api/orderApi'
import { teamApi } from '../api/teamApi'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import { useNetworkStatus } from '../hooks/useNetworkStatus'
import { useOfflineStorage } from '../hooks/useOfflineStorage'
import { usePushNotifications } from '../hooks/usePushNotifications'
import {
  ClipboardList, Users, TrendingUp, PackageCheck,
  ArrowRight, WifiOff, Bell, BellOff
} from 'lucide-react'
import {
  STAGE_LABELS, STAGE_COLORS, PRIORITY_LABELS, PRIORITY_COLORS, formatDate
} from '../utils/helpers'

const stages     = ['CONFIGURATION', 'PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION']
const stageLinks = {
  PRE_PRODUCTION:  '/preproduction',
  PRODUCTION:      '/production',
  POST_PRODUCTION: '/postproduction',
}

export default function Dashboard() {
  const [orders, setOrders]       = useState([])
  const [teams, setTeams]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [isStale, setIsStale]     = useState(false)

  const isOnline = useNetworkStatus()
  const ordersStore = useOfflineStorage('orders')
  const teamsStore  = useOfflineStorage('teams')
  const { permission, requestPermission, sendTestNotification } = usePushNotifications()

  // Exponer la función de notificación de prueba en la consola del navegador
  useEffect(() => {
    window.__testNotification = sendTestNotification
    window.__requestNotificationPermission = requestPermission
    return () => {
      delete window.__testNotification
      delete window.__requestNotificationPermission
    }
  }, [sendTestNotification, requestPermission])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      if (!isOnline) {
        // Offline: cargar desde IndexedDB
        const [cachedOrders, cachedTeams] = await Promise.all([
          ordersStore.getAll(),
          teamsStore.getAll(),
        ])
        setOrders(cachedOrders)
        setTeams(cachedTeams)
        setIsStale(true)
        return
      }
      // Online: fetch de la API y guardar en caché
      const [ordRes, teamRes] = await Promise.all([
        orderApi.getAll({ size: 200 }),
        teamApi.getAll({ size: 200 }),
      ])
      const fetchedOrders = ordRes.data.data.content  || []
      const fetchedTeams  = teamRes.data.data.content || []
      setOrders(fetchedOrders)
      setTeams(fetchedTeams)
      setIsStale(false)
      // Persistir en IndexedDB para uso offline
      await Promise.all([
        ordersStore.put(fetchedOrders),
        teamsStore.put(fetchedTeams),
      ])
    } catch {
      // Error de red: intentar con caché
      const [cachedOrders, cachedTeams] = await Promise.all([
        ordersStore.getAll(),
        teamsStore.getAll(),
      ])
      setOrders(cachedOrders)
      setTeams(cachedTeams)
      setIsStale(true)
    } finally {
      setLoading(false)
    }
  }, [isOnline])

  useEffect(() => { fetchData() }, [fetchData])

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <Spinner size="lg" />
    </div>
  )

  const byStage = stages.reduce((acc, s) => {
    acc[s] = orders.filter(o => o.currentStage === s).length
    return acc
  }, {})

  const urgent = orders.filter(o => o.priority === 'URGENT' && o.currentStage !== 'COMPLETED')
  const recent = orders.slice(0, 8)

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Resumen general del sistema de producción
          </p>
          {isStale && (
            <p className="flex items-center gap-1 text-xs text-amber-600 mt-1">
              <WifiOff size={12} /> Datos del caché local
            </p>
          )}
        </div>

        {/* Botón de notificaciones */}
        <button
          onClick={permission === 'granted' ? sendTestNotification : requestPermission}
          className={`flex-shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
            permission === 'granted'
              ? 'border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100'
              : 'border-gray-200 text-gray-600 bg-white hover:bg-gray-50'
          }`}
          title={permission === 'granted' ? 'Enviar notificación de prueba' : 'Activar notificaciones'}
        >
          {permission === 'granted' ? <Bell size={13} /> : <BellOff size={13} />}
          <span className="hidden sm:inline">
            {permission === 'granted' ? 'Probar notif.' : 'Activar notif.'}
          </span>
        </button>
      </div>

      {/* Stats grid — 2 cols en mobile, 4 en desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Total órdenes',    value: orders.length,                                                   icon: ClipboardList, color: 'bg-indigo-500' },
          { label: 'Equipos',          value: teams.length,                                                    icon: Users,         color: 'bg-blue-500'   },
          { label: 'Urgentes activos', value: urgent.length,                                                   icon: TrendingUp,    color: 'bg-red-500'    },
          { label: 'Completadas',      value: orders.filter(o => o.currentStage === 'COMPLETED').length,       icon: PackageCheck,  color: 'bg-green-500'  },
        ].map(s => (
          <div key={s.label} className="card p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
            <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${s.color} flex items-center justify-center flex-shrink-0`}>
              <s.icon size={20} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500 leading-tight">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Stage cards — 2 cols en mobile, 4 en desktop */}
      <div>
        <h2 className="text-base font-semibold text-gray-800 mb-3">Órdenes por etapa</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {stages.map(stage => (
            <div key={stage} className="card p-4 flex flex-col gap-2 sm:gap-3">
              <div className="flex items-center justify-between">
                <Badge label={STAGE_LABELS[stage]} colorClass={STAGE_COLORS[stage]} />
                {stageLinks[stage] && (
                  <Link to={stageLinks[stage]} className="text-indigo-500 hover:text-indigo-700 p-0.5">
                    <ArrowRight size={15} />
                  </Link>
                )}
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900">{byStage[stage] || 0}</p>
              <p className="text-xs text-gray-400">órdenes activas</p>
            </div>
          ))}
        </div>
      </div>

      {/* Urgent + Recent — stacked en mobile, side-by-side en desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Urgent */}
        <div className="card">
          <div className="px-4 sm:px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-800">Órdenes urgentes</h2>
          </div>
          {urgent.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">Sin órdenes urgentes</p>
          ) : (
            <ul className="divide-y divide-gray-50">
              {urgent.slice(0, 5).map(o => (
                <li key={o.id} className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{o.name}</p>
                    <p className="text-xs text-gray-400 truncate">{o.teamName}</p>
                  </div>
                  <Badge label={STAGE_LABELS[o.currentStage]} colorClass={STAGE_COLORS[o.currentStage]} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent orders */}
        <div className="card">
          <div className="px-4 sm:px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-800">Órdenes recientes</h2>
            <Link to="/orders" className="text-xs text-indigo-600 hover:underline">Ver todas</Link>
          </div>
          <ul className="divide-y divide-gray-50">
            {recent.map(o => (
              <li key={o.id} className="px-4 sm:px-5 py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{o.name}</p>
                  <p className="text-xs text-gray-400 truncate">
                    {formatDate(o.commitmentDate)} · {o.teamName}
                  </p>
                </div>
                <Badge label={PRIORITY_LABELS[o.priority]} colorClass={PRIORITY_COLORS[o.priority]} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
