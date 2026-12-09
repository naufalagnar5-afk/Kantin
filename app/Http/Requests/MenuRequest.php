<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MenuRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'kategori_id' => ['required', 'exists:kategori,id'],
            'nama' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string'],
            'harga' => ['required', 'numeric', 'min:0'],
            'foto' => ['nullable', 'image', 'max:2048'],
            'hapus_foto' => ['nullable', 'boolean'],
            'stok' => ['required', 'integer', 'min:0'],
            'tersedia' => ['required', 'boolean'],
            'lauk_ids' => ['nullable', 'array'],
            'lauk_ids.*' => ['integer', 'exists:lauk,id'],
        ];
    }
}
