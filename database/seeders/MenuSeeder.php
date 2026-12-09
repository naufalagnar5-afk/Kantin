<?php

namespace Database\Seeders;

use App\Models\Kategori;
use App\Models\Menu;
use Illuminate\Database\Seeder;

class MenuSeeder extends Seeder
{
    public function run(): void
    {
        $menus = [
            // Makanan
            ['kategori' => 'Makanan', 'nama' => 'Ayam Geprek',          'deskripsi' => null,                                               'harga' => 15000, 'stok' => 50],
            ['kategori' => 'Makanan', 'nama' => 'Nasi Goreng Original', 'deskripsi' => null,                                               'harga' => 15000, 'stok' => 50],
            ['kategori' => 'Makanan', 'nama' => 'Nasi Goreng Cumi Asin', 'deskripsi' => null,                                              'harga' => 15000, 'stok' => 50],
            ['kategori' => 'Makanan', 'nama' => 'Nasi Goreng Teri',     'deskripsi' => null,                                               'harga' => 18000, 'stok' => 50],
            ['kategori' => 'Makanan', 'nama' => 'Sup Ubi',              'deskripsi' => null,                                               'harga' => 20000, 'stok' => 30],
            ['kategori' => 'Makanan', 'nama' => 'Nasi Kotak',           'deskripsi' => null,                                             'harga' => 15000, 'stok' => 30],
            ['kategori' => 'Makanan', 'nama' => 'Nasi Ayam',            'deskripsi' => null,                                               'harga' => 12000, 'stok' => 40],
            ['kategori' => 'Makanan', 'nama' => 'Nasi Ikan',            'deskripsi' => null,                                               'harga' => 10000, 'stok' => 40],
            ['kategori' => 'Makanan', 'nama' => 'Tahu Isi',             'deskripsi' => '2 pcs',                                            'harga' => 5000,  'stok' => 50],
            ['kategori' => 'Makanan', 'nama' => 'Risol Mayo',           'deskripsi' => '3 pcs',                                            'harga' => 10000, 'stok' => 40],
            ['kategori' => 'Makanan', 'nama' => 'Ubi Goreng',           'deskripsi' => '3 pcs',                                            'harga' => 5000,  'stok' => 50],
            ['kategori' => 'Makanan', 'nama' => 'Pisang Goreng',        'deskripsi' => '4 pcs',                                            'harga' => 5000,  'stok' => 50],
            ['kategori' => 'Makanan', 'nama' => 'Kroket Singkong',      'deskripsi' => '2 pcs',                                            'harga' => 5000,  'stok' => 50],

            // Minuman
            ['kategori' => 'Minuman', 'nama' => 'Es Teh',               'deskripsi' => null, 'harga' => 5000,  'stok' => 100],
            ['kategori' => 'Minuman', 'nama' => 'Green Tea',            'deskripsi' => null, 'harga' => 10000, 'stok' => 50],
            ['kategori' => 'Minuman', 'nama' => 'Thai Tea',             'deskripsi' => null, 'harga' => 10000, 'stok' => 50],
            ['kategori' => 'Minuman', 'nama' => 'Dark Chocolate',       'deskripsi' => null, 'harga' => 10000, 'stok' => 50],
            ['kategori' => 'Minuman', 'nama' => 'Tiramisu',             'deskripsi' => null, 'harga' => 10000, 'stok' => 50],
            ['kategori' => 'Minuman', 'nama' => 'Red Velvet',           'deskripsi' => null, 'harga' => 10000, 'stok' => 50],
            ['kategori' => 'Minuman', 'nama' => 'Capucino',             'deskripsi' => null, 'harga' => 10000, 'stok' => 50],
            ['kategori' => 'Minuman', 'nama' => 'Bear Brand',           'deskripsi' => null, 'harga' => 12000, 'stok' => 40],
            ['kategori' => 'Minuman', 'nama' => 'You C1000',            'deskripsi' => null, 'harga' => 10000, 'stok' => 40],
            ['kategori' => 'Minuman', 'nama' => 'Air Mineral 330 ml',   'deskripsi' => null, 'harga' => 3000,  'stok' => 100],
            ['kategori' => 'Minuman', 'nama' => 'Air Mineral 600 ml',   'deskripsi' => null, 'harga' => 5000,  'stok' => 100],

            // Es Krim (Aice)
            ['kategori' => 'Es Krim', 'nama' => 'Aice Mochi Vanilla',        'deskripsi' => null, 'harga' => 4000, 'stok' => 20],
            ['kategori' => 'Es Krim', 'nama' => 'Aice Watermelon',           'deskripsi' => null, 'harga' => 3500, 'stok' => 20],
            ['kategori' => 'Es Krim', 'nama' => 'Aice Milk Melon',           'deskripsi' => null, 'harga' => 3500, 'stok' => 20],
            ['kategori' => 'Es Krim', 'nama' => 'Aice Taro',                 'deskripsi' => null, 'harga' => 3500, 'stok' => 20],
            ['kategori' => 'Es Krim', 'nama' => 'Aice Sweet Corn',           'deskripsi' => null, 'harga' => 4500, 'stok' => 20],
            ['kategori' => 'Es Krim', 'nama' => 'Aice Strawberry Crisp',     'deskripsi' => null, 'harga' => 4500, 'stok' => 20],
            ['kategori' => 'Es Krim', 'nama' => 'Aice Mango Slush',          'deskripsi' => null, 'harga' => 6000, 'stok' => 20],
            ['kategori' => 'Es Krim', 'nama' => 'Aice Chocolate Crispy',     'deskripsi' => null, 'harga' => 6500, 'stok' => 20],
            ['kategori' => 'Es Krim', 'nama' => 'Aice Chocolate Sundae',     'deskripsi' => null, 'harga' => 7000, 'stok' => 20],
            ['kategori' => 'Es Krim', 'nama' => 'Aice Histeria Cokelat',     'deskripsi' => null, 'harga' => 9000, 'stok' => 20],
        ];

        foreach ($menus as $item) {
            $kategori = Kategori::where('nama_kategori', $item['kategori'])->first();

            if ($kategori) {
                Menu::firstOrCreate(
                    ['nama' => $item['nama']],
                    [
                        'kategori_id' => $kategori->id,
                        'deskripsi'   => $item['deskripsi'],
                        'harga'       => $item['harga'],
                        'stok'        => $item['stok'],
                        'tersedia'    => true,
                    ]
                );
            }
        }
    }
}


