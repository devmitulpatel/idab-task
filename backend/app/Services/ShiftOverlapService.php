<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\Rota;
use App\Models\Shift;
use Carbon\Carbon;

class ShiftOverlapService
{
    /**
     * Check if an employee has overlapping shifts.
     *
     * @param Employee $employee
     * @param Shift $shift
     * @param int|null $excludeRotaId Rota ID to exclude from overlap check (useful for updates)
     * @return bool
     */
    public function checkOverlap(Employee $employee, Shift $shift, ?int $excludeRotaId = null): bool
    {
        // Get all existing rota assignments for this employee
        $query = Rota::where('employee_id', $employee->id);
        
        // Exclude the current rota if provided (for update scenarios)
        if ($excludeRotaId !== null) {
            $query->where('id', '!=', $excludeRotaId);
        }
        
        $existingRotas = $query->with('shift')->get();

        foreach ($existingRotas as $existingRota) {
            $existingShift = $existingRota->shift;

            // Skip if shift is null (e.g., if shift was deleted but rota still exists)
            if (!$existingShift || !$existingShift->date) {
                continue;
            }

            // Check if shifts are on the same date
            if ($existingShift->date->format('Y-m-d') !== $shift->date->format('Y-m-d')) {
                continue;
            }

            // Parse times for comparison
            $newStartTime = Carbon::parse($shift->date->format('Y-m-d') . ' ' . $shift->start_time);
            $newEndTime = Carbon::parse($shift->date->format('Y-m-d') . ' ' . $shift->end_time);
            
            // Handle end time that crosses midnight
            if ($newEndTime <= $newStartTime) {
                $newEndTime->addDay();
            }

            $existingStartTime = Carbon::parse($existingShift->date->format('Y-m-d') . ' ' . $existingShift->start_time);
            $existingEndTime = Carbon::parse($existingShift->date->format('Y-m-d') . ' ' . $existingShift->end_time);
            
            // Handle end time that crosses midnight
            if ($existingEndTime <= $existingStartTime) {
                $existingEndTime->addDay();
            }

            // Check for overlap: (start_time < new_end_time) AND (end_time > new_start_time)
            // Using strict inequality allows adjacent shifts (one ends exactly when another starts)
            if ($existingStartTime < $newEndTime && $existingEndTime > $newStartTime) {
                return true; // Overlap detected
            }
        }

        return false; // No overlap
    }

    /**
     * Check if a shift overlaps with any existing shift on the same date.
     *
     * @param string $date
     * @param string $startTime
     * @param string $endTime
     * @param int|null $excludeShiftId Shift ID to exclude from overlap check (useful for updates)
     * @return bool
     */
    public function checkShiftOverlap(string $date, string $startTime, string $endTime, ?int $excludeShiftId = null): bool
    {
        // Get all existing shifts on the same date (check all statuses: Scheduled, Completed, Cancelled)
        $query = Shift::whereDate('date', $date);
        
        // Exclude the current shift if provided (for update scenarios)
        if ($excludeShiftId !== null) {
            $query->where('id', '!=', $excludeShiftId);
        }
        
        $existingShifts = $query->get();

        // Parse new shift times
        $newStartTime = Carbon::parse($date . ' ' . $startTime);
        $newEndTime = Carbon::parse($date . ' ' . $endTime);
        
        // Handle end time that crosses midnight
        if ($newEndTime <= $newStartTime) {
            $newEndTime->addDay();
        }

        foreach ($existingShifts as $existingShift) {
            // Parse existing shift times
            $existingStartTime = Carbon::parse($existingShift->date->format('Y-m-d') . ' ' . $existingShift->start_time);
            $existingEndTime = Carbon::parse($existingShift->date->format('Y-m-d') . ' ' . $existingShift->end_time);
            
            // Handle end time that crosses midnight
            if ($existingEndTime <= $existingStartTime) {
                $existingEndTime->addDay();
            }

            // Check for overlap: (start_time < new_end_time) AND (end_time > new_start_time)
            // Using strict inequality allows adjacent shifts (one ends exactly when another starts)
            if ($existingStartTime < $newEndTime && $existingEndTime > $newStartTime) {
                return true; // Overlap detected
            }
        }

        return false; // No overlap
    }
}