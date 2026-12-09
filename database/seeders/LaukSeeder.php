<?php

namespace Database\Seeders;

use App\Models\Lauk;
use App\Models\Menu;
use Illuminate\Database\Seeder;

class LaukSeeder extends Seeder
{
    public function run(): void
    {
        $lauks = [
            'Tempe' => 2000,
            'Tahu' => 2000,
            'Sayur' => 3000,
            'Sambal' => 4000,
            'Krupuk' => 5000,
            'Telur' => 6000,
        ];

        $ids = [];
        foreach ($lauks as $nama => $harga) {
            $ids[] = Lauk::updateOrCreate(['nama' => $nama], ['harga' => $harga, 'tersedia' => true])->id;
        }

        // Semua varian nasi bisa memilih lauk tambahan.
        Menu::where('nama', 'like', 'Nasi %')->get()->each(
            fn (Menu $menu) => $menu->lauk()->syncWithoutDetaching($ids)
        );
    }
}
