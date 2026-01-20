<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\Shift;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ShiftTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
        $this->token = $this->user->createToken('test-token')->plainTextToken;
    }

    public function test_can_list_all_shifts(): void
    {
        Shift::factory()->count(3)->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/shifts');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'title', 'date', 'start_time', 'end_time', 'status'],
                ],
            ]);

        $this->assertCount(3, $response->json('data'));
    }

    public function test_can_create_shift(): void
    {
        $shiftData = [
            'title' => 'Morning Shift',
            'date' => now()->format('Y-m-d'),
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
            'status' => 'Scheduled',
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/shifts', $shiftData);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'data' => ['id', 'title', 'date', 'start_time', 'end_time', 'status'],
            ]);

        $this->assertDatabaseHas('shifts', [
            'title' => $shiftData['title'],
            'start_time' => $shiftData['start_time'],
            'end_time' => $shiftData['end_time'],
        ]);
    }

    public function test_can_view_shift_details(): void
    {
        $shift = Shift::factory()->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/shifts/' . $shift->id);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => ['id', 'title', 'date', 'start_time', 'end_time', 'status'],
            ])
            ->assertJson([
                'data' => [
                    'id' => $shift->id,
                    'title' => $shift->title,
                ],
            ]);
    }

    public function test_can_update_shift(): void
    {
        $shift = Shift::factory()->create(['title' => 'Old Title']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->putJson('/api/shifts/' . $shift->id, [
            'title' => 'New Title',
        ]);

        $response->assertStatus(200);

        $this->assertDatabaseHas('shifts', [
            'id' => $shift->id,
            'title' => 'New Title',
        ]);
    }

    public function test_can_delete_shift(): void
    {
        $shift = Shift::factory()->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->deleteJson('/api/shifts/' . $shift->id);

        $response->assertStatus(200);

        $this->assertDatabaseMissing('shifts', [
            'id' => $shift->id,
        ]);
    }

    public function test_cannot_create_shift_with_overlapping_times(): void
    {
        $date = now()->format('Y-m-d');

        // Create existing shift
        Shift::factory()->create([
            'date' => $date,
            'start_time' => '09:00:00',
            'end_time' => '17:00:00',
        ]);

        // Try to create overlapping shift
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->postJson('/api/shifts', [
            'title' => 'Overlapping Shift',
            'date' => $date,
            'start_time' => '10:00:00',
            'end_time' => '18:00:00',
            'status' => 'Scheduled',
        ]);

        // Should return validation error
        $response->assertStatus(422)
            ->assertJsonValidationErrors(['start_time', 'end_time']);
    }

    public function test_can_filter_shifts_by_date(): void
    {
        $today = now()->format('Y-m-d');
        $tomorrow = now()->addDay()->format('Y-m-d');

        Shift::factory()->create(['date' => $today]);
        Shift::factory()->create(['date' => $tomorrow]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/shifts?date=' . $today);

        $response->assertStatus(200);
        $this->assertEquals(1, count($response->json('data')));
    }

    public function test_can_filter_shifts_by_status(): void
    {
        Shift::factory()->create(['status' => 'Scheduled']);
        Shift::factory()->create(['status' => 'Completed']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token,
        ])->getJson('/api/shifts?status=Scheduled');

        $response->assertStatus(200);
        $this->assertEquals(1, count($response->json('data')));
    }
}
