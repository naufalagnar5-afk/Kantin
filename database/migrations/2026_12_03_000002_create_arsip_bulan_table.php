<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Bulan yang dicentang "simpan" tidak ikut terhapus otomatis setelah 6 bulan.
        Schema::create('arsip_bulan', function (Blueprint $table) {
            $table->id();
            $table->string('periode', 7)->unique(); // format: YYYY-MM
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('arsip_bulan');
    }
};
