<?php

namespace App\Http\Controllers;

use App\Http\Requests\PesananRequest;
use App\Services\PesananService;
use Illuminate\Http\RedirectResponse;

class PesananController extends Controller
{
    public function store(PesananRequest $request, PesananService $service): RedirectResponse
    {
        $pesanan = $service->buat($request->validated());

        return redirect()->route('antrean', ['kode' => $pesanan->kode_pesanan]);
    }
}
