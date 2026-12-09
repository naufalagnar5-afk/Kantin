<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lauk', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->decimal('harga', 12, 2)->default(0);
            $table->boolean('tersedia')->default(true);
            $table->timestamps();
        });

        // Lauk tambahan yang boleh dipilih untuk tiap menu.
        Schema::create('menu_lauk', function (Blueprint $table) {
            $table->foreignId('menu_id')->constrained('menu')->onDelete('cascade');
            $table->foreignId('lauk_id')->constrained('lauk')->onDelete('cascade');
            $table->primary(['menu_id', 'lauk_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('menu_lauk');
        Schema::dropIfExists('lauk');
    }
};
