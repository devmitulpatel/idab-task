import { describe, it, expect, beforeEach } from 'vitest';
import api from './axios';

describe('axios instance', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should have baseURL configured', () => {
    expect(api.defaults.baseURL).toBeDefined();
    expect(api.defaults.baseURL).toContain('/api');
  });

  it('should have headers configured', () => {
    expect(api.defaults.headers['Content-Type']).toBe('application/json');
    expect(api.defaults.headers['Accept']).toBe('application/json');
  });

  it('should have request interceptor configured', () => {
    expect(api.interceptors.request.handlers.length).toBeGreaterThan(0);
  });

  it('should have response interceptor configured', () => {
    expect(api.interceptors.response.handlers.length).toBeGreaterThan(0);
  });
});
