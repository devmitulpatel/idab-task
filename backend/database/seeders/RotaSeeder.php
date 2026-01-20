<?php

namespace Database\Seeders;

use App\Models\Employee;
use App\Models\Rota;
use App\Models\Shift;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class RotaSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $employees = Employee::where('status', 'Active')->get();
        $shifts = Shift::where('status', 'Scheduled')->get();

        if ($employees->isEmpty() || $shifts->isEmpty()) {
            return;
        }

        $assignmentCount = min(40, $shifts->count());
        $assignedShiftIds = [];

        foreach ($shifts->take($assignmentCount) as $shift) {
            $employee = $employees->random();
            
            // Check if employee already has this shift assigned
            $exists = Rota::where('employee_id', $employee->id)
                ->where('shift_id', $shift->id)
                ->exists();

            if (!$exists && !in_array($shift->id, $assignedShiftIds)) {
                Rota::firstOrCreate(
                    [
                        'employee_id' => $employee->id,
                        'shift_id' => $shift->id,
                    ],
                    [
                        'notes' => rand(0, 3) === 0 ? 'Sample rota assignment' : null,
                    ]
                );
                $assignedShiftIds[] = $shift->id;
            }
        }
    }
}
