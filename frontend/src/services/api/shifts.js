import api from './axios';

export const shiftsAPI = {
  getAll: (params) => api.get('/shifts', { params }),
  get: (id) => api.get(`/shifts/${id}`),
  create: (data) => api.post('/shifts', data),
  update: (id, data) => api.put(`/shifts/${id}`, data),
  delete: (id) => api.delete(`/shifts/${id}`),
};
