<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEmployeeShiftLimitRequest;
use App\Http\Resources\EmployeeShiftLimitResource;
use App\Models\EmployeeShiftLimit;
use Illuminate\Http\Request;

class EmployeeShiftLimitController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = EmployeeShiftLimit::query()->with('employee');

        // Filter by employee_id
        if ($request->has('employee_id')) {
            if ($request->employee_id === 'null' || $request->employee_id === null) {
                // Get global limits (employee_id is null)
                $query->whereNull('employee_id');
            } else {
                $query->where('employee_id', $request->employee_id);
            }
        }

        // Filter by limit_type
        if ($request->has('limit_type')) {
            $query->where('limit_type', $request->limit_type);
        }

        // Filter by enabled
        if ($request->has('enabled')) {
            $query->where('enabled', filter_var($request->enabled, FILTER_VALIDATE_BOOLEAN));
        }

        $limits = $query->get();

        return EmployeeShiftLimitResource::collection($limits);
    }

    /**
     * Get all limits for a specific employee.
     */
    public function getForEmployee(int $employeeId)
    {
        $limits = EmployeeShiftLimit::where('employee_id', $employeeId)
            ->with('employee')
            ->get();

        return EmployeeShiftLimitResource::collection($limits);
    }

    /**
     * Get all global limits (employee_id is null).
     */
    public function getGlobal()
    {
        $limits = EmployeeShiftLimit::whereNull('employee_id')
            ->get();

        return EmployeeShiftLimitResource::collection($limits);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreEmployeeShiftLimitRequest $request)
    {
        // Normalize employee_id: convert empty string to null, ensure integer if provided
        $employeeId = $request->employee_id;
        if ($employeeId === '' || $employeeId === null) {
            $employeeId = null;
        } else {
            $employeeId = (int) $employeeId;
        }

        // Upsert based on employee_id and limit_type
        $limit = EmployeeShiftLimit::updateOrCreate(
            [
                'employee_id' => $employeeId,
                'limit_type' => $request->limit_type,
            ],
            [
                'limit_value' => (int) $request->limit_value,
                'enabled' => $request->input('enabled', true),
            ]
        );

        $limit->load('employee');

        return (new EmployeeShiftLimitResource($limit))
            ->response()
            ->setStatusCode(201)
            ->withHeaders(['X-Message' => 'Shift limit created/updated successfully']);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $limit = EmployeeShiftLimit::with('employee')->findOrFail($id);

        return new EmployeeShiftLimitResource($limit);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'limit_value' => 'sometimes|integer|min:1',
            'enabled' => 'sometimes|boolean',
            // Note: employee_id and limit_type are not allowed to be changed via update
        ]);

        $limit = EmployeeShiftLimit::findOrFail($id);
        $limit->update($validated);
        $limit->load('employee');

        return (new EmployeeShiftLimitResource($limit))
            ->response()
            ->withHeaders(['X-Message' => 'Shift limit updated successfully']);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $limit = EmployeeShiftLimit::findOrFail($id);
        $limit->delete();

        return response()->json([
            'message' => 'Shift limit deleted successfully',
        ]);
    }
}
