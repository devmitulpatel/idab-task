<?php

namespace Database\Seeders;

use App\Models\Employee;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class EmployeeSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $employees = [
            ['name' => 'John Doe', 'email' => 'john.doe.sample@example.com', 'role' => 'Staff', 'status' => 'Active'],
            ['name' => 'Jane Smith', 'email' => 'jane.smith.sample@example.com', 'role' => 'Supervisor', 'status' => 'Active'],
            ['name' => 'Mike Johnson', 'email' => 'mike.johnson.sample@example.com', 'role' => 'Staff', 'status' => 'Active'],
            ['name' => 'Sarah Williams', 'email' => 'sarah.williams.sample@example.com', 'role' => 'Staff', 'status' => 'Active'],
            ['name' => 'David Brown', 'email' => 'david.brown.sample@example.com', 'role' => 'Supervisor', 'status' => 'Active'],
            ['name' => 'Emily Davis', 'email' => 'emily.davis.sample@example.com', 'role' => 'Staff', 'status' => 'Active'],
            ['name' => 'Robert Miller', 'email' => 'robert.miller.sample@example.com', 'role' => 'Staff', 'status' => 'Active'],
            ['name' => 'Lisa Wilson', 'email' => 'lisa.wilson.sample@example.com', 'role' => 'Staff', 'status' => 'Active'],
            ['name' => 'James Moore', 'email' => 'james.moore.sample@example.com', 'role' => 'Supervisor', 'status' => 'Active'],
            ['name' => 'Anna Taylor', 'email' => 'anna.taylor.sample@example.com', 'role' => 'Staff', 'status' => 'Active'],
            ['name' => 'Tom Anderson', 'email' => 'tom.anderson.sample@example.com', 'role' => 'Staff', 'status' => 'Inactive'],
            ['name' => 'Chris Martinez', 'email' => 'chris.martinez.sample@example.com', 'role' => 'Staff', 'status' => 'Active'],
        ];

        foreach ($employees as $employee) {
            Employee::firstOrCreate(
                ['email' => $employee['email']],
                $employee
            );
        }
    }
}
