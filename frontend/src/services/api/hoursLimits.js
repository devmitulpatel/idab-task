import api from './axios';

export const hoursLimitsAPI = {
  getAll: (params) => api.get('/hours-limits', { params }),
  getForEmployee: (employeeId) => api.get(`/hours-limits/employee/${employeeId}`),
  getGlobal: () => api.get('/hours-limits/global'),
  get: (id) => api.get(`/hours-limits/${id}`),
  create: (data) => api.post('/hours-limits', data),
  update: (id, data) => api.put(`/hours-limits/${id}`, data),
  delete: (id) => api.delete(`/hours-limits/${id}`),
};
