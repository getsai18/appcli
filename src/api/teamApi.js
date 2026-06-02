import api from './axios'

export const teamApi = {
  getAll:   (params) => api.get('/teams', { params }),
  getById:  (id)     => api.get(`/teams/${id}`),
  create:   (data)   => api.post('/teams', data),
  update:   (id, data) => api.put(`/teams/${id}`, data),
  remove:   (id)     => api.delete(`/teams/${id}`),
}
