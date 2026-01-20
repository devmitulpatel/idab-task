<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEmployeeHoursLimitRequest extends FormRequest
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
            'employee_id' => 'nullable|integer|exists:employees,id',
            'limit_type' => 'required|in:total,year,month,week,day',
            'limit_value' => 'required|numeric|min:0',
            'enabled' => 'sometimes|boolean',
        ];
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        // Convert empty string to null for employee_id
        if ($this->has('employee_id') && $this->employee_id === '') {
            $this->merge(['employee_id' => null]);
        }
    }
}
