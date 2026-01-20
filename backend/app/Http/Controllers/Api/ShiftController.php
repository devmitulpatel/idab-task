<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreShiftRequest;
use App\Http\Resources\ShiftResource;
use App\Models\Shift;
use App\Services\ShiftOverlapService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ShiftController extends Controller
{
    protected $overlapService;

    public function __construct(ShiftOverlapService $overlapService)
    {
        $this->overlapService = $overlapService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Validate and limit per_page to prevent abuse
        $perPage = min(max((int) $request->get('per_page', 10), 1), 100);
        $query = Shift::query()->with('rotas.employee');

        // Filter by date if provided
        if ($request->has('date')) {
            $query->whereDate('date', $request->date);
        }

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date range
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('date', [$request->start_date, $request->end_date]);
        }

        $shifts = $query->paginate($perPage);

        return ShiftResource::collection($shifts);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreShiftRequest $request)
    {
        $shift = Shift::create($request->validated());
        $shift->load('rotas.employee');

        return (new ShiftResource($shift))
            ->response()
            ->setStatusCode(201)
            ->withHeaders(['X-Message' => 'Shift created successfully']);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $shift = Shift::with('rotas.employee')->findOrFail($id);

        return new ShiftResource($shift);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $shift = Shift::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'date' => 'sometimes|date',
            'start_time' => 'sometimes|date_format:H:i:s',
            'end_time' => 'sometimes|date_format:H:i:s|after:start_time',
            'status' => ['sometimes', 'string', Rule::in(['Scheduled', 'Active', 'Completed', 'Cancelled'])],
        ]);

        // Use existing values if not provided in update
        $date = $validated['date'] ?? $shift->date->format('Y-m-d');
        $startTime = $validated['start_time'] ?? $shift->start_time;
        $endTime = $validated['end_time'] ?? $shift->end_time;
        $status = $validated['status'] ?? $shift->status;

        // Check for overlapping shifts (all statuses: Scheduled, Completed, Cancelled)
        if ($this->overlapService->checkShiftOverlap($date, $startTime, $endTime, $shift->id)) {
            return response()->json([
                'message' => 'This shift overlaps with an existing shift on the same date.',
                'errors' => [
                    'start_time' => ['This shift overlaps with an existing shift on the same date.'],
                    'end_time' => ['This shift overlaps with an existing shift on the same date.'],
                ],
            ], 422);
        }

        $shift->update($validated);
        $shift->load('rotas.employee');

        return (new ShiftResource($shift))
            ->response()
            ->withHeaders(['X-Message' => 'Shift updated successfully']);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $shift = Shift::findOrFail($id);
        $shift->delete();

        return response()->json([
            'message' => 'Shift deleted successfully',
        ]);
    }
}
