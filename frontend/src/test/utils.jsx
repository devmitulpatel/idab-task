import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';

// Helper function to render components with all necessary providers
export const renderWithProviders = (ui, { initialAuth = null, ...options } = {}) => {
  // Mock localStorage
  const localStorageMock = (() => {
    let store = {};
    return {
      getItem: (key) => store[key] || null,
      setItem: (key, value) => {
        store[key] = value.toString();
      },
      removeItem: (key) => {
        delete store[key];
      },
      clear: () => {
        store = {};
      },
    };
  })();

  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
  });

  if (initialAuth) {
    localStorage.setItem('token', initialAuth.token || 'test-token');
    localStorage.setItem('user', JSON.stringify(initialAuth.user || {}));
  }

  const Wrapper = ({ children }) => {
    return (
      <BrowserRouter>
        <AuthProvider>{children}</AuthProvider>
      </BrowserRouter>
    );
  };

  return render(ui, { wrapper: Wrapper, ...options });
};

// Mock data factories
export const createMockUser = (overrides = {}) => ({
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
  ...overrides,
});

export const createMockEmployee = (overrides = {}) => ({
  id: 1,
  name: 'John Doe',
  email: 'john@example.com',
  role: 'Staff',
  status: 'Active',
  ...overrides,
});

export const createMockShift = (overrides = {}) => ({
  id: 1,
  title: 'Morning Shift',
  date: '2024-01-15',
  start_time: '09:00',
  end_time: '17:00',
  status: 'Scheduled',
  ...overrides,
});

export const createMockRota = (overrides = {}) => ({
  id: 1,
  employee_id: 1,
  shift_id: 1,
  employee: createMockEmployee(),
  shift: createMockShift(),
  ...overrides,
});
