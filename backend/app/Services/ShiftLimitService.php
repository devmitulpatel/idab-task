<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\EmployeeShiftLimit;
use App\Models\Rota;
use App\Models\Shift;
use Carbon\Carbon;

class ShiftLimitService
{
    /**
     * Check all enabled limit types for the employee.
     *
     * @param Employee $employee
     * @param Shift $shift
     * @param int|null $excludeRotaId
     * @return array
     */
    public function checkAllLimits(Employee $employee, Shift $shift, ?int $excludeRotaId = null): array
    {
        $violations = [];
        $details = [];
        $limitTypes = ['total', 'year', 'month', 'week', 'day'];

        foreach ($limitTypes as $limitType) {
            $check = $this->checkLimit($employee, $shift, $limitType, $excludeRotaId);
            $details[] = $check;

            if ($check['exceeds']) {
                $violations[] = [
                    'limit_type' => $limitType,
                    'current_count' => $check['current_count'],
                    'limit' => $check['limit'],
                    'message' => $this->getViolationMessage($limitType, $check['current_count'], $check['limit']),
                ];
            }
        }

        return [
            'passed' => empty($violations),
            'violations' => $violations,
            'details' => $details,
        ];
    }

    /**
     * Check specific limit type for an employee.
     *
     * @param Employee $employee
     * @param Shift $shift
     * @param string $limitType
     * @param int|null $excludeRotaId
     * @return array
     */
    public function checkLimit(Employee $employee, Shift $shift, string $limitType, ?int $excludeRotaId = null): array
    {
        $limit = $this->getEffectiveLimit($employee, $limitType);

        // If no limit is configured, pass the check
        if ($limit === null) {
            return [
                'exceeds' => false,
                'current_count' => 0,
                'limit' => null,
                'limit_type' => $limitType,
            ];
        }

        $currentCount = $this->getCurrentShiftCount($employee, $limitType, $shift, $excludeRotaId);
        $newCount = $currentCount + 1; // Adding the new shift

        return [
            'exceeds' => $newCount > $limit,
            'current_count' => $currentCount,
            'new_count' => $newCount,
            'limit' => $limit,
            'limit_type' => $limitType,
        ];
    }

    /**
     * Get current shift count for an employee based on limit type.
     *
     * @param Employee $employee
     * @param string $limitType
     * @param Shift $shift
     * @param int|null $excludeRotaId
     * @return int
     */
    public function getCurrentShiftCount(Employee $employee, string $limitType, Shift $shift, ?int $excludeRotaId = null): int
    {
        $shiftDate = Carbon::parse($shift->date);
        
        $query = Rota::where('employee_id', $employee->id)
            ->whereHas('shift')
            ->with('shift');

        // Exclude current rota when updating
        if ($excludeRotaId) {
            $query->where('id', '!=', $excludeRotaId);
        }

        switch ($limitType) {
            case 'total':
                // All shifts ever assigned
                return $query->count();

            case 'year':
                // Shifts in the same year
                $yearStart = $shiftDate->copy()->startOfYear();
                $yearEnd = $shiftDate->copy()->endOfYear();
                return $query->whereHas('shift', function ($q) use ($yearStart, $yearEnd) {
                    $q->whereBetween('date', [$yearStart->format('Y-m-d'), $yearEnd->format('Y-m-d')]);
                })->count();

            case 'month':
                // Shifts in the same month
                $monthStart = $shiftDate->copy()->startOfMonth();
                $monthEnd = $shiftDate->copy()->endOfMonth();
                return $query->whereHas('shift', function ($q) use ($monthStart, $monthEnd) {
                    $q->whereBetween('date', [$monthStart->format('Y-m-d'), $monthEnd->format('Y-m-d')]);
                })->count();

            case 'week':
                // Shifts in the same week
                $weekStart = $shiftDate->copy()->startOfWeek(); // Monday
                $weekEnd = $weekStart->copy()->endOfWeek(); // Sunday
                return $query->whereHas('shift', function ($q) use ($weekStart, $weekEnd) {
                    $q->whereBetween('date', [$weekStart->format('Y-m-d'), $weekEnd->format('Y-m-d')]);
                })->count();

            case 'day':
                // Shifts on the same day
                return $query->whereHas('shift', function ($q) use ($shiftDate) {
                    $q->whereDate('date', $shiftDate->format('Y-m-d'));
                })->count();

            default:
                return 0;
        }
    }

    /**
     * Get effective limit for an employee (employee-specific override or global default).
     *
     * @param Employee $employee
     * @param string $limitType
     * @return int|null
     */
    public function getEffectiveLimit(Employee $employee, string $limitType): ?int
    {
        return EmployeeShiftLimit::getEffectiveLimit($employee, $limitType);
    }

    /**
     * Get violation message for a limit type.
     *
     * @param string $limitType
     * @param int $currentCount
     * @param int $limit
     * @return string
     */
    private function getViolationMessage(string $limitType, int $currentCount, int $limit): string
    {
        $typeLabels = [
            'total' => 'Total',
            'year' => 'Annual',
            'month' => 'Monthly',
            'week' => 'Weekly',
            'day' => 'Daily',
        ];

        $label = $typeLabels[$limitType] ?? ucfirst($limitType);
        $newCount = $currentCount + 1;

        return "{$label} shift limit exceeded: {$newCount}/{$limit} shifts";
    }
}