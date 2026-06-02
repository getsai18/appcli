import { useEffect, useState } from 'react'
import { kitApi } from '../../api/kitApi'
import { teamApi } from '../../api/teamApi'
import { useToastContext } from '../../components/layout/Layout'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { KIT_STATUS_COLORS, KIT_STATUS_LABELS } from '../../utils/helpers'
import { Package, Plus, Pencil, Trash2, Search } from 'lucide-react'

const EMPTY = { name: '', description: '', teamId: '', status: 'DRAFT' }
const STATUSES = ['DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED']

export default function KitsPage() {
  const { toast } = useToastContext()
  const [kits, setKits]           = useState([])
  const [teams, setTeams]         = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage]           = useState(0)
  const [search, setSearch]       = useState('')
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [errors, setErrors]       = useState({})
  const [confirmId, setConfirmId] = useState(null)

  const load = (p = page) => {
    setLoading(true)
    kitApi.getAll({ page: p, size: 10, name: search || undefined })
      .then(r => {
        const d = r.data.data
        setKits(d.content || [])
        setTotalPages(d.totalPages || 0)
      })
      .catch(() => toast.error('Error al cargar kits'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    teamApi.getAll({ size: 200 }).then(r => setTeams(r.data.data.content || []))
  }, [])

  useEffect(() => { load(0); setPage(0) }, [search])
  useEffect(() => { load(page) }, [page])

  const openCreate = () => {
    setEditing(null); setForm(EMPTY); setErrors({}); setModalOpen(true)
  }
  const openEdit = (k) => {
    setEditing(k)
    setForm({ name: k.name, description: k.description || '', teamId: k.teamId || '', status: k.status })
    setErrors({})
    setModalOpen(true)
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'El nombre es requerido'
    return e
  }

  const handleSave = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setSaving(true)
    const payload = { ...form, teamId: form.teamId || null }
    try {
      if (editing) {
        await kitApi.update(editing.id, payload)
        toast.success('Kit actualizado')
      } else {
        await kitApi.create(payload)
        toast.success('Kit creado')
      }
      setModalOpen(false)
      load(page)
    } catch (err) {
      toast.error(err.message || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await kitApi.remove(confirmId)
      toast.success('Kit eliminado')
      setConfirmId(null)
      load(page)
    } catch (err) {
      toast.error(err.message || 'Error al eliminar')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kits</h1>
          <p className="text-sm text-gray-500 mt-1">Catálogo de uniformes y kits deportivos</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Nuevo kit
        </button>
      </div>

      <div className="card p-4">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Buscar por nombre..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : kits.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Package size={40} className="mb-3 opacity-40" />
            <p className="text-sm">Sin kits registrados</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Nombre</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Equipo</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Estado</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Descripción</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {kits.map(k => (
                <tr key={k.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-gray-900">{k.name}</td>
                  <td className="px-5 py-3 text-gray-500">{k.teamName || '—'}</td>
                  <td className="px-5 py-3">
                    <Badge label={KIT_STATUS_LABELS[k.status]} colorClass={KIT_STATUS_COLORS[k.status]} />
                  </td>
                  <td className="px-5 py-3 text-gray-400 max-w-xs truncate">{k.description || '—'}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEdit(k)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => setConfirmId(k.id)}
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

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar kit' : 'Nuevo kit'}>
        <div className="space-y-4">
          <div>
            <label className="label">Nombre *</label>
            <input
              className={`input ${errors.name ? 'border-red-400' : ''}`}
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Ej: Kit Completo 2025"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="label">Equipo</label>
            <select
              className="input"
              value={form.teamId}
              onChange={e => setForm(f => ({ ...f, teamId: e.target.value }))}
            >
              <option value="">Sin equipo asignado</option>
              {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Estado</label>
            <select
              className="input"
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
            >
              {STATUSES.map(s => <option key={s} value={s}>{KIT_STATUS_LABELS[s]}</option>)}
            </select>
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
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? <Spinner size="sm" /> : editing ? 'Guardar cambios' : 'Crear kit'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={handleDelete}
        title="Eliminar kit"
        message="¿Estás seguro de eliminar este kit? Esta acción no se puede deshacer."
      />
    </div>
  )
}
