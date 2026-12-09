<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LaukRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nama' => ['required', 'string', 'max:255'],
            'harga' => ['required', 'numeric', 'min:0'],
            'tersedia' => ['required', 'boolean'],
        ];
    }
}
