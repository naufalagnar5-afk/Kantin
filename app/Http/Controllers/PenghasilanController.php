<?php

namespace App\Http\Controllers;

use App\Http\Requests\SimpanBulanRequest;
use App\Services\PenghasilanService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PenghasilanController extends Controller
{
    public function index(Request $request, PenghasilanService $service): Response
    {
        $rentang = in_array($request->query('rentang'), PenghasilanService::RENTANG, true)
            ? $request->query('rentang')
            : 'hari';

        return Inertia::render('Kantin/Penghasilan', [
            'rentang' => $rentang,
            'ringkasan' => $service->ringkasan($rentang),
            'bulan' => $service->daftarBulan(),
            'retensi' => PenghasilanService::RETENSI_BULAN,
        ]);
    }

    public function simpanBulan(SimpanBulanRequest $request, PenghasilanService $service): RedirectResponse
    {
        $service->tandaiSimpan($request->validated('periode'), $request->boolean('simpan'));

        return back();
    }
}
