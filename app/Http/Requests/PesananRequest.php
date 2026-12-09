<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PesananRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nama_pembeli' => ['required', 'string', 'max:255'],
            'no_hp' => ['nullable', 'string', 'max:20'],
            'tipe_pesanan' => ['required', 'in:dine_in,take_away'],
            'metode_bayar' => ['required', 'in:cash,transfer,qris'],
            'bukti_bayar' => ['required_if:metode_bayar,transfer,qris', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.menu_id' => ['required', 'exists:menu,id'],
            'items.*.jumlah' => ['required', 'integer', 'min:1'],
            'items.*.catatan' => ['nullable', 'string', 'max:500'],
            'items.*.lauk_ids' => ['nullable', 'array'],
            'items.*.lauk_ids.*' => ['integer', 'distinct'],
        ];
    }
}
