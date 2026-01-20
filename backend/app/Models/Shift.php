<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class Shift extends Model
{
    use HasFactory;
    protected $fillable = [
        'title',
        'date',
        'start_time',
        'end_time',
        'status',
    ];

    protected $casts = [
        'date' => 'date',
    ];

    /**
     * Get the rota assignments for the shift.
     */
    public function rotas(): HasMany
    {
        return $this->hasMany(Rota::class);
    }
}
