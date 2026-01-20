<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create admin user
        User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin User',
                'email' => 'admin@example.com',
                'password' => bcrypt('password'),
            ]
        );

        // Seed system settings and defaults first
        $this->call([
            SettingsSeeder::class,
        ]);

        // Seed employees before limits (limits reference employees)
        $this->call([
            EmployeeSeeder::class,
        ]);

        // Seed limits (both global and employee-specific)
        $this->call([
            EmployeeShiftLimitSeeder::class,
            EmployeeHoursLimitSeeder::class,
        ]);

        // Seed shifts and rota assignments
        $this->call([
            ShiftSeeder::class,
            RotaSeeder::class,
        ]);
    }
}
