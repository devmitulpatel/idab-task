<?php

namespace Tests\Unit;

use App\Models\Employee;
use App\Models\EmployeeHoursLimit;
use App\Models\Rota;
use App\Models\Shift;
use App\Services\HoursLimitService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HoursLimitServiceTest extends TestCase
{
    use RefreshDatabase;

    private HoursLimitService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new HoursLimitService();
    }

    public function test_check_limit_week_within_limit(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek();

        // Set weekly limit to 40 hours
        EmployeeHoursLimit::create([
            'employee_id' => null, // Global limit
            'limit_type' => 'week',
            'limit_value' => 40,
            'enabled' => true,
        ]);

        // Create shift: 8 hours
        $shift = Shift::factory()->create([
            'date' => $monday->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);

        // New shift: 8 hours (total would be 16, under limit)
        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDay()->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $result = $this->service->checkLimit($employee, $newShift, 'week');

        $this->assertFalse($result['exceeds']);
        $this->assertEquals(8.0, $result['current_hours']);
        $this->assertEquals(8.0, $result['new_hours']);
        $this->assertEquals(16.0, $result['total_hours']);
        $this->assertEquals(40.0, $result['limit']);
    }

    public function test_check_limit_week_exceeds_limit(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek();

        // Set weekly limit to 40 hours
        EmployeeHoursLimit::create([
            'employee_id' => null,
            'limit_type' => 'week',
            'limit_value' => 40,
            'enabled' => true,
        ]);

        // Create shifts totaling 35 hours
        for ($i = 0; $i < 5; $i++) {
            $shift = Shift::factory()->create([
                'date' => $monday->copy()->addDays($i)->format('Y-m-d'),
                'start_time' => '09:00:00',
                'end_time' => '16:00:00', // 7 hours each
            ]);
            Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);
        }

        // New shift: 8 hours (total would be 43, exceeds limit)
        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDays(5)->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $result = $this->service->checkLimit($employee, $newShift, 'week');

        $this->assertTrue($result['exceeds']);
        $this->assertGreaterThan(40, $result['total_hours']);
    }

    public function test_check_limit_day_within_limit(): void
    {
        $employee = Employee::factory()->create();
        $date = now()->format('Y-m-d');

        // Set daily limit to 8 hours
        EmployeeHoursLimit::create([
            'employee_id' => null,
            'limit_type' => 'day',
            'limit_value' => 8,
            'enabled' => true,
        ]);

        // Create shift: 4 hours
        $shift = Shift::factory()->create([
            'date' => $date,
            'start_time' => '09:00:00',
            'end_time' => '13:00:00',
        ]);

        Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);

        // New shift: 4 hours (total would be 8, at limit)
        $newShift = Shift::factory()->create([
            'date' => $date,
            'start_time' => '14:00:00',
            'end_time' => '18:00:00',
        ]);

        $result = $this->service->checkLimit($employee, $newShift, 'day');

        $this->assertFalse($result['exceeds']);
        $this->assertEquals(8.0, $result['total_hours']);
    }

    public function test_check_limit_no_limit_configured(): void
    {
        $employee = Employee::factory()->create();
        $shift = Shift::factory()->create();

        $result = $this->service->checkLimit($employee, $shift, 'week');

        $this->assertFalse($result['exceeds']);
        $this->assertNull($result['limit']);
    }

    public function test_check_all_limits_returns_violations(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek();

        // Set weekly limit to 10 hours
        EmployeeHoursLimit::create([
            'employee_id' => null,
            'limit_type' => 'week',
            'limit_value' => 10,
            'enabled' => true,
        ]);

        // Create shift: 8 hours
        $shift = Shift::factory()->create([
            'date' => $monday->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);

        // New shift: 8 hours (total would be 16, exceeds weekly limit)
        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDay()->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $result = $this->service->checkAllLimits($employee, $newShift);

        $this->assertFalse($result['passed']);
        $this->assertNotEmpty($result['violations']);
        $this->assertCount(1, $result['violations']);
        $this->assertEquals('week', $result['violations'][0]['limit_type']);
    }

    public function test_check_all_limits_passes_when_no_violations(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek();

        // Set weekly limit to 40 hours
        EmployeeHoursLimit::create([
            'employee_id' => null,
            'limit_type' => 'week',
            'limit_value' => 40,
            'enabled' => true,
        ]);

        // Create shift: 8 hours
        $shift = Shift::factory()->create([
            'date' => $monday->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);

        // New shift: 8 hours (total would be 16, under limit)
        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDay()->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $result = $this->service->checkAllLimits($employee, $newShift);

        $this->assertTrue($result['passed']);
        $this->assertEmpty($result['violations']);
    }

    public function test_get_effective_limit_returns_employee_override(): void
    {
        $employee = Employee::factory()->create();

        // Global limit
        EmployeeHoursLimit::create([
            'employee_id' => null,
            'limit_type' => 'week',
            'limit_value' => 40,
            'enabled' => true,
        ]);

        // Employee-specific override
        EmployeeHoursLimit::create([
            'employee_id' => $employee->id,
            'limit_type' => 'week',
            'limit_value' => 50,
            'enabled' => true,
        ]);

        $limit = $this->service->getEffectiveLimit($employee, 'week');

        $this->assertEquals(50.0, $limit);
    }

    public function test_get_effective_limit_returns_global_when_no_override(): void
    {
        $employee = Employee::factory()->create();

        // Global limit only
        EmployeeHoursLimit::create([
            'employee_id' => null,
            'limit_type' => 'week',
            'limit_value' => 40,
            'enabled' => true,
        ]);

        $limit = $this->service->getEffectiveLimit($employee, 'week');

        $this->assertEquals(40.0, $limit);
    }
}
