<?php

namespace App\Http\Requests;

use App\Services\ShiftOverlapService;
use Illuminate\Foundation\Http\FormRequest;

class StoreShiftRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'date' => 'required|date',
            'start_time' => 'required|date_format:H:i:s',
            'end_time' => 'required|date_format:H:i:s|after:start_time',
            'status' => 'required|string|in:Scheduled,Active,Completed,Cancelled',
        ];
    }

    /**
     * Configure the validator instance.
     */
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $startTime = $this->input('start_time');
            $endTime = $this->input('end_time');
            $date = $this->input('date');
            $status = $this->input('status');

            // Additional validation: end_time should be after start_time
            // This is already handled by 'after:start_time' rule, but we add custom logic for midnight crossover
            if ($startTime && $endTime) {
                $start = \Carbon\Carbon::parse($date . ' ' . $startTime);
                $end = \Carbon\Carbon::parse($date . ' ' . $endTime);

                // Allow midnight crossover (e.g., 22:00 to 06:00)
                // If end is before start, it means it crosses midnight, which is acceptable
                if ($end <= $start) {
                    $end->addDay();
                }

                // Still validate that there's a reasonable time difference
                if ($start->diffInHours($end) > 24) {
                    $validator->errors()->add('end_time', 'Shift duration cannot exceed 24 hours.');
                }
            }

            // Check for overlapping shifts (all statuses: Scheduled, Completed, Cancelled)
            if ($startTime && $endTime && $date) {
                $overlapService = app(ShiftOverlapService::class);
                if ($overlapService->checkShiftOverlap($date, $startTime, $endTime)) {
                    $validator->errors()->add('start_time', 'This shift overlaps with an existing shift on the same date.');
                    $validator->errors()->add('end_time', 'This shift overlaps with an existing shift on the same date.');
                }
            }
        });
    }
}
