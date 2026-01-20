<?php

namespace App\Console\Commands;

use App\Models\Employee;
use App\Models\EmployeeHoursLimit;
use App\Models\EmployeeShiftLimit;
use App\Models\Rota;
use App\Models\Settings;
use App\Models\Shift;
use Illuminate\Console\Command;

class RemoveSampleData extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'rota:clear-sample {--all : Remove all data including non-sample data} {--force : Skip confirmation prompt}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Remove sample/seeded data from the database';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $removeAll = $this->option('all');
        $force = $this->option('force');

        if (!$force && !$removeAll) {
            if (!$this->confirm('Are you sure you want to remove sample data?', true)) {
                $this->info('Operation cancelled.');
                return Command::SUCCESS;
            }
        }

        if ($removeAll && !$force) {
            if (!$this->confirm('WARNING: This will remove ALL data including admin users. Continue?', false)) {
                $this->info('Operation cancelled.');
                return Command::SUCCESS;
            }
        }

        $this->info('Removing sample data...');

        // Remove in safe order: Rota → Limits → Shifts → Employees (respect foreign key constraints)
        if ($removeAll) {
            $rotaCount = Rota::count();
            $shiftCount = Shift::count();
            $employeeCount = Employee::count();
            $shiftLimitCount = EmployeeShiftLimit::count();
            $hoursLimitCount = EmployeeHoursLimit::count();
            $settingsCount = Settings::count();

            Rota::truncate();
            EmployeeShiftLimit::truncate();
            EmployeeHoursLimit::truncate();
            Shift::truncate();
            Employee::truncate();
            Settings::truncate();

            $this->info("Removed {$rotaCount} rota assignments");
            $this->info("Removed {$shiftLimitCount} shift limits");
            $this->info("Removed {$hoursLimitCount} hours limits");
            $this->info("Removed {$shiftCount} shifts");
            $this->info("Removed {$employeeCount} employees");
            $this->info("Removed {$settingsCount} settings");
        } else {
            // Remove only sample data (identified by email pattern)
            $rotaCount = 0;
            $shiftLimitCount = 0;
            $hoursLimitCount = 0;
            $employeeCount = 0;

            // Get sample employees
            $sampleEmployees = Employee::where('email', 'like', '%.sample@example.com')->get();
            
            if ($sampleEmployees->count() > 0) {
                // Get employee IDs
                $employeeIds = $sampleEmployees->pluck('id')->toArray();

                // Remove rota assignments for sample employees
                $rotaCount = Rota::whereIn('employee_id', $employeeIds)->count();
                Rota::whereIn('employee_id', $employeeIds)->delete();

                // Remove employee-specific limits for sample employees
                $shiftLimitCount = EmployeeShiftLimit::whereIn('employee_id', $employeeIds)->count();
                EmployeeShiftLimit::whereIn('employee_id', $employeeIds)->delete();

                $hoursLimitCount = EmployeeHoursLimit::whereIn('employee_id', $employeeIds)->count();
                EmployeeHoursLimit::whereIn('employee_id', $employeeIds)->delete();

                // Note: We don't remove shifts as they might be shared, only rota assignments
                // If you want to remove shifts too, uncomment below:
                // $shiftIds = Rota::whereIn('employee_id', $employeeIds)->pluck('shift_id')->unique()->toArray();
                // Shift::whereIn('id', $shiftIds)->delete();

                // Remove sample employees
                $employeeCount = $sampleEmployees->count();
                Employee::whereIn('id', $employeeIds)->delete();
            }

            $this->info("Removed {$rotaCount} rota assignments");
            $this->info("Removed {$shiftLimitCount} employee-specific shift limits");
            $this->info("Removed {$hoursLimitCount} employee-specific hours limits");
            $this->info("Removed {$employeeCount} sample employees");
            $this->info("Note: Global limits and settings were preserved");
        }

        $this->info('Sample data removed successfully!');

        return Command::SUCCESS;
    }
}
