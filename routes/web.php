<?php

use App\Http\Controllers\AntreanController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DapurController;
use App\Http\Controllers\KelolaController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\PenghasilanController;
use App\Http\Controllers\PesananController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [MenuController::class, 'index'])->name('menu');
Route::get('/keranjang', [MenuController::class, 'keranjang'])->name('keranjang');
Route::post('/pesanan', [PesananController::class, 'store'])->middleware('throttle:20,1')->name('pesanan.store');
Route::get('/antrean', [AntreanController::class, 'index'])->name('antrean');

Route::prefix('dapur')->group(function () {
    Route::middleware('guest:admin')->group(function () {
        Route::get('masuk', [AuthController::class, 'showLoginForm'])->name('dapur.login');
        Route::post('masuk', [AuthController::class, 'login'])->middleware('throttle:10,1');
    });

    Route::middleware('auth:admin')->group(function () {
        Route::get('/', [DapurController::class, 'index'])->name('dapur');
        Route::patch('pesanan/{pesanan}/status', [DapurController::class, 'status'])->name('dapur.status');
        Route::post('pesanan/{pesanan}/panggil', [DapurController::class, 'panggil'])->name('dapur.panggil');
        Route::post('keluar', [AuthController::class, 'logout'])->name('dapur.logout');

        Route::get('penghasilan', [PenghasilanController::class, 'index'])->name('penghasilan');
        Route::post('penghasilan/simpan-bulan', [PenghasilanController::class, 'simpanBulan'])->name('penghasilan.simpan');

        Route::middleware('role:admin')->group(function () {
            Route::get('kelola', [KelolaController::class, 'index'])->name('kelola');
            Route::post('kelola/menu', [KelolaController::class, 'simpanMenu'])->name('kelola.menu.store');
            Route::put('kelola/menu/{menu}', [KelolaController::class, 'simpanMenu'])->name('kelola.menu.update');
            Route::patch('kelola/menu/{menu}/tersedia', [KelolaController::class, 'toggleMenu'])->name('kelola.menu.toggle');
            Route::delete('kelola/menu/{menu}',[KelolaController::class, 'hapusMenu'])->name('kelola.menu.destroy');
            Route::post('kelola/lauk', [KelolaController::class, 'simpanLauk'])->name('kelola.lauk.store');
            Route::put('kelola/lauk/{lauk}', [KelolaController::class, 'simpanLauk'])->name('kelola.lauk.update');
            Route::delete('kelola/lauk/{lauk}', [KelolaController::class, 'hapusLauk'])->name('kelola.lauk.destroy');
        });
    });
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
