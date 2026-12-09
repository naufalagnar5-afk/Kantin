<?php

namespace App\Services;

use App\Models\DetailPesanan;
use App\Models\Menu;
use App\Models\Pesanan;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PesananService
{
    /**
     * Buat pesanan baru. Harga selalu diambil dari database, bukan dari klien.
     *
     * @param  array{nama_pembeli: string, no_hp?: ?string, tipe_pesanan: string, metode_bayar: string, items: array<int, array{menu_id: int, jumlah: int, catatan?: ?string}>}  $data
     */
    public function buat(array $data): Pesanan
    {
        // Bukti bayar (QRIS/transfer) disimpan dulu; dihapus lagi jika pesanan gagal dibuat.
        $bukti = $data['metode_bayar'] !== 'cash' && ($data['bukti_bayar'] ?? null) instanceof UploadedFile
            ? $data['bukti_bayar']->store('bukti', 'public')
            : null;

        try {
            return $this->simpan($data, $bukti);
        } catch (\Throwable $e) {
            if ($bukti) {
                Storage::disk('public')->delete($bukti);
            }

            throw $e;
        }
    }

    private function simpan(array $data, ?string $bukti): Pesanan
    {
        return DB::transaction(function () use ($data, $bukti) {
            $items = collect($data['items']);
            $menus = Menu::with('lauk')->whereIn('id', $items->pluck('menu_id'))->lockForUpdate()->get()->keyBy('id');

            foreach ($items->groupBy('menu_id') as $menuId => $rows) {
                $menu = $menus[$menuId];

                if (! $menu->tersedia || $menu->stok < $rows->sum('jumlah')) {
                    throw ValidationException::withMessages([
                        'items' => "Stok {$menu->nama} tidak mencukupi.",
                    ]);
                }
            }

            $urut = Pesanan::whereDate('waktu', today())->count() + 1;
            $nomor = str_pad((string) $urut, 3, '0', STR_PAD_LEFT);

            $pesanan = Pesanan::create([
                'kode_pesanan' => 'ORD-'.now()->format('Ymd').'-'.$nomor.'-'.Str::upper(Str::random(4)),
                'nomor_antrean' => 'A-'.$nomor,
                'nama_pembeli' => $data['nama_pembeli'],
                'no_hp' => $data['no_hp'] ?? null,
                'tipe_pesanan' => $data['tipe_pesanan'],
                'metode_bayar' => $data['metode_bayar'],
                'bukti_bayar' => $bukti,
                'status' => 'menunggu',
                'total' => 0,
                'waktu' => now(),
            ]);

            $total = 0;

            foreach ($items as $row) {
                $menu = $menus[$row['menu_id']];

                // Lauk tambahan: harus tersedia untuk menu ini, harga dari database.
                $lauk = $menu->lauk->where('tersedia', true)->whereIn('id', $row['lauk_ids'] ?? []);

                if ($lauk->count() !== count($row['lauk_ids'] ?? [])) {
                    throw ValidationException::withMessages([
                        'items' => "Lauk untuk {$menu->nama} tidak tersedia.",
                    ]);
                }

                $catatan = collect([
                    $lauk->isNotEmpty() ? 'Lauk: '.$lauk->pluck('nama')->implode(', ') : null,
                    $row['catatan'] ?? null,
                ])->filter()->implode(' | ');

                $harga = $menu->harga + $lauk->sum('harga');

                DetailPesanan::create([
                    'pesanan_id' => $pesanan->id,
                    'menu_id' => $menu->id,
                    'jumlah' => $row['jumlah'],
                    'harga_satuan' => $harga,
                    'catatan' => $catatan ?: null,
                ]);

                $menu->decrement('stok', $row['jumlah']);
                $total += $harga * $row['jumlah'];
            }

            $pesanan->update(['total' => $total]);

            return $pesanan;
        });
    }

    /**
     * Ubah status; stok dikembalikan jika pesanan dibatalkan.
     * Pesanan yang sudah selesai/dibatalkan tidak bisa diubah lagi, agar stok tidak dihitung ganda.
     */
    public function ubahStatus(Pesanan $pesanan, string $status): void
    {
        DB::transaction(function () use ($pesanan, $status) {
            // Kunci baris pesanan agar dua request bersamaan tidak mengembalikan stok dua kali.
            $terkunci = Pesanan::whereKey($pesanan->id)->lockForUpdate()->firstOrFail();

            if ($terkunci->status === $status) {
                return;
            }

            if (in_array($terkunci->status, ['selesai', 'dibatalkan'], true)) {
                throw ValidationException::withMessages([
                    'status' => "Pesanan sudah {$terkunci->status} dan tidak bisa diubah lagi.",
                ]);
            }

            if ($status === 'dibatalkan') {
                foreach ($terkunci->detailPesanans as $detail) {
                    Menu::whereKey($detail->menu_id)->increment('stok', $detail->jumlah);
                }
            }

            $terkunci->update(['status' => $status]);
            $pesanan->status = $status;
        });
    }

    /** Bentuk data untuk frontend. No. HP hanya untuk staf. */
    public function format(Pesanan $pesanan, bool $untukStaf = false): array
    {
        return [
            'id' => $pesanan->id,
            'kode' => $pesanan->kode_pesanan,
            'nomor' => $pesanan->nomor_antrean ?? $pesanan->kode_pesanan,
            'nama' => $pesanan->nama_pembeli,
            'no_hp' => $untukStaf ? $pesanan->no_hp : null,
            'tipe' => $pesanan->tipe_pesanan,
            'metode' => $pesanan->metode_bayar,
            'bukti' => $untukStaf && $pesanan->bukti_bayar ? Storage::url($pesanan->bukti_bayar) : null,
            'status' => $pesanan->status,
            'total' => (float) $pesanan->total,
            'panggilan' => $pesanan->jumlah_panggilan,
            'waktu' => $pesanan->waktu?->toIso8601String(),
            'items' => $pesanan->detailPesanans->map(fn ($d) => [
                'nama' => $d->menu?->nama,
                'jumlah' => $d->jumlah,
                'harga' => (float) $d->harga_satuan,
                'catatan' => $d->catatan,
            ])->values(),
        ];
    }
}
