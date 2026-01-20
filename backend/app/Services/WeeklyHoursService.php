<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\Rota;
use App\Models\Shift;
use Carbon\Carbon;

class WeeklyHoursService
{
    /**
     * Check if assigning a shift would exceed the weekly hours limit.
     *
     * @param Employee $employee
     * @param Shift $shift
     * @param int $maxHours
     * @return array ['exceeds' => bool, 'current_hours' => float, 'new_hours' => float]
     */
    public function checkWeeklyLimit(Employee $employee, Shift $shift, int $maxHours = 40): array
    {
        // Calculate the week start (Monday) for the shift's date
        $shiftDate = Carbon::parse($shift->date);
        $weekStart = $shiftDate->copy()->startOfWeek(); // Monday
        $weekEnd = $weekStart->copy()->endOfWeek(); // Sunday

        // Get all rota assignments for this employee in the week
        $weeklyRotas = Rota::where('employee_id', $employee->id)
            ->whereHas('shift', function ($query) use ($weekStart, $weekEnd) {
                $query->whereBetween('date', [$weekStart->format('Y-m-d'), $weekEnd->format('Y-m-d')]);
            })
            ->with('shift')
            ->get();

        // Calculate current hours for the week
        $currentHours = 0;
        foreach ($weeklyRotas as $rota) {
            $existingShift = $rota->shift;
            
            // Skip if this is the same shift we're trying to add (for update scenarios)
            if ($existingShift->id === $shift->id) {
                continue;
            }

            $hours = $this->calculateShiftHours($existingShift);
            $currentHours += $hours;
        }

        // Calculate hours for the new shift
        $newShiftHours = $this->calculateShiftHours($shift);
        $newTotalHours = $currentHours + $newShiftHours;

        return [
            'exceeds' => $newTotalHours > $maxHours,
            'current_hours' => $currentHours,
            'new_hours' => $newShiftHours,
            'total_hours' => $newTotalHours,
            'limit' => $maxHours,
        ];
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

        // Calculate difference in hours using Carbon (database-agnostic)
        return $startTime->diffInHours($endTime, true);
    }
}