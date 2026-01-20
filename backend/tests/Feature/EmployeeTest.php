<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EmployeeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
        $this->token = $this->user->createToken('test-token')->plainTextToken;
    }

    public function test_can_list_all_employees(): void
    {
        Employee::factory()->count(3)->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/employees');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'email', 'role', 'status', 'shift_count'],
                ],
            ]);

        $this->assertCount(3, $response->json('data'));
    }

    public function test_can_create_employee(): void
    {
        $employeeData = [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'role' => 'Staff',
            'status' => 'Active',
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/employees', $employeeData);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'data' => ['id', 'name', 'email', 'role', 'status'],
            ]);

        $this->assertDatabaseHas('employees', $employeeData);
    }

    public function test_cannot_create_employee_with_duplicate_email(): void
    {
        Employee::factory()->create(['email' => 'john@example.com']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/employees', [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'role' => 'Staff',
            'status' => 'Active',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_can_view_employee_details(): void
    {
        $employee = Employee::factory()->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/employees/' . $employee->id);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => ['id', 'name', 'email', 'role', 'status'],
            ])
            ->assertJson([
                'data' => [
                    'id' => $employee->id,
                    'name' => $employee->name,
                ],
            ]);
    }

    public function test_can_update_employee(): void
    {
        $employee = Employee::factory()->create(['name' => 'Old Name']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->putJson('/api/employees/' . $employee->id, [
            'name' => 'New Name',
        ]);

        $response->assertStatus(200);

        $this->assertDatabaseHas('employees', [
            'id' => $employee->id,
            'name' => 'New Name',
        ]);
    }

    public function test_can_deactivate_employee(): void
    {
        $employee = Employee::factory()->create(['status' => 'Active']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->deleteJson('/api/employees/' . $employee->id);

        $response->assertStatus(200);

        $this->assertDatabaseHas('employees', [
            'id' => $employee->id,
            'status' => 'Inactive',
        ]);
    }

    public function test_can_filter_employees_by_status(): void
    {
        Employee::factory()->create(['status' => 'Active']);
        Employee::factory()->create(['status' => 'Inactive']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/employees?status=Active');

        $response->assertStatus(200);
        $this->assertEquals(1, count($response->json('data')));
    }
}
