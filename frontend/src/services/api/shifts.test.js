import { describe, it, expect, vi } from 'vitest';
import { shiftsAPI } from './shifts';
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

describe('shiftsAPI', () => {
  describe('getAll', () => {
    it('should call api.get with correct endpoint and params', () => {
      const params = { per_page: 10, page: 1 };

      shiftsAPI.getAll(params);

      expect(api.get).toHaveBeenCalledWith('/shifts', { params });
    });
  });

  describe('get', () => {
    it('should call api.get with correct endpoint', () => {
      const id = 1;

      shiftsAPI.get(id);

      expect(api.get).toHaveBeenCalledWith(`/shifts/${id}`);
    });
  });

  describe('create', () => {
    it('should call api.post with correct endpoint and data', () => {
      const shiftData = {
        title: 'Morning Shift',
        date: '2024-01-15',
        start_time: '09:00',
        end_time: '17:00',
      };

      shiftsAPI.create(shiftData);

      expect(api.post).toHaveBeenCalledWith('/shifts', shiftData);
    });
  });

  describe('update', () => {
    it('should call api.put with correct endpoint and data', () => {
      const id = 1;
      const shiftData = {
        title: 'Evening Shift',
      };

      shiftsAPI.update(id, shiftData);

      expect(api.put).toHaveBeenCalledWith(`/shifts/${id}`, shiftData);
    });
  });

  describe('delete', () => {
    it('should call api.delete with correct endpoint', () => {
      const id = 1;

      shiftsAPI.delete(id);

      expect(api.delete).toHaveBeenCalledWith(`/shifts/${id}`);
    });
  });
});
