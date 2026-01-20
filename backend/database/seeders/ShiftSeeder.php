<?php

namespace Database\Seeders;

use App\Models\Shift;
use Carbon\Carbon;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ShiftSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $baseDate = Carbon::now()->startOfWeek(); // Monday of current week
        $shifts = [];

        // Generate shifts for the next 4 weeks
        for ($week = 0; $week < 4; $week++) {
            $weekStart = $baseDate->copy()->addWeeks($week);

            // Morning shifts
            for ($day = 0; $day < 5; $day++) {
                $date = $weekStart->copy()->addDays($day);
                $shifts[] = [
                    'title' => 'Morning Shift',
                    'date' => $date->format('Y-m-d'),
                    'start_time' => '09:00:00',
                    'end_time' => '17:00:00',
                    'status' => 'Scheduled',
                ];
            }

            // Evening shifts
            for ($day = 0; $day < 5; $day++) {
                $date = $weekStart->copy()->addDays($day);
                $shifts[] = [
                    'title' => 'Evening Shift',
                    'date' => $date->format('Y-m-d'),
                    'start_time' => '17:00:00',
                    'end_time' => '01:00:00',
                    'status' => 'Scheduled',
                ];
            }

            // Night shifts
            for ($day = 0; $day < 3; $day++) {
                $date = $weekStart->copy()->addDays($day);
                $shifts[] = [
                    'title' => 'Night Shift',
                    'date' => $date->format('Y-m-d'),
                    'start_time' => '22:00:00',
                    'end_time' => '06:00:00',
                    'status' => 'Scheduled',
                ];
            }
        }

        foreach ($shifts as $shift) {
            Shift::firstOrCreate(
                [
                    'title' => $shift['title'],
                    'date' => $shift['date'],
                    'start_time' => $shift['start_time'],
                ],
                $shift
            );
        }
    }
}
