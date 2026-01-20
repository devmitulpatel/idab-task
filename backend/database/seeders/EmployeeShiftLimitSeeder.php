<?php

namespace Database\Seeders;

use App\Models\Employee;
use App\Models\EmployeeShiftLimit;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class EmployeeShiftLimitSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create global defaults
        $globalLimits = [
            ['limit_type' => 'day', 'limit_value' => 1, 'enabled' => true],
            ['limit_type' => 'week', 'limit_value' => 5, 'enabled' => true],
            ['limit_type' => 'month', 'limit_value' => 20, 'enabled' => true],
            ['limit_type' => 'year', 'limit_value' => 260, 'enabled' => true],
        ];

        foreach ($globalLimits as $limit) {
            EmployeeShiftLimit::firstOrCreate(
                [
                    'employee_id' => null,
                    'limit_type' => $limit['limit_type'],
                ],
                [
                    'limit_value' => $limit['limit_value'],
                    'enabled' => $limit['enabled'],
                ]
            );
        }

        // Create employee-specific overrides for some employees
        $employees = Employee::where('status', 'Active')->limit(3)->get();

        if ($employees->isNotEmpty()) {
            // First employee: More flexible limits (supervisor)
            $supervisor = $employees->first();
            if ($supervisor) {
                EmployeeShiftLimit::firstOrCreate(
                    [
                        'employee_id' => $supervisor->id,
                        'limit_type' => 'day',
                    ],
                    [
                        'limit_value' => 2, // Can work 2 shifts per day
                        'enabled' => true,
                    ]
                );
            }

            // Second employee: Stricter weekly limit
            if ($employees->count() >= 2) {
                $employee = $employees->skip(1)->first();
                EmployeeShiftLimit::firstOrCreate(
                    [
                        'employee_id' => $employee->id,
                        'limit_type' => 'week',
                    ],
                    [
                        'limit_value' => 3, // Only 3 shifts per week
                        'enabled' => true,
                    ]
                );
            }
        }
    }
}
