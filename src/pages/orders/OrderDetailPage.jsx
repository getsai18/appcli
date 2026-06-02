import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { orderApi } from '../../api/orderApi'
import { useToastContext } from '../../components/layout/Layout'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import Modal from '../../components/ui/Modal'
import {
  STAGE_LABELS, STAGE_COLORS, PRIORITY_LABELS, PRIORITY_COLORS,
  ACTIVITY_STATUS_COLORS, ORDER_STATUS_COLORS, formatDate, formatDateTime
} from '../../utils/helpers'
import {
  ArrowLeft, ChevronRight, ClipboardList, Calendar, Users,
  Package, AlertTriangle, PlayCircle, CheckCircle2, Circle
} from 'lucide-react'

const STATUS_LABELS = { ACTIVE: 'Activa', PAUSED: 'Pausada', CANCELLED: 'Cancelada', COMPLETED: 'Completada' }
const ACT_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED']
const ACT_STATUS_LABELS = { PENDING: 'Pendiente', IN_PROGRESS: 'En progreso', COMPLETED: 'Completada' }

export default function OrderDetailPage() {
  const { id } = useParams()
  const { toast } = useToastContext()
  const [order, setOrder]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [advancing, setAdvancing] = useState(false)

  const [actModal, setActModal]   = useState(false)
  const [selActivity, setSelActivity] = useState(null)
  const [actStatus, setActStatus] = useState('PENDING')
  const [actNotes, setActNotes]   = useState('')
  const [savingAct, setSavingAct] = useState(false)

  const load = () => {
    setLoading(true)
    orderApi.getById(id)
      .then(r => setOrder(r.data.data))
      .catch(() => toast.error('Error al cargar orden'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [id])

  const handleAdvance = async () => {
    setAdvancing(true)
    try {
      await orderApi.advanceStage(id)
      toast.success('Etapa avanzada correctamente')
      load()
    } catch (err) {
      toast.error(err.message || 'Error al avanzar etapa')
    } finally {
      setAdvancing(false)
    }
  }

  const openActModal = (act) => {
    setSelActivity(act)
    setActStatus(act.status)
    setActNotes(act.notes || '')
    setActModal(true)
  }

  const handleSaveActivity = async () => {
    setSavingAct(true)
    try {
      await orderApi.updateActivityStatus(id, selActivity.id, { status: actStatus, notes: actNotes })
      toast.success('Actividad actualizada')
      setActModal(false)
      load()
    } catch (err) {
      toast.error(err.message || 'Error al actualizar actividad')
    } finally {
      setSavingAct(false)
    }
  }

  if (loading) return <div className="flex justify-center items-center h-96"><Spinner size="lg" /></div>
  if (!order)  return (
    <div className="flex flex-col items-center justify-center h-96 text-gray-400">
      <AlertTriangle size={40} className="mb-3" />
      <p>Orden no encontrada</p>
      <Link to="/orders" className="mt-4 text-indigo-600 text-sm hover:underline">Volver a órdenes</Link>
    </div>
  )

  const currentStageActs = (order.activities || []).filter(a => a.activityStage === order.currentStage)
  const allCurrentDone = currentStageActs.length > 0 && currentStageActs.every(a => a.status === 'COMPLETED')
  const canAdvance = order.status === 'ACTIVE' && order.currentStage !== 'COMPLETED' && (currentStageActs.length === 0 || allCurrentDone)

  const statusIcon = (s) => {
    if (s === 'COMPLETED')  return <CheckCircle2 size={16} className="text-green-500" />
    if (s === 'IN_PROGRESS') return <PlayCircle size={16} className="text-blue-500" />
    return <Circle size={16} className="text-gray-300" />
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <Link to="/orders" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-3">
          <ArrowLeft size={15} /> Órdenes
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{order.name}</h1>
            <p className="text-sm text-gray-400 mt-1">Creada {formatDateTime(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge label={PRIORITY_LABELS[order.priority]} colorClass={PRIORITY_COLORS[order.priority]} />
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${ORDER_STATUS_COLORS[order.status]}`}>
              {STATUS_LABELS[order.status]}
            </span>
          </div>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Users,         label: 'Equipo',    value: order.teamName },
          { icon: Package,       label: 'Kit',       value: order.kitName || '—' },
          { icon: ClipboardList, label: 'Cantidad',  value: order.quantity },
          { icon: Calendar,      label: 'Entrega',   value: formatDate(order.commitmentDate) },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
              <Icon size={17} className="text-gray-500" />
            </div>
            <div>
              <p className="text-xs text-gray-400">{label}</p>
              <p className="text-sm font-semibold text-gray-900 truncate max-w-[100px]">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Stage progress */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">Progreso de etapas</h2>
        <div className="flex items-center gap-1">
          {['CONFIGURATION', 'PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION', 'COMPLETED'].map((stage, i) => {
            const stages = ['CONFIGURATION', 'PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION', 'COMPLETED']
            const currentIdx = stages.indexOf(order.currentStage)
            const stageIdx   = stages.indexOf(stage)
            const done    = stageIdx < currentIdx
            const current = stage === order.currentStage
            return (
              <div key={stage} className="flex items-center flex-1">
                <div className={`flex-1 h-1.5 rounded-full ${i === 0 ? 'hidden' : done || current ? 'bg-indigo-400' : 'bg-gray-200'}`} />
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 flex-shrink-0 ${
                  current ? 'border-indigo-600 bg-indigo-600 text-white'
                  : done   ? 'border-indigo-400 bg-indigo-100 text-indigo-600'
                  :          'border-gray-200 bg-white text-gray-400'
                }`}>
                  {done ? '✓' : i + 1}
                </div>
              </div>
            )
          })}
        </div>
        <div className="flex justify-between mt-2">
          {['CONFIGURATION', 'PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION', 'COMPLETED'].map(stage => (
            <p key={stage} className={`text-xs text-center flex-1 ${stage === order.currentStage ? 'text-indigo-600 font-semibold' : 'text-gray-400'}`}>
              {STAGE_LABELS[stage]}
            </p>
          ))}
        </div>
        {order.status === 'ACTIVE' && order.currentStage !== 'COMPLETED' && (
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleAdvance}
              disabled={advancing || !canAdvance}
              className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {advancing ? <Spinner size="sm" /> : <ChevronRight size={16} />}
              Avanzar a {STAGE_LABELS[
                ['CONFIGURATION', 'PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION', 'COMPLETED'][
                  ['CONFIGURATION', 'PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION', 'COMPLETED'].indexOf(order.currentStage) + 1
                ] || 'COMPLETED'
              ]}
            </button>
          </div>
        )}
        {!canAdvance && currentStageActs.length > 0 && !allCurrentDone && (
          <p className="mt-3 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Completa todas las actividades de la etapa actual antes de avanzar.
          </p>
        )}
      </div>

      {/* Activities */}
      {order.activities && order.activities.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-800">Actividades de la orden</h2>
          </div>
          <div>
            {['PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION'].map(stage => {
              const stageActs = (order.activities || []).filter(a => a.activityStage === stage)
              if (!stageActs.length) return null
              return (
                <div key={stage}>
                  <div className="px-5 py-2 bg-gray-50 border-y border-gray-100 flex items-center gap-2">
                    <Badge label={STAGE_LABELS[stage]} colorClass={STAGE_COLORS[stage]} />
                  </div>
                  <ul className="divide-y divide-gray-50">
                    {stageActs.map(act => (
                      <li
                        key={act.id}
                        className="px-5 py-3 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => openActModal(act)}
                      >
                        <div className="flex items-center gap-3">
                          {statusIcon(act.status)}
                          <div>
                            <p className="text-sm font-medium text-gray-900">{act.activityName}</p>
                            {act.notes && <p className="text-xs text-gray-400 mt-0.5 truncate max-w-xs">{act.notes}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {act.startDate && (
                            <p className="text-xs text-gray-400 hidden md:block">Inicio: {formatDate(act.startDate)}</p>
                          )}
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ACTIVITY_STATUS_COLORS[act.status]}`}>
                            {ACT_STATUS_LABELS[act.status]}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Notes */}
      {order.notes && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-800 mb-2">Notas</h2>
          <p className="text-sm text-gray-600 whitespace-pre-wrap">{order.notes}</p>
        </div>
      )}

      {/* Activity update modal */}
      <Modal isOpen={actModal} onClose={() => setActModal(false)} title="Actualizar actividad" size="sm">
        {selActivity && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-gray-900">{selActivity.activityName}</p>
              <p className="text-xs text-gray-400 mt-0.5">{STAGE_LABELS[selActivity.activityStage]}</p>
            </div>
            <div>
              <label className="label">Estado</label>
              <select
                className="input"
                value={actStatus}
                onChange={e => setActStatus(e.target.value)}
              >
                {ACT_STATUSES.map(s => <option key={s} value={s}>{ACT_STATUS_LABELS[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Notas</label>
              <textarea
                className="input min-h-[80px] resize-none"
                value={actNotes}
                onChange={e => setActNotes(e.target.value)}
                placeholder="Observaciones opcionales..."
              />
            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button onClick={() => setActModal(false)} className="btn-secondary">Cancelar</button>
              <button onClick={handleSaveActivity} disabled={savingAct} className="btn-primary">
                {savingAct ? <Spinner size="sm" /> : 'Guardar'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
