<?php

namespace Database\Seeders;

use App\Models\Employee;
use App\Models\EmployeeHoursLimit;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class EmployeeHoursLimitSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create global defaults
        $globalLimits = [
            ['limit_type' => 'day', 'limit_value' => 8.0, 'enabled' => true],
            ['limit_type' => 'week', 'limit_value' => 40.0, 'enabled' => true],
            ['limit_type' => 'month', 'limit_value' => 160.0, 'enabled' => true],
            ['limit_type' => 'year', 'limit_value' => 2080.0, 'enabled' => true],
        ];

        foreach ($globalLimits as $limit) {
            EmployeeHoursLimit::firstOrCreate(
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
            // First employee: Part-time worker (20 hours/week)
            $partTimeEmployee = $employees->first();
            if ($partTimeEmployee) {
                EmployeeHoursLimit::firstOrCreate(
                    [
                        'employee_id' => $partTimeEmployee->id,
                        'limit_type' => 'week',
                    ],
                    [
                        'limit_value' => 20.0, // Part-time: 20 hours per week
                        'enabled' => true,
                    ]
                );
            }

            // Second employee: Full-time with overtime allowed (50 hours/week)
            if ($employees->count() >= 2) {
                $fullTimeEmployee = $employees->skip(1)->first();
                EmployeeHoursLimit::firstOrCreate(
                    [
                        'employee_id' => $fullTimeEmployee->id,
                        'limit_type' => 'week',
                    ],
                    [
                        'limit_value' => 50.0, // Full-time with overtime: 50 hours per week
                        'enabled' => true,
                    ]
                );
            }

            // Third employee: Stricter daily limit (6 hours/day)
            if ($employees->count() >= 3) {
                $limitedEmployee = $employees->skip(2)->first();
                EmployeeHoursLimit::firstOrCreate(
                    [
                        'employee_id' => $limitedEmployee->id,
                        'limit_type' => 'day',
                    ],
                    [
                        'limit_value' => 6.0, // Only 6 hours per day
                        'enabled' => true,
                    ]
                );
            }
        }
    }
}
