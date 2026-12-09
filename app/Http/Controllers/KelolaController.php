<?php

namespace App\Http\Controllers;

use App\Http\Requests\LaukRequest;
use App\Http\Requests\MenuRequest;
use App\Models\Kategori;
use App\Models\Lauk;
use App\Models\Menu;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class KelolaController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Kantin/Kelola', [
            'kategoris' => Kategori::orderBy('id')->get(['id', 'nama_kategori as nama']),
            'lauks' => Lauk::orderBy('nama')->get()->map(fn (Lauk $l) => [
                'id' => $l->id,
                'nama' => $l->nama,
                'harga' => (float) $l->harga,
                'tersedia' => $l->tersedia,
            ]),
            'menus' => Menu::with('lauk:id')->withCount('detailPesanans')->orderBy('nama')->get()->map(fn (Menu $m) => [
                'id' => $m->id,
                'kategori_id' => $m->kategori_id,
                'nama' => $m->nama,
                'deskripsi' => $m->deskripsi,
                'harga' => (float) $m->harga,
                'stok' => $m->stok,
                'tersedia' => $m->tersedia,
                'foto' => $m->foto ? asset('storage/'.$m->foto) : null,
                'pernah_dipesan' => $m->detail_pesanans_count > 0,
                'lauk_ids' => $m->lauk->pluck('id')->values(),
            ]),
        ]);
    }

    public function simpanMenu(MenuRequest $request, ?Menu $menu = null): RedirectResponse
    {
        $data = $request->safe()->except(['lauk_ids', 'foto', 'hapus_foto']);

        if ($request->hasFile('foto')) {
            $this->hapusFoto($menu);
            $data['foto'] = $request->file('foto')->store('menu', 'public');
        } elseif ($request->boolean('hapus_foto')) {
            $this->hapusFoto($menu);
            $data['foto'] = null;
        }

        $menu = $menu?->exists ? tap($menu)->update($data) : Menu::create($data);
        $menu->lauk()->sync($request->validated('lauk_ids') ?? []);

        return back();
    }

    public function toggleMenu(Menu $menu): RedirectResponse
    {
        $menu->update(['tersedia' => ! $menu->tersedia]);

        return back();
    }

    public function hapusMenu(Menu $menu): RedirectResponse
    {
        // Menu yang sudah pernah dipesan tidak dihapus agar riwayat pesanan aman.
        if ($menu->detailPesanans()->exists()) {
            return back()->withErrors(['hapus' => 'Menu sudah pernah dipesan. Nonaktifkan saja.']);
        }

        $this->hapusFoto($menu);
        $menu->delete();

        return back();
    }

    private function hapusFoto(?Menu $menu): void
    {
        if ($menu?->foto) {
            Storage::disk('public')->delete($menu->foto);
        }
    }

    public function simpanLauk(LaukRequest $request, ?Lauk $lauk = null): RedirectResponse
    {
        $lauk?->exists ? $lauk->update($request->validated()) : Lauk::create($request->validated());

        return back();
    }

    public function hapusLauk(Lauk $lauk): RedirectResponse
    {
        $lauk->delete();

        return back();
    }
}
