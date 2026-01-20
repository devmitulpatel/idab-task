<?php

namespace App\Services;

use App\Models\Employee;

class EmployeeService
{
    /**
     * Get employees with shift counts.
     *
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getEmployeesWithShiftCounts()
    {
        return Employee::withCount('rotas')->get();
    }

    /**
     * Check if employee is active.
     *
     * @param Employee $employee
     * @return bool
     */
    public function isEmployeeActive(Employee $employee): bool
    {
        return $employee->status === 'Active';
    }
}