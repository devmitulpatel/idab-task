<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

class EmployeeHoursLimit extends Model
{
    protected $fillable = [
        'employee_id',
        'limit_type',
        'limit_value',
        'enabled',
    ];

    protected $casts = [
        'enabled' => 'boolean',
        'limit_value' => 'decimal:2',
    ];

    /**
     * Get the employee that owns the limit (nullable for global defaults).
     */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    /**
     * Scope a query to only include enabled limits.
     */
    public function scopeEnabled(Builder $query): Builder
    {
        return $query->where('enabled', true);
    }

    /**
     * Scope a query to only include global defaults.
     */
    public function scopeGlobal(Builder $query): Builder
    {
        return $query->whereNull('employee_id');
    }

    /**
     * Scope a query to only include limits for a specific employee.
     */
    public function scopeForEmployee(Builder $query, int $employeeId): Builder
    {
        return $query->where('employee_id', $employeeId);
    }

    /**
     * Get the effective limit for an employee considering global defaults and overrides.
     *
     * @param Employee $employee
     * @param string $limitType
     * @return float|null
     */
    public static function getEffectiveLimit(Employee $employee, string $limitType): ?float
    {
        // First check for employee-specific override
        $employeeLimit = static::where('employee_id', $employee->id)
            ->where('limit_type', $limitType)
            ->enabled()
            ->first();

        if ($employeeLimit) {
            return (float) $employeeLimit->limit_value;
        }

        // Fall back to global default
        $globalLimit = static::global()
            ->where('limit_type', $limitType)
            ->enabled()
            ->first();

        if ($globalLimit) {
            return (float) $globalLimit->limit_value;
        }

        // Also check settings table for global defaults
        $settingsKey = "hours_limit_{$limitType}_default";
        $settingsValue = \App\Models\Settings::getValue($settingsKey);

        if ($settingsValue !== null && is_numeric($settingsValue)) {
            return (float) $settingsValue;
        }

        return null;
    }
}
