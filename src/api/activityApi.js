import api from './axios'

export const activityApi = {
  getAll:       (params) => api.get('/activities', { params }),
  getById:      (id)     => api.get(`/activities/${id}`),
  create:       (data)   => api.post('/activities', data),
  update:       (id, data) => api.put(`/activities/${id}`, data),
  toggleActive: (id)     => api.patch(`/activities/${id}/toggle-active`),
  remove:       (id)     => api.delete(`/activities/${id}`),
}
