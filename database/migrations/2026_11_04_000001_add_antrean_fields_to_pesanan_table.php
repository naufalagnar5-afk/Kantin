<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pesanan', function (Blueprint $table) {
            $table->string('nomor_antrean', 20)->nullable()->after('kode_pesanan');
            $table->string('tipe_pesanan', 20)->default('dine_in')->after('no_hp');
            $table->unsignedInteger('jumlah_panggilan')->default(0)->after('status');
        });

        // Pesanan lama: turunkan nomor antrean dari 3 digit terakhir kode.
        DB::table('pesanan')->whereNull('nomor_antrean')->orderBy('id')->each(function ($p) {
            DB::table('pesanan')->where('id', $p->id)->update([
                'nomor_antrean' => 'A-'.substr($p->kode_pesanan, -3),
            ]);
        });
    }

    public function down(): void
    {
        Schema::table('pesanan', function (Blueprint $table) {
            $table->dropColumn(['nomor_antrean', 'tipe_pesanan', 'jumlah_panggilan']);
        });
    }
};
