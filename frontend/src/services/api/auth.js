import api from './axios';

export const authAPI = {
  login: (email, password) => api.post('/login', { email, password }),
  register: (name, email, password, password_confirmation) => 
    api.post('/register', { name, email, password, password_confirmation }),
  logout: () => api.post('/logout'),
  user: () => api.get('/user'),
  changePassword: (oldPassword, password, password_confirmation) =>
    api.post('/change-password', { old_password: oldPassword, password, password_confirmation }),
};
