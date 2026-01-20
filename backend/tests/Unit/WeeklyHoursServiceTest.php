<?php

namespace Tests\Unit;

use App\Models\Employee;
use App\Models\Rota;
use App\Models\Shift;
use App\Services\WeeklyHoursService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WeeklyHoursServiceTest extends TestCase
{
    use RefreshDatabase;

    private WeeklyHoursService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new WeeklyHoursService();
    }

    public function test_check_weekly_limit_within_limit(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek(); // Monday

        // Create shifts for Monday (8 hours) and Tuesday (8 hours) = 16 hours
        $shift1 = Shift::factory()->create([
            'date' => $monday->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $shift2 = Shift::factory()->create([
            'date' => $monday->copy()->addDay()->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift1->id]);
        Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift2->id]);

        // New shift: 8 hours (would make total 24 hours, under 40 limit)
        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDays(2)->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $result = $this->service->checkWeeklyLimit($employee, $newShift, 40);

        $this->assertFalse($result['exceeds']);
        $this->assertEquals(16.0, $result['current_hours']);
        $this->assertEquals(8.0, $result['new_hours']);
        $this->assertEquals(24.0, $result['total_hours']);
    }

    public function test_check_weekly_limit_exceeds_limit(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek(); // Monday

        // Create shifts totaling 35 hours
        for ($i = 0; $i < 5; $i++) {
            $shift = Shift::factory()->create([
                'date' => $monday->copy()->addDays($i)->format('Y-m-d'),
                'start_time' => '09:00:00',
                'end_time' => '16:00:00', // 7 hours each
            ]);
            Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);
        }

        // New shift: 8 hours (would make total 43 hours, exceeds 40 limit)
        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDays(5)->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $result = $this->service->checkWeeklyLimit($employee, $newShift, 40);

        $this->assertTrue($result['exceeds']);
        $this->assertGreaterThan(40, $result['total_hours']);
    }

    public function test_check_weekly_limit_handles_midnight_crossover(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek();

        // Shift that crosses midnight: 22:00 - 02:00 = 4 hours
        $shift = Shift::factory()->create([
            'date' => $monday->format('Y-m-d'),
            'start_time' => '22:00:00',
            'end_time' => '02:00:00',
        ]);

        Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);

        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDay()->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $result = $this->service->checkWeeklyLimit($employee, $newShift, 40);

        $this->assertFalse($result['exceeds']);
        $this->assertEquals(4.0, $result['current_hours']);
        $this->assertEquals(8.0, $result['new_hours']);
    }

    public function test_check_weekly_limit_only_counts_same_week(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek();
        $previousMonday = $monday->copy()->subWeek();

        // Create shift in previous week
        $previousShift = Shift::factory()->create([
            'date' => $previousMonday->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        Rota::create(['employee_id' => $employee->id, 'shift_id' => $previousShift->id]);

        // New shift in current week
        $newShift = Shift::factory()->create([
            'date' => $monday->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $result = $this->service->checkWeeklyLimit($employee, $newShift, 40);

        // Should not count previous week's shift
        $this->assertFalse($result['exceeds']);
        $this->assertEquals(0.0, $result['current_hours']);
        $this->assertEquals(8.0, $result['new_hours']);
    }

    public function test_check_weekly_limit_excludes_current_shift(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek();

        // Create shift
        $shift = Shift::factory()->create([
            'date' => $monday->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);

        // Check limit with the same shift (update scenario)
        $result = $this->service->checkWeeklyLimit($employee, $shift, 40);

        // Should exclude the current shift from calculation
        $this->assertFalse($result['exceeds']);
        $this->assertEquals(0.0, $result['current_hours']);
        $this->assertEquals(8.0, $result['new_hours']);
    }
}
