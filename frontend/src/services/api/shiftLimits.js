import api from './axios';

export const shiftLimitsAPI = {
  getAll: (params) => api.get('/shift-limits', { params }),
  getForEmployee: (employeeId) => api.get(`/shift-limits/employee/${employeeId}`),
  getGlobal: () => api.get('/shift-limits/global'),
  get: (id) => api.get(`/shift-limits/${id}`),
  create: (data) => api.post('/shift-limits', data),
  update: (id, data) => api.put(`/shift-limits/${id}`, data),
  delete: (id) => api.delete(`/shift-limits/${id}`),
};