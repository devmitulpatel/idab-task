import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import EmployeesList from './EmployeesList';
import { employeesAPI } from '../../services/api/employees';
import { createMockEmployee } from '../../test/utils';

// Mock the employees API
vi.mock('../../services/api/employees', () => ({
  employeesAPI: {
    getAll: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock window.confirm
global.window.confirm = vi.fn();

describe('EmployeesList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.confirm.mockReturnValue(true);
  });

  const renderEmployeesList = () => {
    return render(
      <BrowserRouter>
        <EmployeesList />
      </BrowserRouter>
    );
  };

  describe('Data fetching', () => {
    it('should display loading state initially', () => {
      employeesAPI.getAll.mockImplementation(() => new Promise(() => {})); // Never resolves

      renderEmployeesList();

      expect(screen.getByText('Loading employees...')).toBeInTheDocument();
    });

    it('should fetch and display employees', async () => {
      const mockEmployees = [
        createMockEmployee({ id: 1, name: 'John Doe' }),
        createMockEmployee({ id: 2, name: 'Jane Smith' }),
      ];

      employeesAPI.getAll.mockResolvedValueOnce({
        data: {
          data: mockEmployees,
        meta: {
          current_page: 1,
          per_page: 10,
          total: 2,
          last_page: 1,
        },
      },
      });

      renderEmployeesList();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      });

      expect(employeesAPI.getAll).toHaveBeenCalledWith({
        per_page: 10,
        page: 1,
      });
    });

    it('should display error message on fetch failure', async () => {
      employeesAPI.getAll.mockRejectedValueOnce(new Error('Network error'));

      renderEmployeesList();

      await waitFor(() => {
        expect(screen.getByText('Failed to fetch employees')).toBeInTheDocument();
      });
    });

    it('should handle empty employee list', async () => {
      employeesAPI.getAll.mockResolvedValueOnce({
        data: {
          data: [],
          meta: {
            current_page: 1,
            per_page: 10,
            total: 0,
            last_page: 1,
          },
        },
      });

      renderEmployeesList();

      await waitFor(() => {
        expect(screen.queryByText('Loading employees...')).not.toBeInTheDocument();
      });

      // Should not have any employee rows
      const table = screen.getByRole('table');
      expect(table).toBeInTheDocument();
    });
  });

  describe('Employee actions', () => {
    it('should open form when create button is clicked', async () => {
      employeesAPI.getAll.mockResolvedValueOnce({
        data: { data: [], meta: { current_page: 1, per_page: 10, total: 0, last_page: 1 } },
      });

      renderEmployeesList();

      await waitFor(() => {
        expect(screen.queryByText('Loading employees...')).not.toBeInTheDocument();
      });

      const createButton = screen.getByRole('button', { name: /create employee/i });
      await userEvent.click(createButton);

      await waitFor(() => {
        expect(screen.getByText('Create Employee')).toBeInTheDocument();
      });
    });

    it('should open form with employee data when edit is clicked', async () => {
      const user = userEvent.setup();
      const mockEmployee = createMockEmployee({ id: 1, name: 'John Doe' });

      employeesAPI.getAll.mockResolvedValueOnce({
        data: {
          data: [mockEmployee],
          meta: { current_page: 1, per_page: 10, total: 1, last_page: 1 },
        },
      });

      renderEmployeesList();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      await user.click(editButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Edit Employee')).toBeInTheDocument();
        expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
      });
    });

    it('should toggle employee status when activate/deactivate is clicked', async () => {
      const user = userEvent.setup();
      const mockEmployee = createMockEmployee({ id: 1, status: 'Active' });

      employeesAPI.getAll.mockResolvedValueOnce({
        data: {
          data: [mockEmployee],
          meta: { current_page: 1, per_page: 10, total: 1, last_page: 1 },
        },
      });

      employeesAPI.update.mockResolvedValueOnce({ data: { ...mockEmployee, status: 'Inactive' } });
      employeesAPI.getAll.mockResolvedValueOnce({
        data: {
          data: [{ ...mockEmployee, status: 'Inactive' }],
          meta: { current_page: 1, per_page: 10, total: 1, last_page: 1 },
        },
      });

      renderEmployeesList();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      const deactivateButtons = screen.getAllByRole('button', { name: /deactivate/i });
      await user.click(deactivateButtons[0]);

      expect(window.confirm).toHaveBeenCalledWith(
        expect.stringContaining('deactivate')
      );

      await waitFor(() => {
        expect(employeesAPI.update).toHaveBeenCalledWith(1, { status: 'Inactive' });
      });
    });

    it('should not toggle status if confirm is cancelled', async () => {
      const user = userEvent.setup();
      window.confirm.mockReturnValue(false);
      const mockEmployee = createMockEmployee({ id: 1, status: 'Active' });

      employeesAPI.getAll.mockResolvedValueOnce({
        data: {
          data: [mockEmployee],
          meta: { current_page: 1, per_page: 10, total: 1, last_page: 1 },
        },
      });

      renderEmployeesList();

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });

      const deactivateButtons = screen.getAllByRole('button', { name: /deactivate/i });
      await user.click(deactivateButtons[0]);

      expect(employeesAPI.update).not.toHaveBeenCalled();
    });
  });

  describe('Pagination', () => {
    it('should display pagination controls when multiple pages exist', async () => {
      employeesAPI.getAll.mockResolvedValueOnce({
        data: {
          data: [createMockEmployee()],
          meta: {
            current_page: 1,
            per_page: 10,
            total: 25,
            last_page: 3,
          },
        },
      });

      renderEmployeesList();

      await waitFor(() => {
        expect(screen.getByTitle('First page')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
      });
    });

    it('should change page when page button is clicked', async () => {
      const user = userEvent.setup();

      employeesAPI.getAll
        .mockResolvedValueOnce({
          data: {
            data: [createMockEmployee({ id: 1 })],
            meta: { current_page: 1, per_page: 10, total: 20, last_page: 2 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: [createMockEmployee({ id: 2 })],
            meta: { current_page: 2, per_page: 10, total: 20, last_page: 2 },
          },
        });

      renderEmployeesList();

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
      });

      const nextButton = screen.getByRole('button', { name: /next/i });
      await user.click(nextButton);

      await waitFor(() => {
        expect(employeesAPI.getAll).toHaveBeenCalledWith({
          per_page: 10,
          page: 2,
        });
      });
    });

    it('should change items per page', async () => {
      const user = userEvent.setup();

      employeesAPI.getAll
        .mockResolvedValueOnce({
          data: {
            data: [],
            meta: { current_page: 1, per_page: 10, total: 0, last_page: 1 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: [],
            meta: { current_page: 1, per_page: 25, total: 0, last_page: 1 },
          },
        });

      renderEmployeesList();

      await waitFor(() => {
        expect(screen.queryByText('Loading employees...')).not.toBeInTheDocument();
      });

      // The select doesn't have a proper label association, so find it by its current value
      const perPageSelect = screen.getByDisplayValue('10');
      await user.selectOptions(perPageSelect, '25');

      await waitFor(() => {
        expect(employeesAPI.getAll).toHaveBeenCalledWith({
          per_page: 25,
          page: 1,
        });
      });
    });
  });

  describe('Employee display', () => {
    it('should display employee information correctly', async () => {
      const mockEmployee = createMockEmployee({
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        role: 'Supervisor',
        status: 'Active',
      });

      employeesAPI.getAll.mockResolvedValueOnce({
        data: {
          data: [mockEmployee],
          meta: { current_page: 1, per_page: 10, total: 1, last_page: 1 },
        },
      });

      renderEmployeesList();

      // Wait for loading to finish first
      await waitFor(() => {
        expect(screen.queryByText('Loading employees...')).not.toBeInTheDocument();
      }, { timeout: 3000 });

      // Then check for employee data
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('john@example.com')).toBeInTheDocument();
        expect(screen.getByText('Supervisor')).toBeInTheDocument();
        expect(screen.getByText('Active')).toBeInTheDocument();
      }, { timeout: 3000 });
    });

    it('should display status badge with correct styling', async () => {
      const activeEmployee = createMockEmployee({ status: 'Active' });
      const inactiveEmployee = createMockEmployee({ id: 2, status: 'Inactive' });

      employeesAPI.getAll.mockResolvedValueOnce({
        data: {
          data: [activeEmployee, inactiveEmployee],
          meta: { current_page: 1, per_page: 10, total: 2, last_page: 1 },
        },
      });

      renderEmployeesList();

      await waitFor(() => {
        const activeStatus = screen.getAllByText('Active')[0];
        const inactiveStatus = screen.getByText('Inactive');

        expect(activeStatus).toHaveClass('bg-green-100', 'text-green-800');
        expect(inactiveStatus).toHaveClass('bg-red-100', 'text-red-800');
      });
    });
  });
});
