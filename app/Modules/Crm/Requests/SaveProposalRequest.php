<?php

namespace App\Modules\Crm\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveProposalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'opportunity_id' => ['required', 'integer'],
            'option_name' => ['required', 'string', 'max:255'],
            'average_consumption_kwh' => ['required', 'numeric', 'min:1'],
            'modules' => ['required', 'array', 'min:1'],
            'inverters' => ['required', 'array', 'min:1'],
            'system_kwp' => ['required', 'numeric', 'min:0.1'],
            'total_amount' => ['required', 'numeric', 'min:1'],
        ];
    }
}
