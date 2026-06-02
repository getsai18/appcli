import { useEffect, useState } from 'react'
import { taskApi } from '../../api/taskApi'
import { orderApi } from '../../api/orderApi'
import { useToastContext } from '../../components/layout/Layout'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { STAGE_LABELS, STAGE_COLORS, ACTIVITY_STATUS_COLORS, formatDate } from '../../utils/helpers'
import { CheckSquare, Plus, Trash2, Circle, PlayCircle, CheckCircle2, ClipboardList } from 'lucide-react'

const TASK_STAGES = ['PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION']
const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED']
const STATUS_LABELS = { PENDING: 'Pendiente', IN_PROGRESS: 'En progreso', COMPLETED: 'Completada' }
const EMPTY = { name: '', description: '', stage: 'PRE_PRODUCTION', orderId: '' }

export default function TasksPage() {
  const { toast } = useToastContext()
  const [tasks, setTasks]         = useState([])
  const [orders, setOrders]       = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage]           = useState(0)
  const [loading, setLoading]     = useState(false)
  const [saving, setSaving]       = useState(false)

  const [filterOrder, setFilterOrder] = useState('')
  const [filterStage, setFilterStage] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm]           = useState(EMPTY)
  const [errors, setErrors]       = useState({})
  const [confirmId, setConfirmId] = useState(null)

  useEffect(() => {
    orderApi.getAll({ size: 200 })
      .then(r => setOrders(r.data.data.content || []))
      .catch(() => toast.error('Error al cargar órdenes'))
  }, [])

  const load = (p = page) => {
    if (!filterOrder) { setTasks([]); setTotalPages(0); return }
    setLoading(true)
    const params = { page: p, size: 10 }
    if (filterStage)  params.stage  = filterStage
    if (filterStatus) params.status = filterStatus
    taskApi.getByOrder(filterOrder, params)
      .then(r => {
        const d = r.data.data
        setTasks(d.content || [])
        setTotalPages(d.totalPages || 0)
      })
      .catch(() => toast.error('Error al cargar tareas'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load(0); setPage(0) }, [filterOrder, filterStage, filterStatus])
  useEffect(() => { if (filterOrder) load(page) }, [page])

  const openCreate = () => {
    setForm({ ...EMPTY, orderId: filterOrder })
    setErrors({})
    setModalOpen(true)
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'El nombre es requerido'
    if (!form.orderId)     e.orderId = 'La orden es requerida'
    if (!form.stage)       e.stage = 'La etapa es requerida'
    return e
  }

  const handleSave = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setSaving(true)
    try {
      await taskApi.create(form)
      toast.success('Tarea creada')
      setModalOpen(false)
      load(page)
    } catch (err) {
      toast.error(err.message || 'Error al crear tarea')
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (task, newStatus) => {
    try {
      await taskApi.updateStatus(task.id, { status: newStatus })
      load(page)
    } catch (err) {
      toast.error(err.message || 'Error al actualizar estado')
    }
  }

  const handleDelete = async () => {
    try {
      await taskApi.remove(confirmId)
      toast.success('Tarea eliminada')
      setConfirmId(null)
      load(page)
    } catch (err) {
      toast.error(err.message || 'Error al eliminar')
    }
  }

  const statusIcon = (s) => {
    if (s === 'COMPLETED')   return <CheckCircle2 size={18} className="text-green-500 flex-shrink-0" />
    if (s === 'IN_PROGRESS') return <PlayCircle   size={18} className="text-blue-500 flex-shrink-0" />
    return <Circle size={18} className="text-gray-300 flex-shrink-0" />
  }

  const nextStatus = (s) => STATUSES[Math.min(STATUSES.indexOf(s) + 1, STATUSES.length - 1)]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tareas</h1>
          <p className="text-sm text-gray-500 mt-1">Checklist de costura y producción por orden</p>
        </div>
        <button
          onClick={openCreate}
          disabled={!filterOrder}
          className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          title={!filterOrder ? 'Selecciona una orden primero' : ''}
        >
          <Plus size={16} /> Nueva tarea
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          className="input text-sm"
          value={filterOrder}
          onChange={e => setFilterOrder(e.target.value)}
        >
          <option value="">Selecciona una orden...</option>
          {orders.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
        <select
          className="input text-sm"
          value={filterStage}
          onChange={e => setFilterStage(e.target.value)}
        >
          <option value="">Todas las etapas</option>
          {TASK_STAGES.map(s => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
        </select>
        <select
          className="input text-sm"
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </div>

      {/* Content */}
      <div className="card overflow-hidden">
        {!filterOrder ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <ClipboardList size={40} className="mb-3 opacity-40" />
            <p className="text-sm font-medium">Selecciona una orden para ver sus tareas</p>
            <p className="text-xs mt-1 text-gray-300">Las tareas están asociadas a una orden de producción</p>
          </div>
        ) : loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <CheckSquare size={40} className="mb-3 opacity-40" />
            <p className="text-sm">Sin tareas para esta orden</p>
            <button onClick={openCreate} className="mt-3 text-sm text-indigo-600 hover:underline">
              Crear primera tarea
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {tasks.map(t => (
              <li key={t.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                <button
                  onClick={() => t.status !== 'COMPLETED' && handleStatusChange(t, nextStatus(t.status))}
                  className="transition-transform hover:scale-110 disabled:cursor-default"
                  disabled={t.status === 'COMPLETED'}
                  title={t.status !== 'COMPLETED' ? `Marcar como ${STATUS_LABELS[nextStatus(t.status)]}` : 'Completada'}
                >
                  {statusIcon(t.status)}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${t.status === 'COMPLETED' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                    {t.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {t.description && (
                      <p className="text-xs text-gray-400 truncate max-w-xs">{t.description}</p>
                    )}
                    {t.stage && <Badge label={STAGE_LABELS[t.stage]} colorClass={STAGE_COLORS[t.stage]} />}
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {t.startDate && (
                    <p className="text-xs text-gray-400 hidden md:block">{formatDate(t.startDate)}</p>
                  )}
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ACTIVITY_STATUS_COLORS[t.status]}`}>
                    {STATUS_LABELS[t.status]}
                  </span>
                  <button
                    onClick={() => setConfirmId(t.id)}
                    className="p-1.5 rounded-lg text-gray-300 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {filterOrder && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}
      </div>

      {/* Create Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Nueva tarea">
        <div className="space-y-4">
          <div>
            <label className="label">Nombre *</label>
            <input
              className={`input ${errors.name ? 'border-red-400' : ''}`}
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Ej: Revisar costuras del hombro"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="label">Orden *</label>
            <select
              className={`input ${errors.orderId ? 'border-red-400' : ''}`}
              value={form.orderId}
              onChange={e => setForm(f => ({ ...f, orderId: e.target.value }))}
            >
              <option value="">Seleccionar orden...</option>
              {orders.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
            {errors.orderId && <p className="text-xs text-red-500 mt-1">{errors.orderId}</p>}
          </div>
          <div>
            <label className="label">Etapa *</label>
            <select
              className={`input ${errors.stage ? 'border-red-400' : ''}`}
              value={form.stage}
              onChange={e => setForm(f => ({ ...f, stage: e.target.value }))}
            >
              {TASK_STAGES.map(s => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Descripción</label>
            <textarea
              className="input min-h-[70px] resize-none"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Detalle opcional..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? <Spinner size="sm" /> : 'Crear tarea'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={handleDelete}
        title="Eliminar tarea"
        message="¿Estás seguro de eliminar esta tarea?"
      />
    </div>
  )
}
