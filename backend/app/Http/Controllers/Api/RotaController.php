<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRotaRequest;
use App\Http\Resources\RotaResource;
use App\Models\Employee;
use App\Models\Rota;
use App\Models\Shift;
use App\Services\ShiftOverlapService;
use App\Services\WeeklyHoursService;
use App\Services\ShiftLimitService;
use App\Services\HoursLimitService;
use Illuminate\Http\Request;

class RotaController extends Controller
{
    protected $overlapService;
    protected $hoursService;
    protected $limitService;
    protected $hoursLimitService;

    public function __construct(ShiftOverlapService $overlapService, WeeklyHoursService $hoursService, ShiftLimitService $limitService, HoursLimitService $hoursLimitService)
    {
        $this->overlapService = $overlapService;
        $this->hoursService = $hoursService;
        $this->limitService = $limitService;
        $this->hoursLimitService = $hoursLimitService;
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->get('per_page', 10);
        $query = Rota::query()->with(['employee', 'shift']);

        // Filter by date
        if ($request->has('date')) {
            $query->whereHas('shift', function ($q) use ($request) {
                $q->whereDate('date', $request->date);
            });
        }

        // Filter by week (start date)
        if ($request->has('week_start')) {
            $weekStart = \Carbon\Carbon::parse($request->week_start)->startOfWeek();
            $weekEnd = $weekStart->copy()->endOfWeek();
            
            $query->whereHas('shift', function ($q) use ($weekStart, $weekEnd) {
                $q->whereBetween('date', [$weekStart->format('Y-m-d'), $weekEnd->format('Y-m-d')]);
            });
        }

        // Filter by employee_id
        if ($request->has('employee_id')) {
            $query->where('employee_id', $request->employee_id);
        }

        $rotas = $query->paginate($perPage);

        return RotaResource::collection($rotas);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreRotaRequest $request)
    {
        $employee = Employee::findOrFail($request->employee_id);
        $shift = Shift::findOrFail($request->shift_id);

        // Validate shift exists and has required data
        if (!$shift || !$shift->date) {
            return response()->json([
                'message' => 'Invalid shift: shift date is required',
            ], 422);
        }

        // Business logic: Check if employee is active
        if ($employee->status !== 'Active') {
            return response()->json([
                'message' => 'Cannot assign shift to inactive employee',
            ], 422);
        }

        // Business logic: Check for overlapping shifts
        if ($this->overlapService->checkOverlap($employee, $shift)) {
            return response()->json([
                'message' => 'Employee already has an overlapping shift on this date',
            ], 422);
        }

        // Business logic: Check hours limits (total, year, month, week, day)
        $hoursLimitCheck = $this->hoursLimitService->checkAllLimits($employee, $shift);
        if (!$hoursLimitCheck['passed']) {
            $violationMessages = array_map(function ($violation) {
                return $violation['message'];
            }, $hoursLimitCheck['violations']);
            
            return response()->json([
                'message' => 'Assigning this shift would exceed hours limits: ' . implode(', ', $violationMessages),
                'hours_limit_check' => $hoursLimitCheck,
            ], 422);
        }

        // Business logic: Check shift count limits
        $limitCheck = $this->limitService->checkAllLimits($employee, $shift);
        if (!$limitCheck['passed']) {
            $violationMessages = array_map(function ($violation) {
                return $violation['message'];
            }, $limitCheck['violations']);
            
            return response()->json([
                'message' => 'Assigning this shift would exceed shift count limits: ' . implode(', ', $violationMessages),
                'limit_check' => $limitCheck,
            ], 422);
        }

        $rota = Rota::create([
            'employee_id' => $employee->id,
            'shift_id' => $shift->id,
            'notes' => $request->notes,
        ]);
        $rota->load(['employee', 'shift']);

        return (new RotaResource($rota))
            ->response()
            ->setStatusCode(201)
            ->withHeaders(['X-Message' => 'Employee assigned to shift successfully']);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $rota = Rota::findOrFail($id);

        $validated = $request->validate([
            'employee_id' => 'sometimes|exists:employees,id',
            'shift_id' => 'sometimes|exists:shifts,id',
            'notes' => 'nullable|string|max:1000',
        ]);

        // If employee_id or shift_id is being updated, re-run business logic checks
        if (isset($validated['employee_id']) || isset($validated['shift_id'])) {
            $employee = Employee::findOrFail($validated['employee_id'] ?? $rota->employee_id);
            $shift = Shift::findOrFail($validated['shift_id'] ?? $rota->shift_id);

            // Validate shift exists and has required data
            if (!$shift || !$shift->date) {
                return response()->json([
                    'message' => 'Invalid shift: shift date is required',
                ], 422);
            }

            // Check if employee is active
            if ($employee->status !== 'Active') {
                return response()->json([
                    'message' => 'Cannot assign shift to inactive employee',
                ], 422);
            }

            // Check for overlapping shifts (excluding current assignment)
            if ($this->overlapService->checkOverlap($employee, $shift, $rota->id)) {
                return response()->json([
                    'message' => 'Employee already has an overlapping shift on this date',
                ], 422);
            }

            // Check hours limits (exclude current rota)
            $hoursLimitCheck = $this->hoursLimitService->checkAllLimits($employee, $shift, $rota->id);
            if (!$hoursLimitCheck['passed']) {
                $violationMessages = array_map(function ($violation) {
                    return $violation['message'];
                }, $hoursLimitCheck['violations']);
                
                return response()->json([
                    'message' => 'Assigning this shift would exceed hours limits: ' . implode(', ', $violationMessages),
                    'hours_limit_check' => $hoursLimitCheck,
                ], 422);
            }

            // Check shift count limits (exclude current rota)
            $limitCheck = $this->limitService->checkAllLimits($employee, $shift, $rota->id);
            if (!$limitCheck['passed']) {
                $violationMessages = array_map(function ($violation) {
                    return $violation['message'];
                }, $limitCheck['violations']);
                
                return response()->json([
                    'message' => 'Assigning this shift would exceed shift count limits: ' . implode(', ', $violationMessages),
                    'limit_check' => $limitCheck,
                ], 422);
            }
        }

        $rota->update($validated);
        $rota->load(['employee', 'shift']);

        return (new RotaResource($rota))
            ->response()
            ->withHeaders(['X-Message' => 'Rota assignment updated successfully']);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $rota = Rota::findOrFail($id);
        $rota->delete();

        return response()->json([
            'message' => 'Rota assignment removed successfully',
        ]);
    }
}
