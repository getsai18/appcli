import api from './axios'

export const kitApi = {
  getAll:       (params)   => api.get('/kits', { params }),
  getById:      (id)       => api.get(`/kits/${id}`),
  getByTeam:    (teamId, params) => api.get(`/kits/team/${teamId}`, { params }),
  create:       (data)     => api.post('/kits', data),
  update:       (id, data) => api.put(`/kits/${id}`, data),
  remove:       (id)       => api.delete(`/kits/${id}`),
}
