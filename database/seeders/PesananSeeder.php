<?php

namespace Database\Seeders;

use App\Models\DetailPesanan;
use App\Models\Menu;
use App\Models\Pesanan;
use Illuminate\Database\Seeder;

class PesananSeeder extends Seeder
{
    public function run(): void
    {
        $menus = Menu::all();

        if ($menus->isEmpty()) {
            return;
        }

        // Pesanan 1
        $pesanan1 = Pesanan::firstOrCreate(
            ['kode_pesanan' => 'ORD-20261101-001'],
            [
                'nama_pembeli' => 'Budi Santoso',
                'no_hp'        => '081234567890',
                'total'        => 0,
                'metode_bayar' => 'cash',
                'status'       => 'selesai',
                'waktu'        => now(),
            ]
        );

        $items1 = [
            ['nama' => 'Nasi Goreng Spesial', 'jumlah' => 2],
            ['nama' => 'Es Teh Manis',        'jumlah' => 2],
        ];

        $total1 = 0;
        foreach ($items1 as $item) {
            $menu = $menus->where('nama', $item['nama'])->first();
            if ($menu) {
                DetailPesanan::firstOrCreate(
                    ['pesanan_id' => $pesanan1->id, 'menu_id' => $menu->id],
                    [
                        'jumlah'       => $item['jumlah'],
                        'harga_satuan' => $menu->harga,
                        'catatan'      => null,
                    ]
                );
                $total1 += $menu->harga * $item['jumlah'];
            }
        }
        $pesanan1->update(['total' => $total1]);

        // Pesanan 2
        $pesanan2 = Pesanan::firstOrCreate(
            ['kode_pesanan' => 'ORD-20261101-002'],
            [
                'nama_pembeli' => 'Siti Aminah',
                'no_hp'        => '089876543210',
                'total'        => 0,
                'metode_bayar' => 'transfer',
                'status'       => 'diproses',
                'waktu'        => now(),
            ]
        );

        $items2 = [
            ['nama' => 'Nasi Ayam Geprek', 'jumlah' => 1, 'catatan' => 'Level pedas 3'],
            ['nama' => 'Jus Alpukat',      'jumlah' => 1, 'catatan' => null],
            ['nama' => 'Kentang Goreng',   'jumlah' => 1, 'catatan' => 'Tambah saus sambal'],
        ];

        $total2 = 0;
        foreach ($items2 as $item) {
            $menu = $menus->where('nama', $item['nama'])->first();
            if ($menu) {
                DetailPesanan::firstOrCreate(
                    ['pesanan_id' => $pesanan2->id, 'menu_id' => $menu->id],
                    [
                        'jumlah'       => $item['jumlah'],
                        'harga_satuan' => $menu->harga,
                        'catatan'      => $item['catatan'] ?? null,
                    ]
                );
                $total2 += $menu->harga * $item['jumlah'];
            }
        }
        $pesanan2->update(['total' => $total2]);

        // Pesanan 3
        $pesanan3 = Pesanan::firstOrCreate(
            ['kode_pesanan' => 'ORD-20261101-003'],
            [
                'nama_pembeli' => 'Andi Pratama',
                'no_hp'        => '082112345678',
                'total'        => 0,
                'metode_bayar' => 'cash',
                'status'       => 'menunggu',
                'waktu'        => now(),
            ]
        );

        $items3 = [
            ['nama' => 'Nasi Uduk Komplit', 'jumlah' => 3, 'catatan' => 'Sambal banyakin'],
            ['nama' => 'Teh Hangat',        'jumlah' => 3, 'catatan' => null],
            ['nama' => 'Cireng Isi',        'jumlah' => 2, 'catatan' => null],
        ];

        $total3 = 0;
        foreach ($items3 as $item) {
            $menu = $menus->where('nama', $item['nama'])->first();
            if ($menu) {
                DetailPesanan::firstOrCreate(
                    ['pesanan_id' => $pesanan3->id, 'menu_id' => $menu->id],
                    [
                        'jumlah'       => $item['jumlah'],
                        'harga_satuan' => $menu->harga,
                        'catatan'      => $item['catatan'] ?? null,
                    ]
                );
                $total3 += $menu->harga * $item['jumlah'];
            }
        }
        $pesanan3->update(['total' => $total3]);
    }
}

