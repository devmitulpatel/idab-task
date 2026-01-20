import { describe, it, expect, vi } from 'vitest';
import { rotaAPI } from './rota';
import api from './axios';

// Mock the axios instance
vi.mock('./axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('rotaAPI', () => {
  describe('getAll', () => {
    it('should call api.get with correct endpoint and params', () => {
      const params = { date: '2024-01-15' };

      rotaAPI.getAll(params);

      expect(api.get).toHaveBeenCalledWith('/rota', { params });
    });
  });

  describe('create', () => {
    it('should call api.post with correct endpoint and data', () => {
      const rotaData = {
        employee_id: 1,
        shift_id: 1,
      };

      rotaAPI.create(rotaData);

      expect(api.post).toHaveBeenCalledWith('/rota', rotaData);
    });
  });

  describe('update', () => {
    it('should call api.put with correct endpoint and data', () => {
      const id = 1;
      const rotaData = {
        employee_id: 2,
        shift_id: 1,
      };

      rotaAPI.update(id, rotaData);

      expect(api.put).toHaveBeenCalledWith(`/rota/${id}`, rotaData);
    });
  });

  describe('delete', () => {
    it('should call api.delete with correct endpoint', () => {
      const id = 1;

      rotaAPI.delete(id);

      expect(api.delete).toHaveBeenCalledWith(`/rota/${id}`);
    });
  });
});
