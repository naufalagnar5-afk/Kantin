<?php

use Illuminate\Foundation\Inspiring;
use App\Services\PenghasilanService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('kantin:hapus-transaksi-lama', function (PenghasilanService $service) {
    $this->info('Pesanan dihapus: '.$service->hapusKedaluwarsa());
})->purpose('Hapus transaksi lebih dari 6 bulan, kecuali bulan yang dicentang simpan');

Schedule::command('kantin:hapus-transaksi-lama')->dailyAt('01:00');
