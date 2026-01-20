import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { authAPI } from './services/api/auth';
import { createMockUser } from './test/utils';

// Mock the auth API
vi.mock('./services/api/auth', () => ({
  authAPI: {
    user: vi.fn(),
  },
}));

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    // Mock window.location
    delete window.location;
    window.location = { pathname: '/', href: '/' };
  });

  it('should render login page by default for unauthenticated users', async () => {
    authAPI.user.mockResolvedValueOnce({ data: null });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/sign in to rota management/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should redirect to login when accessing protected route without auth', async () => {
    authAPI.user.mockResolvedValueOnce({ data: null });
    
    // Mock window.location.pathname
    Object.defineProperty(window, 'location', {
      value: { pathname: '/dashboard' },
      writable: true,
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/sign in to rota management/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should render dashboard for authenticated users', async () => {
    const mockUser = createMockUser();
    authAPI.user.mockResolvedValueOnce({ data: mockUser });

    localStorage.setItem('token', 'test-token');
    localStorage.setItem('user', JSON.stringify(mockUser));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/rota management system/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should navigate to login page', async () => {
    authAPI.user.mockResolvedValueOnce({ data: null });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/sign in to rota management/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should redirect root path to dashboard', async () => {
    const mockUser = createMockUser();
    authAPI.user.mockResolvedValueOnce({ data: mockUser });

    localStorage.setItem('token', 'test-token');
    localStorage.setItem('user', JSON.stringify(mockUser));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/rota management system/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });
});
