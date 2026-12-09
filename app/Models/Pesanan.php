<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pesanan extends Model
{
    use HasFactory;

    protected $table = 'pesanan';

    protected $fillable = [
        'kode_pesanan',
        'nomor_antrean',
        'nama_pembeli',
        'no_hp',
        'tipe_pesanan',
        'total',
        'metode_bayar',
        'bukti_bayar',
        'status',
        'jumlah_panggilan',
        'waktu',
    ];

    protected $casts = [
        'total' => 'decimal:2',
        'waktu' => 'datetime',
    ];

    public function detailPesanans(): HasMany
    {
        return $this->hasMany(DetailPesanan::class, 'pesanan_id');
    }
}

