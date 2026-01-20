import api from './axios';

export const rotaAPI = {
  getAll: (params) => api.get('/rota', { params }),
  create: (data) => api.post('/rota', data),
  update: (id, data) => api.put(`/rota/${id}`, data),
  delete: (id) => api.delete(`/rota/${id}`),
};
