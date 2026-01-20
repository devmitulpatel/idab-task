<?php

namespace App\Console\Commands;

use App\Models\Employee;
use App\Models\Rota;
use App\Models\Shift;
use App\Services\ShiftOverlapService;
use App\Services\WeeklyHoursService;
use Carbon\Carbon;
use Illuminate\Console\Command;

class UpdateShiftStatuses extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'shifts:update-statuses 
                            {--assign : Auto-assign employees to unassigned shifts}
                            {--hours-before-assign=1 : Hours before shift starts to auto-assign (default: 1)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Update shift statuses based on current time and optionally assign employees to shifts';

    protected ShiftOverlapService $overlapService;
    protected WeeklyHoursService $hoursService;

    public function __construct(ShiftOverlapService $overlapService, WeeklyHoursService $hoursService)
    {
        parent::__construct();
        $this->overlapService = $overlapService;
        $this->hoursService = $hoursService;
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $now = Carbon::now();
        $this->info("Updating shift statuses at {$now->format('Y-m-d H:i:s')}");

        $updatedCount = 0;
        $assignedCount = 0;

        // Get all shifts that need status updates
        // Only update Scheduled or Active shifts (not Completed or Cancelled)
        $shifts = Shift::whereIn('status', ['Scheduled', 'Active'])->get();

        foreach ($shifts as $shift) {
            $shiftDateTime = $this->getShiftDateTime($shift);
            $shiftEndTime = $this->getShiftEndTime($shift);

            $oldStatus = $shift->status;
            $newStatus = null;

            // Determine new status based on current time
            if ($now >= $shiftEndTime) {
                // Shift has ended - mark as Completed
                if ($oldStatus !== 'Completed') {
                    $newStatus = 'Completed';
                }
            } elseif ($now >= $shiftDateTime) {
                // Shift has started but not ended - mark as Active
                if ($oldStatus !== 'Active') {
                    $newStatus = 'Active';
                }
            }
            // If shift hasn't started yet, keep it as Scheduled

            // Update status if needed
            if ($newStatus) {
                $shift->update(['status' => $newStatus]);
                $this->line("  Shift #{$shift->id} ({$shift->title}): {$oldStatus} → {$newStatus}");
                $updatedCount++;
            }

            // Auto-assign employees if requested
            if ($this->option('assign')) {
                $assigned = $this->autoAssignShift($shift, $now);
                if ($assigned) {
                    $assignedCount++;
                }
            }
        }

        $this->info("\nStatus updates: {$updatedCount} shifts updated");
        if ($this->option('assign')) {
            $this->info("Auto-assignments: {$assignedCount} shifts assigned to employees");
        }

        return Command::SUCCESS;
    }

    /**
     * Auto-assign employees to unassigned shifts that are starting soon or active.
     */
    protected function autoAssignShift(Shift $shift, Carbon $now): bool
    {
        // Check if shift already has employees assigned
        $hasAssignments = Rota::where('shift_id', $shift->id)->exists();
        if ($hasAssignments) {
            return false;
        }

        // Only assign to shifts that are starting soon or are active
        $shiftStartTime = $this->getShiftDateTime($shift);
        $hoursBeforeAssign = (float) $this->option('hours-before-assign');
        $assignThreshold = $shiftStartTime->copy()->subHours($hoursBeforeAssign);

        // Only assign if we're within the assignment window (before or during the shift)
        if ($now < $assignThreshold) {
            return false; // Too early to assign
        }

        // Get active employees
        $employees = Employee::where('status', 'Active')->get();

        if ($employees->isEmpty()) {
            $this->warn("  Shift #{$shift->id}: No active employees available for assignment");
            return false;
        }

        // Try to assign to an available employee
        foreach ($employees->shuffle() as $employee) {
            // Check for overlapping shifts
            if ($this->overlapService->checkOverlap($employee, $shift)) {
                continue; // Employee has overlapping shift
            }

            // Check weekly hours limit
            $hoursCheck = $this->hoursService->checkWeeklyLimit($employee, $shift);
            if ($hoursCheck['exceeds']) {
                continue; // Would exceed weekly hours limit
            }

            // Assign the employee to the shift
            Rota::create([
                'employee_id' => $employee->id,
                'shift_id' => $shift->id,
                'notes' => 'Auto-assigned by system',
            ]);

            $this->line("  Shift #{$shift->id} assigned to {$employee->name} ({$employee->email})");
            return true;
        }

        $this->warn("  Shift #{$shift->id}: No available employee found (overlaps or hours limit)");
        return false;
    }

    /**
     * Get the shift start datetime as Carbon instance.
     */
    protected function getShiftDateTime(Shift $shift): Carbon
    {
        $dateTime = Carbon::parse($shift->date->format('Y-m-d') . ' ' . $shift->start_time);
        return $dateTime;
    }

    /**
     * Get the shift end datetime as Carbon instance.
     * Handles midnight crossover.
     */
    protected function getShiftEndTime(Shift $shift): Carbon
    {
        $shiftStart = $this->getShiftDateTime($shift);
        $shiftEnd = Carbon::parse($shift->date->format('Y-m-d') . ' ' . $shift->end_time);

        // Handle end time that crosses midnight
        if ($shiftEnd <= $shiftStart) {
            $shiftEnd->addDay();
        }

        return $shiftEnd;
    }
}
