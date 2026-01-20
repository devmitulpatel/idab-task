<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Services\TimeFormatService;

class SettingsResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $timeFormatService = app(TimeFormatService::class);
        
        // Access collection or array data
        $timeFormat = $this->resource->get('time_format') ?? '12';
        $timezone = $this->resource->get('timezone') ?? 'UTC';
        
        $timezoneOffset = $timeFormatService->getTimezoneOffset($timezone);
        
        // Format timezone display string
        try {
            $carbon = \Carbon\Carbon::now($timezone);
            $abbreviation = $carbon->format('T');
            $timezoneDisplay = "{$abbreviation} (UTC{$timezoneOffset})";
        } catch (\Exception $e) {
            $timezoneDisplay = "UTC{$timezoneOffset}";
        }
        
        // Get shift limit defaults from collection
        $shiftLimitTotal = $this->resource->get('shift_limit_total_default');
        $shiftLimitYear = $this->resource->get('shift_limit_year_default');
        $shiftLimitMonth = $this->resource->get('shift_limit_month_default');
        $shiftLimitWeek = $this->resource->get('shift_limit_week_default');
        $shiftLimitDay = $this->resource->get('shift_limit_day_default');
        
        // Get hours limit defaults from collection
        $hoursLimitTotal = $this->resource->get('hours_limit_total_default');
        $hoursLimitYear = $this->resource->get('hours_limit_year_default');
        $hoursLimitMonth = $this->resource->get('hours_limit_month_default');
        $hoursLimitWeek = $this->resource->get('hours_limit_week_default');
        $hoursLimitDay = $this->resource->get('hours_limit_day_default');
        
        return [
            'time_format' => $timeFormat,
            'timezone' => $timezone,
            'timezone_offset' => $timezoneOffset,
            'timezone_display' => $timezoneDisplay,
            'shift_limit_total_default' => $shiftLimitTotal !== null ? (int) $shiftLimitTotal : null,
            'shift_limit_year_default' => $shiftLimitYear !== null ? (int) $shiftLimitYear : null,
            'shift_limit_month_default' => $shiftLimitMonth !== null ? (int) $shiftLimitMonth : null,
            'shift_limit_week_default' => $shiftLimitWeek !== null ? (int) $shiftLimitWeek : null,
            'shift_limit_day_default' => $shiftLimitDay !== null ? (int) $shiftLimitDay : null,
            'hours_limit_total_default' => $hoursLimitTotal !== null ? (float) $hoursLimitTotal : null,
            'hours_limit_year_default' => $hoursLimitYear !== null ? (float) $hoursLimitYear : null,
            'hours_limit_month_default' => $hoursLimitMonth !== null ? (float) $hoursLimitMonth : null,
            'hours_limit_week_default' => $hoursLimitWeek !== null ? (float) $hoursLimitWeek : null,
            'hours_limit_day_default' => $hoursLimitDay !== null ? (float) $hoursLimitDay : null,
        ];
    }
}
