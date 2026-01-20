<?php

namespace Tests\Unit;

use App\Models\Employee;
use App\Models\EmployeeShiftLimit;
use App\Models\Rota;
use App\Models\Shift;
use App\Services\ShiftLimitService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ShiftLimitServiceTest extends TestCase
{
    use RefreshDatabase;

    private ShiftLimitService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new ShiftLimitService();
    }

    /**
     * Helper method to create EmployeeShiftLimit, handling SQLite enum constraint
     */
    private function createShiftLimit(array $data): void
    {
        if (DB::getDriverName() === 'sqlite') {
            DB::table('employee_shift_limits')->insert(array_merge($data, [
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        } else {
            EmployeeShiftLimit::create($data);
        }
    }

    public function test_check_limit_week_within_limit(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek();

        // Set weekly limit to 5 shifts
        // Use DB::table for SQLite to bypass enum constraint
        if (DB::getDriverName() === 'sqlite') {
            DB::table('employee_shift_limits')->insert([
                'employee_id' => null,
                'limit_type' => 'week',
                'limit_value' => 5,
                'enabled' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            $this->createShiftLimit([
                'employee_id' => null, // Global limit
                'limit_type' => 'week',
                'limit_value' => 5,
                'enabled' => true,
            ]);
        }

        // Create 3 shifts
        for ($i = 0; $i < 3; $i++) {
            $shift = Shift::factory()->create([
                'date' => $monday->copy()->addDays($i)->format('Y-m-d'),
            ]);
            Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);
        }

        // New shift (would make total 4, under limit)
        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDays(3)->format('Y-m-d'),
        ]);

        $result = $this->service->checkLimit($employee, $newShift, 'week');

        $this->assertFalse($result['exceeds']);
        $this->assertEquals(3, $result['current_count']);
        $this->assertEquals(4, $result['new_count']);
        $this->assertEquals(5, $result['limit']);
    }

    public function test_check_limit_week_exceeds_limit(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek();

        // Set weekly limit to 5 shifts
        if (DB::getDriverName() === 'sqlite') {
            DB::table('employee_shift_limits')->insert([
                'employee_id' => null,
                'limit_type' => 'week',
                'limit_value' => 5,
                'enabled' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            $this->createShiftLimit([
                'employee_id' => null,
                'limit_type' => 'week',
                'limit_value' => 5,
                'enabled' => true,
            ]);
        }

        // Create 5 shifts
        for ($i = 0; $i < 5; $i++) {
            $shift = Shift::factory()->create([
                'date' => $monday->copy()->addDays($i)->format('Y-m-d'),
            ]);
            Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);
        }

        // New shift (would make total 6, exceeds limit)
        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDays(5)->format('Y-m-d'),
        ]);

        $result = $this->service->checkLimit($employee, $newShift, 'week');

        $this->assertTrue($result['exceeds']);
        $this->assertEquals(5, $result['current_count']);
        $this->assertEquals(6, $result['new_count']);
    }

    public function test_check_limit_day_within_limit(): void
    {
        $employee = Employee::factory()->create();
        $date = now()->format('Y-m-d');

        // Set daily limit to 2 shifts
        $this->createShiftLimit([
            'employee_id' => null,
            'limit_type' => 'day',
            'limit_value' => 2,
            'enabled' => true,
        ]);

        // Create 1 shift
        $shift = Shift::factory()->create(['date' => $date]);
        Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);

        // New shift (would make total 2, at limit)
        $newShift = Shift::factory()->create(['date' => $date]);

        $result = $this->service->checkLimit($employee, $newShift, 'day');

        $this->assertFalse($result['exceeds']);
        $this->assertEquals(1, $result['current_count']);
        $this->assertEquals(2, $result['new_count']);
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

        // Set weekly limit to 2 shifts
        $this->createShiftLimit([
            'employee_id' => null,
            'limit_type' => 'week',
            'limit_value' => 2,
            'enabled' => true,
        ]);

        // Create 2 shifts
        for ($i = 0; $i < 2; $i++) {
            $shift = Shift::factory()->create([
                'date' => $monday->copy()->addDays($i)->format('Y-m-d'),
            ]);
            Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);
        }

        // New shift (would make total 3, exceeds weekly limit)
        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDays(2)->format('Y-m-d'),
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

        // Set weekly limit to 5 shifts
        if (DB::getDriverName() === 'sqlite') {
            DB::table('employee_shift_limits')->insert([
                'employee_id' => null,
                'limit_type' => 'week',
                'limit_value' => 5,
                'enabled' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            $this->createShiftLimit([
                'employee_id' => null,
                'limit_type' => 'week',
                'limit_value' => 5,
                'enabled' => true,
            ]);
        }

        // Create 2 shifts
        for ($i = 0; $i < 2; $i++) {
            $shift = Shift::factory()->create([
                'date' => $monday->copy()->addDays($i)->format('Y-m-d'),
            ]);
            Rota::create(['employee_id' => $employee->id, 'shift_id' => $shift->id]);
        }

        // New shift (would make total 3, under limit)
        $newShift = Shift::factory()->create([
            'date' => $monday->copy()->addDays(2)->format('Y-m-d'),
        ]);

        $result = $this->service->checkAllLimits($employee, $newShift);

        $this->assertTrue($result['passed']);
        $this->assertEmpty($result['violations']);
    }

    public function test_get_effective_limit_returns_employee_override(): void
    {
        $employee = Employee::factory()->create();

        // Global limit
        $this->createShiftLimit([
            'employee_id' => null,
            'limit_type' => 'week',
            'limit_value' => 5,
            'enabled' => true,
        ]);
        // Employee-specific override
        $this->createShiftLimit([
            'employee_id' => $employee->id,
            'limit_type' => 'week',
            'limit_value' => 7,
            'enabled' => true,
        ]);

        $limit = $this->service->getEffectiveLimit($employee, 'week');

        $this->assertEquals(7, $limit);
    }

    public function test_get_effective_limit_returns_global_when_no_override(): void
    {
        $employee = Employee::factory()->create();

        // Global limit only
        $this->createShiftLimit([
            'employee_id' => null,
            'limit_type' => 'week',
            'limit_value' => 5,
            'enabled' => true,
        ]);

        $limit = $this->service->getEffectiveLimit($employee, 'week');

        $this->assertEquals(5, $limit);
    }

    public function test_check_limit_only_counts_same_period(): void
    {
        $employee = Employee::factory()->create();
        $monday = now()->startOfWeek();
        $previousMonday = $monday->copy()->subWeek();

        // Set weekly limit to 2 shifts
        $this->createShiftLimit([
            'employee_id' => null,
            'limit_type' => 'week',
            'limit_value' => 2,
            'enabled' => true,
        ]);

        // Create shift in previous week
        $previousShift = Shift::factory()->create([
            'date' => $previousMonday->format('Y-m-d'),
        ]);
        Rota::create(['employee_id' => $employee->id, 'shift_id' => $previousShift->id]);

        // New shift in current week
        $newShift = Shift::factory()->create([
            'date' => $monday->format('Y-m-d'),
        ]);

        $result = $this->service->checkLimit($employee, $newShift, 'week');

        // Should not count previous week's shift
        $this->assertFalse($result['exceeds']);
        $this->assertEquals(0, $result['current_count']);
    }
}
