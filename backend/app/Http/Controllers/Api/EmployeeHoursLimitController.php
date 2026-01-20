<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEmployeeHoursLimitRequest;
use App\Http\Resources\EmployeeHoursLimitResource;
use App\Models\EmployeeHoursLimit;
use Illuminate\Http\Request;

class EmployeeHoursLimitController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = EmployeeHoursLimit::query()->with('employee');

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

        return EmployeeHoursLimitResource::collection($limits);
    }

    /**
     * Get all limits for a specific employee.
     */
    public function getForEmployee(int $employeeId)
    {
        $limits = EmployeeHoursLimit::where('employee_id', $employeeId)
            ->with('employee')
            ->get();

        return EmployeeHoursLimitResource::collection($limits);
    }

    /**
     * Get all global limits (employee_id is null).
     */
    public function getGlobal()
    {
        $limits = EmployeeHoursLimit::whereNull('employee_id')
            ->get();

        return EmployeeHoursLimitResource::collection($limits);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreEmployeeHoursLimitRequest $request)
    {
        // Normalize employee_id: convert empty string to null, ensure integer if provided
        $employeeId = $request->employee_id;
        if ($employeeId === '' || $employeeId === null) {
            $employeeId = null;
        } else {
            $employeeId = (int) $employeeId;
        }

        // Upsert based on employee_id and limit_type
        $limit = EmployeeHoursLimit::updateOrCreate(
            [
                'employee_id' => $employeeId,
                'limit_type' => $request->limit_type,
            ],
            [
                'limit_value' => (float) $request->limit_value,
                'enabled' => $request->input('enabled', true),
            ]
        );

        $limit->load('employee');

        return (new EmployeeHoursLimitResource($limit))
            ->response()
            ->setStatusCode(201)
            ->withHeaders(['X-Message' => 'Hours limit created/updated successfully']);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $limit = EmployeeHoursLimit::with('employee')->findOrFail($id);

        return new EmployeeHoursLimitResource($limit);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'limit_value' => 'sometimes|numeric|min:0',
            'enabled' => 'sometimes|boolean',
            // Note: employee_id and limit_type are not allowed to be changed via update
        ]);

        $limit = EmployeeHoursLimit::findOrFail($id);
        $limit->update($validated);
        $limit->load('employee');

        return (new EmployeeHoursLimitResource($limit))
            ->response()
            ->withHeaders(['X-Message' => 'Hours limit updated successfully']);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $limit = EmployeeHoursLimit::findOrFail($id);
        $limit->delete();

        return response()->json([
            'message' => 'Hours limit deleted successfully',
        ]);
    }
}
