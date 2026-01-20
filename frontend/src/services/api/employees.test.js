import { describe, it, expect, vi } from 'vitest';
import { employeesAPI } from './employees';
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

describe('employeesAPI', () => {
  describe('getAll', () => {
    it('should call api.get with correct endpoint and params', () => {
      const params = { per_page: 10, page: 1 };

      employeesAPI.getAll(params);

      expect(api.get).toHaveBeenCalledWith('/employees', { params });
    });

    it('should call api.get without params when none provided', () => {
      employeesAPI.getAll();

      expect(api.get).toHaveBeenCalledWith('/employees', { params: undefined });
    });
  });

  describe('get', () => {
    it('should call api.get with correct endpoint', () => {
      const id = 1;

      employeesAPI.get(id);

      expect(api.get).toHaveBeenCalledWith(`/employees/${id}`);
    });
  });

  describe('create', () => {
    it('should call api.post with correct endpoint and data', () => {
      const employeeData = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'Staff',
        status: 'Active',
      };

      employeesAPI.create(employeeData);

      expect(api.post).toHaveBeenCalledWith('/employees', employeeData);
    });
  });

  describe('update', () => {
    it('should call api.put with correct endpoint and data', () => {
      const id = 1;
      const employeeData = {
        name: 'Jane Doe',
        status: 'Inactive',
      };

      employeesAPI.update(id, employeeData);

      expect(api.put).toHaveBeenCalledWith(`/employees/${id}`, employeeData);
    });
  });

  describe('delete', () => {
    it('should call api.delete with correct endpoint', () => {
      const id = 1;

      employeesAPI.delete(id);

      expect(api.delete).toHaveBeenCalledWith(`/employees/${id}`);
    });
  });
});
