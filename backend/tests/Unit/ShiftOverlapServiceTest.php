<?php

namespace Tests\Unit;

use App\Models\Employee;
use App\Models\Rota;
use App\Models\Shift;
use App\Services\ShiftOverlapService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ShiftOverlapServiceTest extends TestCase
{
    use RefreshDatabase;

    private ShiftOverlapService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new ShiftOverlapService();
    }

    public function test_check_overlap_detects_overlapping_shifts(): void
    {
        $employee = Employee::factory()->create();
        $date = now()->format('Y-m-d');

        // Create existing shift: 09:00 - 17:00
        $existingShift = Shift::factory()->create([
            'date' => $date,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        Rota::create([
            'employee_id' => $employee->id,
            'shift_id' => $existingShift->id,
        ]);

        // New shift overlaps: 10:00 - 18:00
        $newShift = Shift::factory()->create([
            'date' => $date,
            'start_time' => '10:00:00',
            'end_time' => '18:00:00',
        ]);

        $hasOverlap = $this->service->checkOverlap($employee, $newShift);

        $this->assertTrue($hasOverlap);
    }

    public function test_check_overlap_no_overlap_different_times(): void
    {
        $employee = Employee::factory()->create();
        $date = now()->format('Y-m-d');

        // Create existing shift: 09:00 - 17:00
        $existingShift = Shift::factory()->create([
            'date' => $date,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        Rota::create([
            'employee_id' => $employee->id,
            'shift_id' => $existingShift->id,
        ]);

        // New shift doesn't overlap: 18:00 - 22:00
        $newShift = Shift::factory()->create([
            'date' => $date,
            'start_time' => '18:00:00',
            'end_time' => '22:00:00',
        ]);

        $hasOverlap = $this->service->checkOverlap($employee, $newShift);

        $this->assertFalse($hasOverlap);
    }

    public function test_check_overlap_no_overlap_different_dates(): void
    {
        $employee = Employee::factory()->create();
        $today = now()->format('Y-m-d');
        $tomorrow = now()->addDay()->format('Y-m-d');

        // Create existing shift on today
        $existingShift = Shift::factory()->create([
            'date' => $today,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        Rota::create([
            'employee_id' => $employee->id,
            'shift_id' => $existingShift->id,
        ]);

        // New shift on tomorrow (same times but different date)
        $newShift = Shift::factory()->create([
            'date' => $tomorrow,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $hasOverlap = $this->service->checkOverlap($employee, $newShift);

        $this->assertFalse($hasOverlap);
    }

    public function test_check_overlap_handles_midnight_crossover(): void
    {
        $employee = Employee::factory()->create();
        $date = now()->format('Y-m-d');

        // Create existing shift: 22:00 - 02:00 (next day)
        // This shift spans midnight, ending at 02:00 the next day
        $existingShift = Shift::factory()->create([
            'date' => $date,
            'start_time' => '22:00:00',
            'end_time' => '02:00:00',
        ]);

        Rota::create([
            'employee_id' => $employee->id,
            'shift_id' => $existingShift->id,
        ]);

        // New shift on the same date that overlaps: 23:00 - 01:00
        // This overlaps because it starts at 23:00 (before existing ends at 02:00 next day)
        // and ends at 01:00 (which is before 02:00, so it's within the existing shift's range)
        $newShift = Shift::factory()->create([
            'date' => $date,
            'start_time' => '23:00:00',
            'end_time' => '01:00:00',
        ]);

        $hasOverlap = $this->service->checkOverlap($employee, $newShift);

        // The overlap check should detect that 23:00-01:00 overlaps with 22:00-02:00
        // Both shifts are on the same date and their time ranges overlap
        $this->assertTrue($hasOverlap);
    }

    public function test_check_overlap_excludes_current_rota(): void
    {
        $employee = Employee::factory()->create();
        $date = now()->format('Y-m-d');

        // Create existing rota
        $existingShift = Shift::factory()->create([
            'date' => $date,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        $rota = Rota::create([
            'employee_id' => $employee->id,
            'shift_id' => $existingShift->id,
        ]);

        // Check overlap excluding this rota (for update scenario)
        $hasOverlap = $this->service->checkOverlap($employee, $existingShift, $rota->id);

        $this->assertFalse($hasOverlap);
    }

    public function test_check_shift_overlap_detects_overlapping_shifts(): void
    {
        $date = now()->format('Y-m-d');

        // Create existing shift: 09:00 - 17:00
        Shift::factory()->create([
            'date' => $date,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        // New shift overlaps: 10:00 - 18:00
        $hasOverlap = $this->service->checkShiftOverlap($date, '10:00:00', '18:00:00');

        $this->assertTrue($hasOverlap);
    }

    public function test_check_shift_overlap_no_overlap(): void
    {
        $date = now()->format('Y-m-d');

        // Create existing shift: 09:00 - 17:00
        Shift::factory()->create([
            'date' => $date,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        // New shift doesn't overlap: 18:00 - 22:00
        $hasOverlap = $this->service->checkShiftOverlap($date, '18:00:00', '22:00:00');

        $this->assertFalse($hasOverlap);
    }

    public function test_check_shift_overlap_excludes_current_shift(): void
    {
        $date = now()->format('Y-m-d');

        // Create existing shift
        $shift = Shift::factory()->create([
            'date' => $date,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        // Check overlap excluding this shift (for update scenario)
        $hasOverlap = $this->service->checkShiftOverlap($date, '09:00:00', '17:00:00', $shift->id);

        $this->assertFalse($hasOverlap);
    }
}
