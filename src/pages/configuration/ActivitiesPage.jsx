import { useEffect, useState } from 'react'
import { activityApi } from '../../api/activityApi'
import { useToastContext } from '../../components/layout/Layout'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { STAGE_LABELS, STAGE_COLORS } from '../../utils/helpers'
import { Settings, Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'

const STAGES = ['PRE_PRODUCTION', 'PRODUCTION', 'POST_PRODUCTION']
const EMPTY = { name: '', description: '', stage: 'PRE_PRODUCTION', sortOrder: 0, active: true }

export default function ActivitiesPage() {
  const { toast } = useToastContext()
  const [activities, setActivities] = useState([])
  const [loading, setLoading]       = useState(true)
  const [saving, setSaving]         = useState(false)
  const [filterStage, setFilterStage] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [errors, setErrors]       = useState({})
  const [confirmId, setConfirmId] = useState(null)

  const load = () => {
    setLoading(true)
    activityApi.getAll({ size: 200, stage: filterStage || undefined })
      .then(r => setActivities(r.data.data.content || []))
      .catch(() => toast.error('Error al cargar actividades'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [filterStage])

  const openCreate = () => {
    setEditing(null); setForm(EMPTY); setErrors({}); setModalOpen(true)
  }
  const openEdit = (a) => {
    setEditing(a)
    setForm({ name: a.name, description: a.description || '', stage: a.stage, sortOrder: a.sortOrder ?? 0, active: a.active })
    setErrors({})
    setModalOpen(true)
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'El nombre es requerido'
    if (!form.stage) e.stage = 'La etapa es requerida'
    return e
  }

  const handleSave = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setSaving(true)
    try {
      if (editing) {
        await activityApi.update(editing.id, form)
        toast.success('Actividad actualizada')
      } else {
        await activityApi.create(form)
        toast.success('Actividad creada')
      }
      setModalOpen(false)
      load()
    } catch (err) {
      toast.error(err.message || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (a) => {
    try {
      await activityApi.toggleActive(a.id)
      toast.success(a.active ? 'Actividad desactivada' : 'Actividad activada')
      load()
    } catch (err) {
      toast.error(err.message || 'Error al cambiar estado')
    }
  }

  const handleDelete = async () => {
    try {
      await activityApi.remove(confirmId)
      toast.success('Actividad eliminada')
      setConfirmId(null)
      load()
    } catch (err) {
      toast.error(err.message || 'Error al eliminar')
    }
  }

  const grouped = STAGES.reduce((acc, s) => {
    acc[s] = activities.filter(a => a.stage === s)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Actividades</h1>
          <p className="text-sm text-gray-500 mt-1">Configuración de actividades por etapa</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Nueva actividad
        </button>
      </div>

      {/* Filter */}
      <div className="card p-4 flex items-center gap-3">
        <label className="text-sm font-medium text-gray-600">Filtrar por etapa:</label>
        <div className="flex gap-2">
          <button
            onClick={() => setFilterStage('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filterStage === '' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Todas
          </button>
          {STAGES.map(s => (
            <button
              key={s}
              onClick={() => setFilterStage(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterStage === s ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {STAGE_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : (
        <div className="space-y-6">
          {STAGES.filter(s => filterStage === '' || s === filterStage).map(stage => (
            <div key={stage} className="card overflow-hidden">
              <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center gap-3">
                <Badge label={STAGE_LABELS[stage]} colorClass={STAGE_COLORS[stage]} />
                <span className="text-xs text-gray-400">{grouped[stage]?.length || 0} actividades</span>
              </div>
              {!grouped[stage]?.length ? (
                <div className="flex items-center justify-center py-8 text-gray-400">
                  <Settings size={20} className="mr-2 opacity-40" />
                  <p className="text-sm">Sin actividades para esta etapa</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="border-b border-gray-50">
                    <tr>
                      <th className="text-left px-5 py-2.5 font-semibold text-gray-500 text-xs uppercase tracking-wide">Nombre</th>
                      <th className="text-left px-5 py-2.5 font-semibold text-gray-500 text-xs uppercase tracking-wide">Descripción</th>
                      <th className="text-left px-5 py-2.5 font-semibold text-gray-500 text-xs uppercase tracking-wide">Orden</th>
                      <th className="text-left px-5 py-2.5 font-semibold text-gray-500 text-xs uppercase tracking-wide">Estado</th>
                      <th className="px-5 py-2.5" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {grouped[stage].sort((a, b) => a.sortOrder - b.sortOrder).map(a => (
                      <tr key={a.id} className={`hover:bg-gray-50 transition-colors ${!a.active ? 'opacity-50' : ''}`}>
                        <td className="px-5 py-3 font-medium text-gray-900">{a.name}</td>
                        <td className="px-5 py-3 text-gray-500 max-w-xs truncate">{a.description || '—'}</td>
                        <td className="px-5 py-3 text-gray-400">{a.sortOrder}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                            a.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {a.active ? 'Activa' : 'Inactiva'}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleToggle(a)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                a.active
                                  ? 'text-green-500 hover:bg-green-50'
                                  : 'text-gray-400 hover:bg-gray-100'
                              }`}
                              title={a.active ? 'Desactivar' : 'Activar'}
                            >
                              {a.active ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
                            </button>
                            <button
                              onClick={() => openEdit(a)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => setConfirmId(a.id)}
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
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar actividad' : 'Nueva actividad'}>
        <div className="space-y-4">
          <div>
            <label className="label">Nombre *</label>
            <input
              className={`input ${errors.name ? 'border-red-400' : ''}`}
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Ej: Corte de tela"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="label">Etapa *</label>
            <select
              className={`input ${errors.stage ? 'border-red-400' : ''}`}
              value={form.stage}
              onChange={e => setForm(f => ({ ...f, stage: e.target.value }))}
            >
              {STAGES.map(s => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
            </select>
            {errors.stage && <p className="text-xs text-red-500 mt-1">{errors.stage}</p>}
          </div>
          <div>
            <label className="label">Orden</label>
            <input
              type="number"
              className="input"
              value={form.sortOrder}
              onChange={e => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))}
              min={0}
            />
          </div>
          <div>
            <label className="label">Descripción</label>
            <textarea
              className="input min-h-[80px] resize-none"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Descripción opcional..."
            />
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="active-check"
              checked={form.active}
              onChange={e => setForm(f => ({ ...f, active: e.target.checked }))}
              className="w-4 h-4 rounded text-indigo-600"
            />
            <label htmlFor="active-check" className="text-sm text-gray-700">Actividad activa</label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? <Spinner size="sm" /> : editing ? 'Guardar cambios' : 'Crear actividad'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={handleDelete}
        title="Eliminar actividad"
        message="¿Estás seguro de eliminar esta actividad? Esta acción no se puede deshacer."
      />
    </div>
  )
}
