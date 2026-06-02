import api from './axios'

export const taskApi = {
  getByOrder:  (orderId, params) => api.get(`/tasks/order/${orderId}`, { params }),
  getById:     (id)     => api.get(`/tasks/${id}`),
  create:      (data)   => api.post('/tasks', data),
  updateStatus:(id, data) => api.patch(`/tasks/${id}/status`, data),
  remove:      (id)     => api.delete(`/tasks/${id}`),
}
