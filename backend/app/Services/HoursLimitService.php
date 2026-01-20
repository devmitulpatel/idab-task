<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\EmployeeHoursLimit;
use App\Models\Rota;
use App\Models\Shift;
use Carbon\Carbon;

class HoursLimitService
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
                    'current_hours' => $check['current_hours'],
                    'new_hours' => $check['new_hours'],
                    'total_hours' => $check['total_hours'],
                    'limit' => $check['limit'],
                    'message' => $this->getViolationMessage($limitType, $check['current_hours'], $check['new_hours'], $check['total_hours'], $check['limit']),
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
                'current_hours' => 0,
                'new_hours' => 0,
                'total_hours' => 0,
                'limit' => null,
                'limit_type' => $limitType,
            ];
        }

        $currentHours = $this->getCurrentHours($employee, $limitType, $shift, $excludeRotaId);
        $newShiftHours = $this->calculateShiftHours($shift);
        $totalHours = $currentHours + $newShiftHours;

        return [
            'exceeds' => $totalHours > $limit,
            'current_hours' => $currentHours,
            'new_hours' => $newShiftHours,
            'total_hours' => $totalHours,
            'limit' => $limit,
            'limit_type' => $limitType,
        ];
    }

    /**
     * Get current hours for an employee based on limit type.
     *
     * @param Employee $employee
     * @param string $limitType
     * @param Shift $shift
     * @param int|null $excludeRotaId
     * @return float
     */
    public function getCurrentHours(Employee $employee, string $limitType, Shift $shift, ?int $excludeRotaId = null): float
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
                // All hours ever assigned
                $rotas = $query->get();
                return $this->calculateTotalHours($rotas);

            case 'year':
                // Hours in the same year
                $yearStart = $shiftDate->copy()->startOfYear();
                $yearEnd = $shiftDate->copy()->endOfYear();
                $rotas = $query->whereHas('shift', function ($q) use ($yearStart, $yearEnd) {
                    $q->whereBetween('date', [$yearStart->format('Y-m-d'), $yearEnd->format('Y-m-d')]);
                })->get();
                return $this->calculateTotalHours($rotas);

            case 'month':
                // Hours in the same month
                $monthStart = $shiftDate->copy()->startOfMonth();
                $monthEnd = $shiftDate->copy()->endOfMonth();
                $rotas = $query->whereHas('shift', function ($q) use ($monthStart, $monthEnd) {
                    $q->whereBetween('date', [$monthStart->format('Y-m-d'), $monthEnd->format('Y-m-d')]);
                })->get();
                return $this->calculateTotalHours($rotas);

            case 'week':
                // Hours in the same week
                $weekStart = $shiftDate->copy()->startOfWeek(); // Monday
                $weekEnd = $weekStart->copy()->endOfWeek(); // Sunday
                $rotas = $query->whereHas('shift', function ($q) use ($weekStart, $weekEnd) {
                    $q->whereBetween('date', [$weekStart->format('Y-m-d'), $weekEnd->format('Y-m-d')]);
                })->get();
                return $this->calculateTotalHours($rotas);

            case 'day':
                // Hours on the same day
                $rotas = $query->whereHas('shift', function ($q) use ($shiftDate) {
                    $q->whereDate('date', $shiftDate->format('Y-m-d'));
                })->get();
                return $this->calculateTotalHours($rotas);

            default:
                return 0;
        }
    }

    /**
     * Calculate total hours from a collection of rotas.
     *
     * @param \Illuminate\Database\Eloquent\Collection $rotas
     * @return float
     */
    private function calculateTotalHours($rotas): float
    {
        $totalHours = 0;
        foreach ($rotas as $rota) {
            if ($rota->shift) {
                $totalHours += $this->calculateShiftHours($rota->shift);
            }
        }
        return $totalHours;
    }

    /**
     * Calculate hours for a shift.
     *
     * @param Shift $shift
     * @return float
     */
    private function calculateShiftHours(Shift $shift): float
    {
        $startTime = Carbon::parse($shift->date->format('Y-m-d') . ' ' . $shift->start_time);
        $endTime = Carbon::parse($shift->date->format('Y-m-d') . ' ' . $shift->end_time);

        // Handle end time that crosses midnight
        if ($endTime <= $startTime) {
            $endTime->addDay();
        }

        // Calculate difference in minutes for precision, then convert to hours (decimal)
        // This ensures we get accurate decimal hours (e.g., 8.5 hours instead of 8 or 9)
        $minutes = $startTime->diffInMinutes($endTime, true);
        return round($minutes / 60, 2); // Round to 2 decimal places
    }

    /**
     * Get effective limit for an employee (employee-specific override or global default).
     *
     * @param Employee $employee
     * @param string $limitType
     * @return float|null
     */
    public function getEffectiveLimit(Employee $employee, string $limitType): ?float
    {
        return EmployeeHoursLimit::getEffectiveLimit($employee, $limitType);
    }

    /**
     * Get violation message for a limit type.
     *
     * @param string $limitType
     * @param float $currentHours
     * @param float $newHours
     * @param float $totalHours
     * @param float $limit
     * @return string
     */
    private function getViolationMessage(string $limitType, float $currentHours, float $newHours, float $totalHours, float $limit): string
    {
        $typeLabels = [
            'total' => 'Total',
            'year' => 'Annual',
            'month' => 'Monthly',
            'week' => 'Weekly',
            'day' => 'Daily',
        ];

        $label = $typeLabels[$limitType] ?? ucfirst($limitType);

        return sprintf(
            '%s hours limit exceeded: Current: %.2f hours, New: %.2f hours, Total: %.2f hours, Limit: %.2f hours',
            $label,
            $currentHours,
            $newHours,
            $totalHours,
            $limit
        );
    }
}
