<?php

namespace Tests\Unit;

use App\Models\Employee;
use App\Models\Rota;
use App\Models\Shift;
use App\Services\EmployeeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EmployeeServiceTest extends TestCase
{
    use RefreshDatabase;

    private EmployeeService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new EmployeeService();
    }

    public function test_get_employees_with_shift_counts(): void
    {
        $employee1 = Employee::factory()->create();
        $employee2 = Employee::factory()->create();

        // Create shifts and rotas for employee1
        $shift1 = Shift::factory()->create();
        $shift2 = Shift::factory()->create();
        Rota::create(['employee_id' => $employee1->id, 'shift_id' => $shift1->id]);
        Rota::create(['employee_id' => $employee1->id, 'shift_id' => $shift2->id]);

        // Create shift for employee2
        $shift3 = Shift::factory()->create();
        Rota::create(['employee_id' => $employee2->id, 'shift_id' => $shift3->id]);

        $employees = $this->service->getEmployeesWithShiftCounts();

        $this->assertCount(2, $employees);
        $this->assertEquals(2, $employees->firstWhere('id', $employee1->id)->rotas_count);
        $this->assertEquals(1, $employees->firstWhere('id', $employee2->id)->rotas_count);
    }

    public function test_is_employee_active_returns_true_for_active(): void
    {
        $employee = Employee::factory()->create(['status' => 'Active']);

        $result = $this->service->isEmployeeActive($employee);

        $this->assertTrue($result);
    }

    public function test_is_employee_active_returns_false_for_inactive(): void
    {
        $employee = Employee::factory()->create(['status' => 'Inactive']);

        $result = $this->service->isEmployeeActive($employee);

        $this->assertFalse($result);
    }

    public function test_get_employees_with_shift_counts_returns_empty_collection(): void
    {
        $employees = $this->service->getEmployeesWithShiftCounts();

        $this->assertCount(0, $employees);
    }

    public function test_get_employees_with_shift_counts_includes_zero_counts(): void
    {
        $employee = Employee::factory()->create();

        $employees = $this->service->getEmployeesWithShiftCounts();

        $this->assertCount(1, $employees);
        $this->assertEquals(0, $employees->first()->rotas_count);
    }
}
