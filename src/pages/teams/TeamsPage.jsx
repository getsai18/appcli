import { useEffect, useState } from 'react'
import { teamApi } from '../../api/teamApi'
import { useToastContext } from '../../components/layout/Layout'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import Modal from '../../components/ui/Modal'
import Pagination from '../../components/ui/Pagination'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Users, Plus, Pencil, Trash2, Search } from 'lucide-react'

const EMPTY = { name: '', observations: '' }

export default function TeamsPage() {
  const { toast } = useToastContext()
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
    teamApi.getAll({ page: p, size: 10, name: search || undefined })
      .then(r => {
        const d = r.data.data
        setTeams(d.content || [])
        setTotalPages(d.totalPages || 0)
      })
      .catch(() => toast.error('Error al cargar equipos'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load(0); setPage(0) }, [search])
  useEffect(() => { load(page) }, [page])

  const openCreate = () => {
    setEditing(null); setForm(EMPTY); setErrors({}); setModalOpen(true)
  }
  const openEdit = (t) => {
    setEditing(t); setForm({ name: t.name, observations: t.observations || '' }); setErrors({}); setModalOpen(true)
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
    try {
      if (editing) {
        await teamApi.update(editing.id, form)
        toast.success('Equipo actualizado')
      } else {
        await teamApi.create(form)
        toast.success('Equipo creado')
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
      await teamApi.remove(confirmId)
      toast.success('Equipo eliminado')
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
          <h1 className="text-2xl font-bold text-gray-900">Equipos</h1>
          <p className="text-sm text-gray-500 mt-1">Gestión de equipos deportivos</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Nuevo equipo
        </button>
      </div>

      {/* Search */}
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

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : teams.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Users size={40} className="mb-3 opacity-40" />
            <p className="text-sm">Sin equipos registrados</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Nombre</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Observaciones</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">Creado</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {teams.map(t => (
                <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-gray-900">{t.name}</td>
                  <td className="px-5 py-3 text-gray-500 max-w-xs truncate">{t.observations || '—'}</td>
                  <td className="px-5 py-3 text-gray-400">
                    {t.createdAt ? new Date(t.createdAt).toLocaleDateString('es-MX') : '—'}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEdit(t)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => setConfirmId(t.id)}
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

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar equipo' : 'Nuevo equipo'}>
        <div className="space-y-4">
          <div>
            <label className="label">Nombre *</label>
            <input
              className={`input ${errors.name ? 'border-red-400' : ''}`}
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Ej: Los Tucanes"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="label">Observaciones</label>
            <textarea
              className="input min-h-[80px] resize-none"
              value={form.observations}
              onChange={e => setForm(f => ({ ...f, observations: e.target.value }))}
              placeholder="Notas opcionales..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? <Spinner size="sm" /> : editing ? 'Guardar cambios' : 'Crear equipo'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={handleDelete}
        title="Eliminar equipo"
        message="¿Estás seguro de eliminar este equipo? Esta acción no se puede deshacer."
      />
    </div>
  )
}
