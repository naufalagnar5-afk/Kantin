<?php

namespace App\Http\Controllers;

use App\Models\Kategori;
use App\Models\Menu;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Kantin/Menu', [
            'kategoris' => Kategori::orderBy('id')->get(['id', 'nama_kategori as nama']),
            'menus' => Menu::with('lauk')->orderBy('nama')->get()->map(fn (Menu $m) => [
                'id' => $m->id,
                'kategori_id' => $m->kategori_id,
                'nama' => $m->nama,
                'deskripsi' => $m->deskripsi,
                'harga' => (float) $m->harga,
                'foto' => $m->foto ? asset('storage/'.$m->foto) : null,
                'stok' => $m->stok,
                'tersedia' => $m->tersedia,
                'lauk' => $m->lauk->where('tersedia', true)->map(fn ($l) => [
                    'id' => $l->id,
                    'nama' => $l->nama,
                    'harga' => (float) $l->harga,
                ])->values(),
            ]),
        ]);
    }

    public function keranjang(): Response
    {
        return Inertia::render('Kantin/Keranjang', [
            'saran' => Menu::whereHas('kategori', fn ($q) => $q->where('nama_kategori', 'Minuman'))
                ->where('tersedia', true)
                ->where('stok', '>', 0)
                ->inRandomOrder()
                ->limit(4)
                ->get()
                ->map(fn (Menu $m) => [
                    'id' => $m->id,
                    'nama' => $m->nama,
                    'harga' => (float) $m->harga,
                    'foto' => $m->foto ? asset('storage/'.$m->foto) : null,
                    'stok' => $m->stok,
                ]),
        ]);
    }
}
