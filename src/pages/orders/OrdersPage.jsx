import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { orderApi } from '../../api/orderApi'
import { teamApi } from '../../api/teamApi'
import { activityApi } from '../../api/activityApi'
import { kitApi } from '../../api/kitApi'
import { useToastContext } from '../../components/layout/Layout'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import {
  STAGE_LABELS, STAGE_COLORS, PRIORITY_LABELS, PRIORITY_COLORS,
  ORDER_STATUS_COLORS, formatDate
} from '../../utils/helpers'
import { ClipboardList, Plus, Eye, Trash2, Search, Filter } from 'lucide-react'

const STAGES = ['CONFIGURATION', 'PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION', 'COMPLETED']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
const STATUS_LIST = ['ACTIVE', 'PAUSED', 'CANCELLED', 'COMPLETED']
const STATUS_LABELS = { ACTIVE: 'Activa', PAUSED: 'Pausada', CANCELLED: 'Cancelada', COMPLETED: 'Completada' }

const EMPTY_FORM = {
  name: '', teamId: '', kitId: '', priority: 'MEDIUM',
  commitmentDate: '', quantity: 1, notes: '', activityIds: []
}

export default function OrdersPage() {
  const { toast } = useToastContext()
  const [orders, setOrders]         = useState([])
  const [teams, setTeams]           = useState([])
  const [kits, setKits]             = useState([])
  const [activities, setActivities] = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage]             = useState(0)
  const [loading, setLoading]       = useState(true)
  const [saving, setSaving]         = useState(false)

  const [filters, setFilters] = useState({ name: '', teamId: '', stage: '', priority: '', status: '' })
  const [showFilters, setShowFilters] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm]           = useState(EMPTY_FORM)
  const [errors, setErrors]       = useState({})
  const [confirmId, setConfirmId] = useState(null)

  const load = (p = page) => {
    setLoading(true)
    const params = { page: p, size: 10 }
    if (filters.name)     params.name     = filters.name
    if (filters.teamId)   params.teamId   = filters.teamId
    if (filters.stage)    params.stage    = filters.stage
    if (filters.priority) params.priority = filters.priority
    if (filters.status)   params.status   = filters.status
    orderApi.getAll(params)
      .then(r => {
        const d = r.data.data
        setOrders(d.content || [])
        setTotalPages(d.totalPages || 0)
      })
      .catch(() => toast.error('Error al cargar órdenes'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    Promise.all([
      teamApi.getAll({ size: 200 }),
      kitApi.getAll({ size: 200 }),
      activityApi.getAll({ size: 200 }),
    ]).then(([tRes, kRes, aRes]) => {
      setTeams(tRes.data.data.content || [])
      setKits(kRes.data.data.content || [])
      setActivities(aRes.data.data.content || [])
    })
  }, [])

  useEffect(() => { load(0); setPage(0) }, [filters])
  useEffect(() => { load(page) }, [page])

  const openCreate = () => {
    setForm(EMPTY_FORM); setErrors({}); setModalOpen(true)
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'El nombre es requerido'
    if (!form.teamId)      e.teamId = 'El equipo es requerido'
    if (!form.quantity || form.quantity < 1) e.quantity = 'La cantidad debe ser mayor a 0'
    return e
  }

  const handleSave = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setSaving(true)
    const payload = {
      ...form,
      kitId: form.kitId || null,
      commitmentDate: form.commitmentDate || null,
      quantity: parseInt(form.quantity),
    }
    try {
      await orderApi.create(payload)
      toast.success('Orden creada')
      setModalOpen(false)
      load(page)
    } catch (err) {
      toast.error(err.message || 'Error al crear orden')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await orderApi.remove(confirmId)
      toast.success('Orden eliminada')
      setConfirmId(null)
      load(page)
    } catch (err) {
      toast.error(err.message || 'Error al eliminar')
    }
  }

  const toggleActivity = (id) => {
    setForm(f => ({
      ...f,
      activityIds: f.activityIds.includes(id)
        ? f.activityIds.filter(a => a !== id)
        : [...f.activityIds, id]
    }))
  }

  const actsByStage = ['PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION'].reduce((acc, s) => {
    acc[s] = activities.filter(a => a.stage === s && a.active)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Órdenes</h1>
          <p className="text-sm text-gray-500 mt-1">Gestión de órdenes de producción</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(s => !s)}
            className={`btn-secondary flex items-center gap-2 ${showFilters ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : ''}`}
          >
            <Filter size={15} /> Filtros
          </button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Nueva orden
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="card p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-8 text-sm"
              placeholder="Nombre..."
              value={filters.name}
              onChange={e => setFilters(f => ({ ...f, name: e.target.value }))}
            />
          </div>
          <select className="input text-sm" value={filters.teamId} onChange={e => setFilters(f => ({ ...f, teamId: e.target.value }))}>
            <option value="">Todos los equipos</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select className="input text-sm" value={filters.stage} onChange={e => setFilters(f => ({ ...f, stage: e.target.value }))}>
            <option value="">Todas las etapas</option>
            {STAGES.map(s => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
          </select>
          <select className="input text-sm" value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
            <option value="">Todas las prioridades</option>
            {PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
          </select>
          <select className="input text-sm" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="">Todos los estados</option>
            {STATUS_LIST.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <ClipboardList size={40} className="mb-3 opacity-40" />
            <p className="text-sm">Sin órdenes registradas</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Nombre</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Equipo</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Etapa</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Prioridad</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Entrega</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Estado</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-gray-900 max-w-[200px] truncate">{o.name}</td>
                  <td className="px-5 py-3 text-gray-500">{o.teamName}</td>
                  <td className="px-5 py-3">
                    <Badge label={STAGE_LABELS[o.currentStage]} colorClass={STAGE_COLORS[o.currentStage]} />
                  </td>
                  <td className="px-5 py-3">
                    <Badge label={PRIORITY_LABELS[o.priority]} colorClass={PRIORITY_COLORS[o.priority]} />
                  </td>
                  <td className="px-5 py-3 text-gray-400">{formatDate(o.commitmentDate)}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ORDER_STATUS_COLORS[o.status]}`}>
                      {STATUS_LABELS[o.status]}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/orders/${o.id}`}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <Eye size={15} />
                      </Link>
                      <button
                        onClick={() => setConfirmId(o.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={15} />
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

      {/* Create Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Nueva orden" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Nombre de la orden *</label>
              <input
                className={`input ${errors.name ? 'border-red-400' : ''}`}
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Ej: Uniformes Tucanes 2025 - Temporada A"
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="label">Equipo *</label>
              <select
                className={`input ${errors.teamId ? 'border-red-400' : ''}`}
                value={form.teamId}
                onChange={e => setForm(f => ({ ...f, teamId: e.target.value }))}
              >
                <option value="">Seleccionar equipo...</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              {errors.teamId && <p className="text-xs text-red-500 mt-1">{errors.teamId}</p>}
            </div>
            <div>
              <label className="label">Kit</label>
              <select
                className="input"
                value={form.kitId}
                onChange={e => setForm(f => ({ ...f, kitId: e.target.value }))}
              >
                <option value="">Sin kit</option>
                {kits.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Prioridad</label>
              <select
                className="input"
                value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
              >
                {PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Cantidad *</label>
              <input
                type="number"
                className={`input ${errors.quantity ? 'border-red-400' : ''}`}
                value={form.quantity}
                onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                min={1}
              />
              {errors.quantity && <p className="text-xs text-red-500 mt-1">{errors.quantity}</p>}
            </div>
            <div className="col-span-2">
              <label className="label">Fecha de entrega</label>
              <input
                type="date"
                className="input"
                value={form.commitmentDate}
                onChange={e => setForm(f => ({ ...f, commitmentDate: e.target.value }))}
              />
            </div>
            <div className="col-span-2">
              <label className="label">Notas</label>
              <textarea
                className="input min-h-[70px] resize-none"
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Observaciones adicionales..."
              />
            </div>
          </div>

          {/* Activity selection */}
          <div>
            <label className="label mb-2">Actividades a incluir</label>
            <div className="space-y-3">
              {['PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION'].map(stage => (
                <div key={stage}>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    {STAGE_LABELS[stage]}
                  </p>
                  {!actsByStage[stage]?.length ? (
                    <p className="text-xs text-gray-400 italic pl-1">Sin actividades disponibles</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      {actsByStage[stage].map(a => (
                        <label
                          key={a.id}
                          className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors text-sm ${
                            form.activityIds.includes(a.id)
                              ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                              : 'border-gray-200 hover:border-gray-300 text-gray-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={form.activityIds.includes(a.id)}
                            onChange={() => toggleActivity(a.id)}
                            className="w-3.5 h-3.5"
                          />
                          {a.name}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? <Spinner size="sm" /> : 'Crear orden'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={handleDelete}
        title="Eliminar orden"
        message="¿Estás seguro de eliminar esta orden? Esta acción no se puede deshacer."
      />
    </div>
  )
}
