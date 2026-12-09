<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Menu extends Model
{
    use HasFactory;

    protected $table = 'menu';

    protected $fillable = [
        'kategori_id',
        'nama',
        'deskripsi',
        'harga',
        'foto',
        'stok',
        'tersedia',
    ];

    protected $casts = [
        'harga' => 'decimal:2',
        'stok' => 'integer',
        'tersedia' => 'boolean',
    ];

    public function kategori(): BelongsTo
    {
        return $this->belongsTo(Kategori::class, 'kategori_id');
    }

    public function lauk(): BelongsToMany
    {
        return $this->belongsToMany(Lauk::class, 'menu_lauk', 'menu_id', 'lauk_id');
    }

    public function detailPesanans(): HasMany
    {
        return $this->hasMany(DetailPesanan::class, 'menu_id');
    }
}

