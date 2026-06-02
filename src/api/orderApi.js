import api from './axios'

export const orderApi = {
  getAll:     (params)   => api.get('/orders', { params }),
  getById:    (id)       => api.get(`/orders/${id}`),
  getByTeam:  (teamId, params) => api.get(`/orders/team/${teamId}`, { params }),
  create:     (data)     => api.post('/orders', data),
  update:     (id, data) => api.put(`/orders/${id}`, data),
  advanceStage: (id)     => api.post(`/orders/${id}/advance-stage`),
  changeStatus: (id, status) => api.patch(`/orders/${id}/status`, null, { params: { status } }),
  updateActivityStatus: (orderId, oaId, data) =>
    api.patch(`/orders/${orderId}/activities/${oaId}/status`, data),
  remove: (id) => api.delete(`/orders/${id}`),
  stageApi: {
    preproduction: {
      getAll: (params) => api.get('/preproduction/orders', { params }),
      advance: (id)    => api.post(`/preproduction/orders/${id}/advance`),
      updateActivity: (orderId, oaId, data) =>
        api.patch(`/preproduction/orders/${orderId}/activities/${oaId}/status`, data),
    },
    production: {
      getAll: (params) => api.get('/production/orders', { params }),
      advance: (id)    => api.post(`/production/orders/${id}/advance`),
      updateActivity: (orderId, oaId, data) =>
        api.patch(`/production/orders/${orderId}/activities/${oaId}/status`, data),
    },
    postproduction: {
      getAll: (params) => api.get('/postproduction/orders', { params }),
      complete: (id)   => api.post(`/postproduction/orders/${id}/complete`),
      updateActivity: (orderId, oaId, data) =>
        api.patch(`/postproduction/orders/${orderId}/activities/${oaId}/status`, data),
    },
  },
}
