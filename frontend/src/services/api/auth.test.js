import { describe, it, expect, vi } from 'vitest';
import { authAPI } from './auth';
import api from './axios';

// Mock the axios instance
vi.mock('./axios', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

describe('authAPI', () => {
  describe('login', () => {
    it('should call api.post with correct endpoint and data', () => {
      const email = 'test@example.com';
      const password = 'password123';

      authAPI.login(email, password);

      expect(api.post).toHaveBeenCalledWith('/login', { email, password });
    });
  });

  describe('register', () => {
    it('should call api.post with correct endpoint and data', () => {
      const name = 'Test User';
      const email = 'test@example.com';
      const password = 'password123';
      const password_confirmation = 'password123';

      authAPI.register(name, email, password, password_confirmation);

      expect(api.post).toHaveBeenCalledWith('/register', {
        name,
        email,
        password,
        password_confirmation,
      });
    });
  });

  describe('logout', () => {
    it('should call api.post with correct endpoint', () => {
      authAPI.logout();

      expect(api.post).toHaveBeenCalledWith('/logout');
    });
  });

  describe('user', () => {
    it('should call api.get with correct endpoint', () => {
      authAPI.user();

      expect(api.get).toHaveBeenCalledWith('/user');
    });
  });
});
