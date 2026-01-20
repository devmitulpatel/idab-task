<?php

namespace Database\Seeders;

use App\Models\Settings;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $adminUser = User::where('email', 'admin@example.com')->first();

        $settings = [
            // Hours limit defaults
            ['key' => 'hours_limit_week_default', 'value' => '40'],
            ['key' => 'hours_limit_month_default', 'value' => '160'],
            ['key' => 'hours_limit_year_default', 'value' => '2080'],
            ['key' => 'hours_limit_day_default', 'value' => '8'],
            ['key' => 'hours_limit_total_default', 'value' => null], // No total limit by default

            // Shift limit defaults
            ['key' => 'shift_limit_week_default', 'value' => '5'],
            ['key' => 'shift_limit_month_default', 'value' => '20'],
            ['key' => 'shift_limit_year_default', 'value' => '260'],
            ['key' => 'shift_limit_day_default', 'value' => '1'],
            ['key' => 'shift_limit_total_default', 'value' => null], // No total limit by default
        ];

        foreach ($settings as $setting) {
            if ($setting['value'] !== null) {
                Settings::firstOrCreate(
                    ['key' => $setting['key']],
                    [
                        'value' => $setting['value'],
                        'updated_by' => $adminUser?->id,
                    ]
                );
            }
        }
    }
}
