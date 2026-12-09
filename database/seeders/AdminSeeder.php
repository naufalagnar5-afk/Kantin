<?php

namespace Database\Seeders;

use App\Models\Admin;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        Admin::updateOrCreate(
            ['username' => 'admin'],
            [
                'nama'     => 'Administrator Kantin',
                'role'     => 'admin',
                'password' => Hash::make('admin123'),
            ]
        );

        Admin::updateOrCreate(
            ['username' => 'kasir'],
            [
                'nama'     => 'Kasir Kantin',
                'role'     => 'kasir',
                'password' => Hash::make('kasir123'),
            ]
        );
    }
}

