<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Employee extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'email',
        'role',
        'status',
    ];

    /**
     * Get the rota assignments for the employee.
     */
    public function rotas(): HasMany
    {
        return $this->hasMany(Rota::class);
    }

    /**
     * Get the shift limits for the employee.
     */
    public function shiftLimits(): HasMany
    {
        return $this->hasMany(EmployeeShiftLimit::class);
    }

    /**
     * Get the hours limits for the employee.
     */
    public function hoursLimits(): HasMany
    {
        return $this->hasMany(EmployeeHoursLimit::class);
    }

    /**
     * Check if employee is active.
     */
    public function isActive(): bool
    {
        return $this->status === 'Active';
    }

    /**
     * Get shift limit for a specific limit type.
     *
     * @param string $limitType
     * @return int|null
     */
    public function getShiftLimit(string $limitType): ?int
    {
        return EmployeeShiftLimit::getEffectiveLimit($this, $limitType);
    }
}
