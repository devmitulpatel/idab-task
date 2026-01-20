<?php

namespace App\Console\Commands;

use App\Models\User;
use Database\Seeders\EmployeeHoursLimitSeeder;
use Database\Seeders\EmployeeSeeder;
use Database\Seeders\EmployeeShiftLimitSeeder;
use Database\Seeders\RotaSeeder;
use Database\Seeders\SettingsSeeder;
use Database\Seeders\ShiftSeeder;
use Illuminate\Console\Command;

class SeedSampleData extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'rota:seed-sample {--fresh : Clear existing sample data before seeding}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Seed the database with admin user and sample employees, shifts, and rota assignments';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        if ($this->option('fresh')) {
            $this->info('Clearing existing sample data...');
            $this->call('rota:clear-sample', ['--force' => true]);
        }

        $this->info('Seeding sample data...');

        // Create admin user
        $this->info('Creating admin user...');
        User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin User',
                'email' => 'admin@example.com',
                'password' => bcrypt('password'),
            ]
        );
        $this->info('Admin user created: admin@example.com / password');

        $this->info('Creating system settings...');
        $this->call('db:seed', ['--class' => SettingsSeeder::class]);

        $this->info('Creating employees...');
        $this->call('db:seed', ['--class' => EmployeeSeeder::class]);

        $this->info('Creating shift limits...');
        $this->call('db:seed', ['--class' => EmployeeShiftLimitSeeder::class]);

        $this->info('Creating hours limits...');
        $this->call('db:seed', ['--class' => EmployeeHoursLimitSeeder::class]);

        $this->info('Creating shifts...');
        $this->call('db:seed', ['--class' => ShiftSeeder::class]);

        $this->info('Creating rota assignments...');
        $this->call('db:seed', ['--class' => RotaSeeder::class]);

        $this->info('Sample data seeded successfully!');

        return Command::SUCCESS;
    }
}
