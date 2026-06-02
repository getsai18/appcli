export const STAGE_LABELS = {
  CONFIGURATION:  'Configuración',
  PRE_PRODUCTION: 'Pre-producción',
  PRODUCTION:     'Producción',
  POST_PRODUCTION:'Post-producción',
  COMPLETED:      'Completado',
}

export const PRIORITY_LABELS = {
  LOW:    'Baja',
  MEDIUM: 'Media',
  HIGH:   'Alta',
  URGENT: 'Urgente',
}

export const STATUS_LABELS = {
  PENDING:    'Pendiente',
  IN_PROGRESS:'En progreso',
  COMPLETED:  'Completado',
  ACTIVE:     'Activo',
  PAUSED:     'Pausado',
  CANCELLED:  'Cancelado',
}

export const STAGE_COLORS = {
  CONFIGURATION:  'bg-purple-100 text-purple-700',
  PRE_PRODUCTION: 'bg-blue-100 text-blue-700',
  PRODUCTION:     'bg-amber-100 text-amber-700',
  POST_PRODUCTION:'bg-teal-100 text-teal-700',
  COMPLETED:      'bg-green-100 text-green-700',
}

export const PRIORITY_COLORS = {
  LOW:    'bg-gray-100 text-gray-600',
  MEDIUM: 'bg-sky-100 text-sky-700',
  HIGH:   'bg-orange-100 text-orange-700',
  URGENT: 'bg-red-100 text-red-700',
}

export const ACTIVITY_STATUS_COLORS = {
  PENDING:    'bg-gray-100 text-gray-600',
  IN_PROGRESS:'bg-blue-100 text-blue-700',
  COMPLETED:  'bg-green-100 text-green-700',
}

export const ORDER_STATUS_COLORS = {
  ACTIVE:    'bg-green-100 text-green-700',
  PAUSED:    'bg-yellow-100 text-yellow-700',
  CANCELLED: 'bg-red-100 text-red-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
}

export const KIT_STATUS_COLORS = {
  DRAFT:     'bg-gray-100 text-gray-600',
  ACTIVE:    'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
}

export const KIT_STATUS_LABELS = {
  DRAFT:     'Borrador',
  ACTIVE:    'Activo',
  COMPLETED: 'Completado',
  CANCELLED: 'Cancelado',
}

export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('es-MX', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('es-MX', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}
