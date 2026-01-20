<?php

namespace App\Http\Resources;

use App\Models\Settings;
use App\Services\TimeFormatService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShiftResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        // Get global time format and timezone settings
        $timeFormat = Settings::getValue('time_format', '12');
        $timezone = Settings::getValue('timezone', 'UTC');
        $timeFormatService = app(TimeFormatService::class);
        
        // Format times according to global settings
        $startTimeFormatted = $this->start_time ? $timeFormatService->formatTime(
            $this->start_time,
            $timeFormat,
            $timezone
        ) : null;
        
        $endTimeFormatted = $this->end_time ? $timeFormatService->formatTime(
            $this->end_time,
            $timeFormat,
            $timezone
        ) : null;
        
        return [
            'id' => $this->id,
            'title' => $this->title,
            'date' => $this->date?->format('Y-m-d'),
            'date_formatted' => $this->date?->format('M d, Y'),
            'start_time' => $this->start_time,
            'end_time' => $this->end_time,
            'start_time_formatted' => $startTimeFormatted,
            'end_time_formatted' => $endTimeFormatted,
            'status' => $this->status,
            'status_badge' => [
                'label' => $this->status,
                'color' => match($this->status) {
                    'Scheduled' => 'blue',
                    'Completed' => 'green',
                    'Cancelled' => 'red',
                    default => 'gray',
                },
            ],
            'assigned_employees' => $this->when($this->relationLoaded('rotas'), function() {
                return EmployeeResource::collection($this->rotas->map(fn($rota) => $rota->employee));
            }),
            'rotas' => RotaResource::collection($this->whenLoaded('rotas')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
