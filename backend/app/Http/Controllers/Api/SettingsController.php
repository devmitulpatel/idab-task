<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SettingsResource;
use App\Models\Settings;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class SettingsController extends Controller
{
    /**
     * Get all settings (public endpoint for time display).
     */
    public function index(Request $request)
    {
        // Get settings or use defaults
        $timeFormat = Settings::getValue('time_format', '12');
        $timezone = Settings::getValue('timezone', 'UTC');
        
        // Get shift limit defaults
        $shiftLimitTotal = Settings::getValue('shift_limit_total_default');
        $shiftLimitYear = Settings::getValue('shift_limit_year_default');
        $shiftLimitMonth = Settings::getValue('shift_limit_month_default');
        $shiftLimitWeek = Settings::getValue('shift_limit_week_default');
        $shiftLimitDay = Settings::getValue('shift_limit_day_default');
        
        // Get hours limit defaults
        $hoursLimitTotal = Settings::getValue('hours_limit_total_default');
        $hoursLimitYear = Settings::getValue('hours_limit_year_default');
        $hoursLimitMonth = Settings::getValue('hours_limit_month_default');
        $hoursLimitWeek = Settings::getValue('hours_limit_week_default');
        $hoursLimitDay = Settings::getValue('hours_limit_day_default');
        
        $settings = collect([
            'time_format' => $timeFormat,
            'timezone' => $timezone,
            'shift_limit_total_default' => $shiftLimitTotal ? (int) $shiftLimitTotal : null,
            'shift_limit_year_default' => $shiftLimitYear ? (int) $shiftLimitYear : null,
            'shift_limit_month_default' => $shiftLimitMonth ? (int) $shiftLimitMonth : null,
            'shift_limit_week_default' => $shiftLimitWeek ? (int) $shiftLimitWeek : null,
            'shift_limit_day_default' => $shiftLimitDay ? (int) $shiftLimitDay : null,
            'hours_limit_total_default' => $hoursLimitTotal ? (float) $hoursLimitTotal : null,
            'hours_limit_year_default' => $hoursLimitYear ? (float) $hoursLimitYear : null,
            'hours_limit_month_default' => $hoursLimitMonth ? (float) $hoursLimitMonth : null,
            'hours_limit_week_default' => $hoursLimitWeek ? (float) $hoursLimitWeek : null,
            'hours_limit_day_default' => $hoursLimitDay ? (float) $hoursLimitDay : null,
        ]);
        
        return new SettingsResource($settings);
    }

    /**
     * Update settings (requires authentication).
     */
    public function update(Request $request)
    {
        $validated = $request->validate([
            'time_format' => ['sometimes', 'string', 'in:12,24'],
            'timezone' => ['sometimes', 'string'],
            'shift_limit_total_default' => ['nullable', 'integer', 'min:1'],
            'shift_limit_year_default' => ['nullable', 'integer', 'min:1'],
            'shift_limit_month_default' => ['nullable', 'integer', 'min:1'],
            'shift_limit_week_default' => ['nullable', 'integer', 'min:1'],
            'shift_limit_day_default' => ['nullable', 'integer', 'min:1'],
            'hours_limit_total_default' => ['nullable', 'numeric', 'min:0'],
            'hours_limit_year_default' => ['nullable', 'numeric', 'min:0'],
            'hours_limit_month_default' => ['nullable', 'numeric', 'min:0'],
            'hours_limit_week_default' => ['nullable', 'numeric', 'min:0'],
            'hours_limit_day_default' => ['nullable', 'numeric', 'min:0'],
        ]);

        // Validate timezone if provided
        if (isset($validated['timezone'])) {
            try {
                // Test if timezone is valid by creating a Carbon instance
                Carbon::now($validated['timezone']);
            } catch (\Exception $e) {
                return response()->json([
                    'message' => 'Invalid timezone provided.',
                    'errors' => [
                        'timezone' => ['The provided timezone is not valid. Please use a valid IANA timezone identifier (e.g., America/New_York, Europe/London).'],
                    ],
                ], 422);
            }
        }

        $userId = $request->user() ? $request->user()->id : null;

        try {
            // Update settings
            if (isset($validated['time_format'])) {
                Settings::setValue('time_format', $validated['time_format'], $userId);
            }

            if (isset($validated['timezone'])) {
                Settings::setValue('timezone', $validated['timezone'], $userId);
            }

            // Update shift limit defaults (always update if key exists in request, even if null)
            if (array_key_exists('shift_limit_total_default', $validated)) {
                Settings::setValue('shift_limit_total_default', $validated['shift_limit_total_default'], $userId);
            }
            if (array_key_exists('shift_limit_year_default', $validated)) {
                Settings::setValue('shift_limit_year_default', $validated['shift_limit_year_default'], $userId);
            }
            if (array_key_exists('shift_limit_month_default', $validated)) {
                Settings::setValue('shift_limit_month_default', $validated['shift_limit_month_default'], $userId);
            }
            if (array_key_exists('shift_limit_week_default', $validated)) {
                Settings::setValue('shift_limit_week_default', $validated['shift_limit_week_default'], $userId);
            }
            if (array_key_exists('shift_limit_day_default', $validated)) {
                Settings::setValue('shift_limit_day_default', $validated['shift_limit_day_default'], $userId);
            }

            // Update hours limit defaults (always update if key exists in request, even if null)
            if (array_key_exists('hours_limit_total_default', $validated)) {
                Settings::setValue('hours_limit_total_default', $validated['hours_limit_total_default'], $userId);
            }
            if (array_key_exists('hours_limit_year_default', $validated)) {
                Settings::setValue('hours_limit_year_default', $validated['hours_limit_year_default'], $userId);
            }
            if (array_key_exists('hours_limit_month_default', $validated)) {
                Settings::setValue('hours_limit_month_default', $validated['hours_limit_month_default'], $userId);
            }
            if (array_key_exists('hours_limit_week_default', $validated)) {
                Settings::setValue('hours_limit_week_default', $validated['hours_limit_week_default'], $userId);
            }
            if (array_key_exists('hours_limit_day_default', $validated)) {
                Settings::setValue('hours_limit_day_default', $validated['hours_limit_day_default'], $userId);
            }

            // Get updated settings
            $timeFormat = Settings::getValue('time_format', '12');
            $timezone = Settings::getValue('timezone', 'UTC');
            $shiftLimitTotal = Settings::getValue('shift_limit_total_default');
            $shiftLimitYear = Settings::getValue('shift_limit_year_default');
            $shiftLimitMonth = Settings::getValue('shift_limit_month_default');
            $shiftLimitWeek = Settings::getValue('shift_limit_week_default');
            $shiftLimitDay = Settings::getValue('shift_limit_day_default');
            $hoursLimitTotal = Settings::getValue('hours_limit_total_default');
            $hoursLimitYear = Settings::getValue('hours_limit_year_default');
            $hoursLimitMonth = Settings::getValue('hours_limit_month_default');
            $hoursLimitWeek = Settings::getValue('hours_limit_week_default');
            $hoursLimitDay = Settings::getValue('hours_limit_day_default');
            
            $settings = collect([
                'time_format' => $timeFormat,
                'timezone' => $timezone,
                'shift_limit_total_default' => $shiftLimitTotal ? (int) $shiftLimitTotal : null,
                'shift_limit_year_default' => $shiftLimitYear ? (int) $shiftLimitYear : null,
                'shift_limit_month_default' => $shiftLimitMonth ? (int) $shiftLimitMonth : null,
                'shift_limit_week_default' => $shiftLimitWeek ? (int) $shiftLimitWeek : null,
                'shift_limit_day_default' => $shiftLimitDay ? (int) $shiftLimitDay : null,
                'hours_limit_total_default' => $hoursLimitTotal ? (float) $hoursLimitTotal : null,
                'hours_limit_year_default' => $hoursLimitYear ? (float) $hoursLimitYear : null,
                'hours_limit_month_default' => $hoursLimitMonth ? (float) $hoursLimitMonth : null,
                'hours_limit_week_default' => $hoursLimitWeek ? (float) $hoursLimitWeek : null,
                'hours_limit_day_default' => $hoursLimitDay ? (float) $hoursLimitDay : null,
            ]);

            return (new SettingsResource($settings))
                ->response()
                ->withHeaders(['X-Message' => 'Settings updated successfully']);
        } catch (\Exception $e) {
            \Log::error('Failed to update settings: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to update settings.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
