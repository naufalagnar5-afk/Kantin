<?php

namespace App\Services;

use App\Models\ArsipBulan;
use App\Models\Pesanan;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

class PenghasilanService
{
    public const RENTANG = ['hari', 'minggu', 'bulan'];

    public const RETENSI_BULAN = 6;

    /** Status pesanan yang dihitung sebagai penghasilan / boleh dihapus saat kedaluwarsa. */
    private const STATUS_FINAL = ['selesai', 'dibatalkan'];

    /**
     * Ringkasan penghasilan untuk 1 hari / 7 hari / 30 hari terakhir.
     */
    public function ringkasan(string $rentang): array
    {
        $akhir = now();
        $mulai = match ($rentang) {
            'minggu' => today()->subDays(6),
            'bulan' => today()->subDays(29),
            default => today(),
        };

        $pesanans = Pesanan::where('status', 'selesai')
            ->whereBetween('waktu', [$mulai, $akhir])
            ->orderByDesc('waktu')
            ->get(['id', 'nomor_antrean', 'kode_pesanan', 'nama_pembeli', 'total', 'metode_bayar', 'bukti_bayar', 'waktu']);

        $total = (float) $pesanans->sum('total');
        $jumlah = $pesanans->count();

        return [
            'mulai' => $mulai->toIso8601String(),
            'akhir' => $akhir->toIso8601String(),
            'total' => $total,
            'jumlah' => $jumlah,
            'rata' => $jumlah ? $total / $jumlah : 0,
            'grafik' => $rentang === 'hari' ? $this->perJam($pesanans) : $this->perHari($pesanans, $mulai),
            'transaksi' => $pesanans->take(100)->map(fn (Pesanan $p) => [
                'id' => $p->id,
                'nomor' => $p->nomor_antrean ?? $p->kode_pesanan,
                'nama' => $p->nama_pembeli,
                'total' => (float) $p->total,
                'metode' => $p->metode_bayar,
                'bukti' => $p->bukti_bayar ? Storage::url($p->bukti_bayar) : null,
                'waktu' => $p->waktu?->toIso8601String(),
            ])->values(),
        ];
    }

    /**
     * Bulan dalam masa simpan (bulan ini + 6 bulan sebelumnya) serta bulan lama yang diarsipkan.
     */
    public function daftarBulan(): array
    {
        $disimpan = ArsipBulan::pluck('periode')->all();
        $awal = now()->startOfMonth()->subMonths(self::RETENSI_BULAN);

        $periode = collect(range(0, self::RETENSI_BULAN))
            ->map(fn (int $i) => now()->startOfMonth()->subMonths($i)->format('Y-m'))
            ->merge(array_filter($disimpan, fn (string $p) => $p < $awal->format('Y-m')))
            ->unique()
            ->sortDesc()
            ->values();

        $terlama = Carbon::createFromFormat('Y-m', $periode->last())->startOfMonth();
        $pesanans = Pesanan::where('status', 'selesai')
            ->where('waktu', '>=', $terlama)
            ->get(['total', 'waktu'])
            ->groupBy(fn (Pesanan $p) => $p->waktu->format('Y-m'));

        return $periode->map(function (string $p) use ($pesanans, $disimpan) {
            $bulan = Carbon::createFromFormat('Y-m', $p)->startOfMonth();
            $isi = $pesanans->get($p, collect());

            return [
                'periode' => $p,
                'label' => $bulan->locale('id')->translatedFormat('F Y'),
                'total' => (float) $isi->sum('total'),
                'jumlah' => $isi->count(),
                'disimpan' => in_array($p, $disimpan, true),
                'dihapus_mulai' => $bulan->copy()->addMonths(self::RETENSI_BULAN)->toDateString(),
            ];
        })->all();
    }

    public function tandaiSimpan(string $periode, bool $simpan): void
    {
        $simpan
            ? ArsipBulan::firstOrCreate(['periode' => $periode])
            : ArsipBulan::where('periode', $periode)->delete();
    }

    /**
     * Hapus pesanan selesai/dibatalkan yang lebih tua dari 6 bulan,
     * kecuali yang berada di bulan yang dicentang "simpan".
     *
     * @return int jumlah pesanan yang dihapus
     */
    public function hapusKedaluwarsa(): int
    {
        $batas = now()->subMonths(self::RETENSI_BULAN);
        $disimpan = ArsipBulan::pluck('periode')->all();

        $terlama = Pesanan::whereIn('status', self::STATUS_FINAL)->where('waktu', '<', $batas)->min('waktu');
        if (! $terlama) {
            return 0;
        }

        $dihapus = 0;
        $bulan = Carbon::parse($terlama)->startOfMonth();

        while ($bulan->lt($batas)) {
            if (! in_array($bulan->format('Y-m'), $disimpan, true)) {
                $akhir = $bulan->copy()->addMonth()->min($batas);

                // Detail pesanan ikut terhapus lewat foreign key cascade.
                $dihapus += Pesanan::whereIn('status', self::STATUS_FINAL)
                    ->where('waktu', '>=', $bulan)
                    ->where('waktu', '<', $akhir)
                    ->delete();
            }
            $bulan->addMonth();
        }

        return $dihapus;
    }

    private function perJam($pesanans): array
    {
        $grup = $pesanans->groupBy(fn (Pesanan $p) => (int) $p->waktu->format('G'));

        return collect(range(0, 23))->map(fn (int $j) => [
            'label' => sprintf('%02d', $j),
            'judul' => sprintf('%02d.00–%02d.59', $j, $j),
            'total' => (float) $grup->get($j, collect())->sum('total'),
            'jumlah' => $grup->get($j, collect())->count(),
        ])->all();
    }

    private function perHari($pesanans, Carbon $mulai): array
    {
        $grup = $pesanans->groupBy(fn (Pesanan $p) => $p->waktu->toDateString());
        $hari = (int) $mulai->diffInDays(today()) + 1;

        return collect(range(0, $hari - 1))->map(function (int $i) use ($grup, $mulai) {
            $tgl = $mulai->copy()->addDays($i);
            $isi = $grup->get($tgl->toDateString(), collect());

            return [
                'label' => $tgl->format('d/m'),
                'judul' => $tgl->locale('id')->translatedFormat('l, d F'),
                'total' => (float) $isi->sum('total'),
                'jumlah' => $isi->count(),
            ];
        })->all();
    }
}
