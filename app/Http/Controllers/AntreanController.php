<?php

namespace App\Http\Controllers;

use App\Models\Pesanan;
use App\Services\PesananService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AntreanController extends Controller
{
    public function index(Request $request, PesananService $service): Response
    {
        $kode = $request->string('kode')->trim()->toString();

        // Nomor antrean (A-001, a-001, atau 001) direset tiap hari, jadi dicari di pesanan hari ini saja.
        $nomor = strtoupper($kode);
        if (ctype_digit($nomor)) {
            $nomor = 'A-'.str_pad($nomor, 3, '0', STR_PAD_LEFT);
        }

        $pesanan = $kode !== ''
            ? Pesanan::with('detailPesanans.menu')
                ->where(fn ($q) => $q->where('kode_pesanan', $kode)
                    ->orWhere(fn ($q) => $q->where('nomor_antrean', $nomor)->whereDate('waktu', today())))
                ->latest('waktu')
                ->first()
            : null;

        $semua = Pesanan::with('detailPesanans.menu')
            ->whereIn('status', ['menunggu', 'diproses', 'siap'])
            ->orderBy('waktu')
            ->get();

        $aktif = $semua->map(fn (Pesanan $p) => [
            'nomor' => $p->nomor_antrean ?? $p->kode_pesanan,
            'status' => $p->status,
        ]);

        return Inertia::render('Kantin/Antrean', [
            'kode' => $kode,
            'pesanan' => $pesanan ? $service->format($pesanan) : null,
            'aktif' => $aktif,
            'pesanans' => $semua->map(fn (Pesanan $p) => $service->format($p))->values(),
        ]);
    }
}
