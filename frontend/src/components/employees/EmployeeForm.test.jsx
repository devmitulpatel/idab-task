import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EmployeeForm from './EmployeeForm';
import { employeesAPI } from '../../services/api/employees';
import { createMockEmployee } from '../../test/utils';

// Mock the employees API
vi.mock('../../services/api/employees', () => ({
  employeesAPI: {
    create: vi.fn(),
    update: vi.fn(),
  },
}));

describe('EmployeeForm', () => {
  const mockOnClose = vi.fn();
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Create mode', () => {
    it('should render form with empty fields', () => {
      render(<EmployeeForm onClose={mockOnClose} onSuccess={mockOnSuccess} />);

      expect(screen.getByText('Create Employee')).toBeInTheDocument();
      const nameInput = screen.getByRole('textbox', { name: /name/i });
      const emailInput = screen.getByRole('textbox', { name: /email/i });
      const roleSelect = screen.getByRole('combobox', { name: /role/i });
      const statusSelect = screen.getByRole('combobox', { name: /status/i });
      
      expect(nameInput).toHaveValue('');
      expect(emailInput).toHaveValue('');
      expect(roleSelect).toHaveValue('Staff');
      expect(statusSelect).toHaveValue('Active');
    });

    it('should create employee with valid data', async () => {
      const user = userEvent.setup();
      const mockEmployee = createMockEmployee();
      employeesAPI.create.mockResolvedValueOnce({ data: mockEmployee });

      render(<EmployeeForm onClose={mockOnClose} onSuccess={mockOnSuccess} />);

      const nameInput = screen.getByRole('textbox', { name: /name/i });
      const emailInput = screen.getByRole('textbox', { name: /email/i });
      const submitButton = screen.getByRole('button', { name: /create/i });

      await user.type(nameInput, 'John Doe');
      await user.type(emailInput, 'john@example.com');
      await user.click(submitButton);

      await waitFor(() => {
        expect(employeesAPI.create).toHaveBeenCalledWith({
          name: 'John Doe',
          email: 'john@example.com',
          role: 'Staff',
          status: 'Active',
        });
      });

      await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalled();
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('should validate required fields', async () => {
      const user = userEvent.setup();
      render(<EmployeeForm onClose={mockOnClose} onSuccess={mockOnSuccess} />);

      const submitButton = screen.getByRole('button', { name: /create/i });
      await user.click(submitButton);

      const nameInput = screen.getByRole('textbox', { name: /name/i });
      const emailInput = screen.getByRole('textbox', { name: /email/i });

      expect(nameInput).toBeInvalid();
      expect(emailInput).toBeInvalid();
      expect(employeesAPI.create).not.toHaveBeenCalled();
    });

    it('should display error message on create failure', async () => {
      const user = userEvent.setup();
      const errorMessage = 'Email already exists';
      employeesAPI.create.mockRejectedValueOnce({
        response: {
          data: {
            message: errorMessage,
          },
        },
      });

      render(<EmployeeForm onClose={mockOnClose} onSuccess={mockOnSuccess} />);

      const nameInput = screen.getByRole('textbox', { name: /name/i });
      const emailInput = screen.getByRole('textbox', { name: /email/i });
      const submitButton = screen.getByRole('button', { name: /create/i });

      await user.type(nameInput, 'John Doe');
      await user.type(emailInput, 'john@example.com');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });

      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should display validation errors from response', async () => {
      const user = userEvent.setup();
      employeesAPI.create.mockRejectedValueOnce({
        response: {
          data: {
            errors: {
              email: ['The email has already been taken.'],
              name: ['The name field is required.'],
            },
          },
        },
      });

      render(<EmployeeForm onClose={mockOnClose} onSuccess={mockOnSuccess} />);

      const emailInput = screen.getByRole('textbox', { name: /email/i });
      const submitButton = screen.getByRole('button', { name: /create/i });

      await user.type(emailInput, 'john@example.com');
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(/the email has already been taken/i)
        ).toBeInTheDocument();
      });
    });
  });

  describe('Edit mode', () => {
    it('should render form with employee data', () => {
      const employee = createMockEmployee({ name: 'Jane Doe', email: 'jane@example.com', role: 'Supervisor' });

      render(
        <EmployeeForm employee={employee} onClose={mockOnClose} onSuccess={mockOnSuccess} />
      );

      expect(screen.getByText('Edit Employee')).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /name/i })).toHaveValue('Jane Doe');
      expect(screen.getByRole('textbox', { name: /email/i })).toHaveValue('jane@example.com');
      expect(screen.getByRole('combobox', { name: /role/i })).toHaveValue('Supervisor');
    });

    it('should disable email field in edit mode', () => {
      const employee = createMockEmployee();

      render(
        <EmployeeForm employee={employee} onClose={mockOnClose} onSuccess={mockOnSuccess} />
      );

      const emailInput = screen.getByRole('textbox', { name: /email/i });
      expect(emailInput).toBeDisabled();
    });

    it('should update employee with valid data', async () => {
      const user = userEvent.setup();
      const employee = createMockEmployee({ id: 1, name: 'John Doe' });
      employeesAPI.update.mockResolvedValueOnce({ data: employee });

      render(
        <EmployeeForm employee={employee} onClose={mockOnClose} onSuccess={mockOnSuccess} />
      );

      const nameInput = screen.getByRole('textbox', { name: /name/i });
      const roleSelect = screen.getByRole('combobox', { name: /role/i });
      const submitButton = screen.getByRole('button', { name: /update/i });

      await user.clear(nameInput);
      await user.type(nameInput, 'Jane Doe');
      await user.selectOptions(roleSelect, 'Supervisor');
      await user.click(submitButton);

      await waitFor(() => {
        expect(employeesAPI.update).toHaveBeenCalledWith(employee.id, {
          name: 'Jane Doe',
          email: employee.email,
          role: 'Supervisor',
          status: 'Active',
        });
      });

      await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalled();
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('should display error message on update failure', async () => {
      const user = userEvent.setup();
      const employee = createMockEmployee();
      const errorMessage = 'Update failed';
      employeesAPI.update.mockRejectedValueOnce({
        response: {
          data: {
            message: errorMessage,
          },
        },
      });

      render(
        <EmployeeForm employee={employee} onClose={mockOnClose} onSuccess={mockOnSuccess} />
      );

      const submitButton = screen.getByRole('button', { name: /update/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
      });
    });
  });

  describe('Form interactions', () => {
    it('should close form when cancel button is clicked', async () => {
      const user = userEvent.setup();
      render(<EmployeeForm onClose={mockOnClose} onSuccess={mockOnSuccess} />);

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      expect(mockOnClose).toHaveBeenCalled();
      expect(employeesAPI.create).not.toHaveBeenCalled();
    });

    it('should disable submit button while loading', async () => {
      const user = userEvent.setup();
      let resolveCreate;
      const createPromise = new Promise((resolve) => {
        resolveCreate = resolve;
      });
      employeesAPI.create.mockReturnValueOnce(createPromise);

      render(<EmployeeForm onClose={mockOnClose} onSuccess={mockOnSuccess} />);

      const nameInput = screen.getByRole('textbox', { name: /name/i });
      const emailInput = screen.getByRole('textbox', { name: /email/i });
      const submitButton = screen.getByRole('button', { name: /create/i });

      await user.type(nameInput, 'John Doe');
      await user.type(emailInput, 'john@example.com');
      await user.click(submitButton);

      await waitFor(() => {
        expect(submitButton).toBeDisabled();
        expect(screen.getByText(/saving/i)).toBeInTheDocument();
      });

      resolveCreate({ data: createMockEmployee() });
    });

    it('should allow selecting different role options', async () => {
      const user = userEvent.setup();
      render(<EmployeeForm onClose={mockOnClose} onSuccess={mockOnSuccess} />);

      const roleSelect = screen.getByRole('combobox', { name: /role/i });
      await user.selectOptions(roleSelect, 'Supervisor');

      expect(roleSelect).toHaveValue('Supervisor');
    });

    it('should allow selecting different status options', async () => {
      const user = userEvent.setup();
      render(<EmployeeForm onClose={mockOnClose} onSuccess={mockOnSuccess} />);

      const statusSelect = screen.getByRole('combobox', { name: /status/i });
      await user.selectOptions(statusSelect, 'Inactive');

      expect(statusSelect).toHaveValue('Inactive');
    });
  });
});
