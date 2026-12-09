<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateStatusPesananRequest;
use App\Models\Pesanan;
use App\Services\PesananService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DapurController extends Controller
{
    public function index(PesananService $service): Response
    {
        $aktif = Pesanan::with('detailPesanans.menu')
            ->whereIn('status', ['menunggu', 'diproses', 'siap'])
            ->orderBy('waktu')
            ->get();

        $selesaiHariIni = Pesanan::whereDate('waktu', today())->where('status', 'selesai');

        return Inertia::render('Kantin/Dapur', [
            'pesanans' => $aktif->map(fn (Pesanan $p) => $service->format($p, true))->values(),
            'stats' => [
                'selesai' => (clone $selesaiHariIni)->count(),
                'omzet' => (float) (clone $selesaiHariIni)->sum('total'),
            ],
        ]);
    }

    public function status(UpdateStatusPesananRequest $request, Pesanan $pesanan, PesananService $service): RedirectResponse
    {
        $service->ubahStatus($pesanan->load('detailPesanans'), $request->validated('status'));

        return back();
    }

    public function panggil(Pesanan $pesanan): RedirectResponse
    {
        $pesanan->increment('jumlah_panggilan');

        return back();
    }
}
