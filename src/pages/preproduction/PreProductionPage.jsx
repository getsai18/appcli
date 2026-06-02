import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { orderApi } from '../../api/orderApi'
import { useToastContext } from '../../components/layout/Layout'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import Pagination from '../../components/ui/Pagination'
import Modal from '../../components/ui/Modal'
import { PRIORITY_LABELS, PRIORITY_COLORS, ACTIVITY_STATUS_COLORS, formatDate } from '../../utils/helpers'
import { Scissors, Eye, ChevronRight, Circle, PlayCircle, CheckCircle2 } from 'lucide-react'

const ACT_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED']
const ACT_STATUS_LABELS = { PENDING: 'Pendiente', IN_PROGRESS: 'En progreso', COMPLETED: 'Completada' }

export default function PreProductionPage() {
  const { toast } = useToastContext()
  const [orders, setOrders]         = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage]             = useState(0)
  const [loading, setLoading]       = useState(true)

  const [detailModal, setDetailModal] = useState(false)
  const [selOrder, setSelOrder]       = useState(null)
  const [advancing, setAdvancing]     = useState(false)
  const [savingAct, setSavingAct]     = useState(false)

  const load = (p = page) => {
    setLoading(true)
    orderApi.stageApi.preproduction.getAll({ page: p, size: 10 })
      .then(r => {
        const d = r.data.data
        setOrders(d.content || [])
        setTotalPages(d.totalPages || 0)
      })
      .catch(() => toast.error('Error al cargar órdenes'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load(page) }, [page])

  const openDetail = async (order) => {
    try {
      const r = await orderApi.getById(order.id)
      setSelOrder(r.data.data)
      setDetailModal(true)
    } catch {
      toast.error('Error al cargar detalle')
    }
  }

  const handleAdvance = async () => {
    setAdvancing(true)
    try {
      await orderApi.stageApi.preproduction.advance(selOrder.id)
      toast.success('Orden avanzada a Producción')
      setDetailModal(false)
      load(page)
    } catch (err) {
      toast.error(err.message || 'Error al avanzar')
    } finally {
      setAdvancing(false)
    }
  }

  const handleUpdateActivity = async (actId, status) => {
    setSavingAct(true)
    try {
      await orderApi.updateActivityStatus(selOrder.id, actId, { status })
      const r = await orderApi.getById(selOrder.id)
      setSelOrder(r.data.data)
      toast.success('Actividad actualizada')
    } catch (err) {
      toast.error(err.message || 'Error al actualizar')
    } finally {
      setSavingAct(false)
    }
  }

  const stageActs = selOrder ? (selOrder.activities || []).filter(a => a.activityStage === 'PRE_PRODUCTION') : []
  const allDone   = stageActs.length > 0 && stageActs.every(a => a.status === 'COMPLETED')

  const statusIcon = (s) => {
    if (s === 'COMPLETED')   return <CheckCircle2 size={15} className="text-green-500" />
    if (s === 'IN_PROGRESS') return <PlayCircle   size={15} className="text-blue-500" />
    return <Circle size={15} className="text-gray-300" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
          <Scissors size={20} className="text-purple-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pre-Producción</h1>
          <p className="text-sm text-gray-500 mt-0.5">Órdenes en etapa de diseño y preparación</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Scissors size={40} className="mb-3 opacity-40" />
            <p className="text-sm">Sin órdenes en pre-producción</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Orden</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Equipo</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Prioridad</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Entrega</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Cantidad</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-gray-900 max-w-[180px] truncate">{o.name}</td>
                  <td className="px-5 py-3 text-gray-500">{o.teamName}</td>
                  <td className="px-5 py-3">
                    <Badge label={PRIORITY_LABELS[o.priority]} colorClass={PRIORITY_COLORS[o.priority]} />
                  </td>
                  <td className="px-5 py-3 text-gray-400">{formatDate(o.commitmentDate)}</td>
                  <td className="px-5 py-3 text-gray-500">{o.quantity}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/orders/${o.id}`}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <Eye size={15} />
                      </Link>
                      <button
                        onClick={() => openDetail(o)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                        title="Gestionar actividades"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <Modal isOpen={detailModal} onClose={() => setDetailModal(false)} title="Gestión Pre-Producción" size="md">
        {selOrder && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-gray-900">{selOrder.name}</p>
                <p className="text-xs text-gray-400">{selOrder.teamName} · {selOrder.quantity} unidades</p>
              </div>
              <Badge label={PRIORITY_LABELS[selOrder.priority]} colorClass={PRIORITY_COLORS[selOrder.priority]} />
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Actividades</p>
              {stageActs.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">Sin actividades configuradas</p>
              ) : (
                <ul className="space-y-2">
                  {stageActs.map(act => (
                    <li key={act.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100">
                      {statusIcon(act.status)}
                      <span className="flex-1 text-sm text-gray-700">{act.activityName}</span>
                      <select
                        value={act.status}
                        disabled={savingAct}
                        onChange={e => handleUpdateActivity(act.id, e.target.value)}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      >
                        {ACT_STATUSES.map(s => <option key={s} value={s}>{ACT_STATUS_LABELS[s]}</option>)}
                      </select>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {!allDone && stageActs.length > 0 && (
              <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Completa todas las actividades antes de avanzar a producción.
              </p>
            )}

            <div className="flex justify-end gap-3 pt-1">
              <button onClick={() => setDetailModal(false)} className="btn-secondary">Cerrar</button>
              <button
                onClick={handleAdvance}
                disabled={advancing || (!allDone && stageActs.length > 0)}
                className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {advancing ? <Spinner size="sm" /> : <ChevronRight size={15} />}
                Avanzar a Producción
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
