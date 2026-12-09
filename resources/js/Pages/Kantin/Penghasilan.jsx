import Icon from '@/Components/Kantin/Icon';
import KantinLayout, { toast } from '@/Layouts/KantinLayout';
import { METODE, rupiah } from '@/lib/format';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

const RENTANG = [
    { key: 'hari', judul: 'Hari ini', sub: 'Hari ini' },
    { key: 'minggu', judul: '7 hari', sub: '7 hari terakhir' },
    { key: 'bulan', judul: '30 hari', sub: '30 hari terakhir' },
];

const tanggal = (iso, opsi) => new Date(iso).toLocaleString('id-ID', opsi);

function Stat({ label, value, aksen }) {
    return (
        <div className={`rounded-2xl border p-4 ${aksen ? 'border-brand-700 bg-brand-700 text-white' : 'border-brand-100 bg-white'}`}>
            <p className={`text-xs ${aksen ? 'text-white/80' : 'text-gray-500'}`}>{label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
        </div>
    );
}

/** Grafik batang satu seri: batang ramping, ujung atas membulat, tooltip saat hover/fokus. */
function Grafik({ data }) {
    const [aktif, setAktif] = useState(null);
    const maks = Math.max(...data.map((d) => d.total), 0);
    const tampilLabel = (i) => data.length <= 12 || i % Math.ceil(data.length / 8) === 0 || i === data.length - 1;
    const sorot = aktif !== null ? data[aktif] : null;

    return (
        <div className="rounded-2xl border border-brand-100 bg-white p-4">
            <div className="mb-3 flex min-h-[2.5rem] items-start justify-between gap-3">
                <h2 className="text-sm font-semibold">Penghasilan</h2>
                <div className="text-right text-xs text-gray-500" aria-live="polite">
                    {sorot ? (
                        <>
                            <p className="font-medium text-brand-900">{sorot.judul}</p>
                            <p className="tabular-nums">
                                {rupiah(sorot.total)} • {sorot.jumlah} transaksi
                            </p>
                        </>
                    ) : (
                        <p>Arahkan ke batang untuk detail</p>
                    )}
                </div>
            </div>

            {maks === 0 ? (
                <p className="grid h-48 place-items-center rounded-xl border border-dashed border-brand-200 text-sm text-gray-400">
                    Belum ada transaksi selesai di rentang ini
                </p>
            ) : (
                <>
                    <div className="relative h-48 border-b border-gray-200" onMouseLeave={() => setAktif(null)}>
                        <div className="absolute inset-x-0 top-0 border-t border-dashed border-gray-100" />
                        <span className="absolute -top-2 left-0 bg-white pr-1 text-[10px] tabular-nums text-gray-400">{rupiah(maks)}</span>
                        <div className="flex h-full items-end gap-[2px]">
                            {data.map((d, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onMouseEnter={() => setAktif(i)}
                                    onFocus={() => setAktif(i)}
                                    onBlur={() => setAktif(null)}
                                    aria-label={`${d.judul}: ${rupiah(d.total)}, ${d.jumlah} transaksi`}
                                    className="flex h-full flex-1 items-end justify-center focus:outline-none"
                                >
                                    <span
                                        className={`block w-full max-w-[28px] rounded-t transition-colors ${
                                            aktif === i ? 'bg-brand-800' : 'bg-brand-600'
                                        }`}
                                        style={{ height: d.total ? `max(${(d.total / maks) * 100}%, 3px)` : 0 }}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="mt-1.5 flex gap-[2px]">
                        {data.map((d, i) => (
                            <span key={i} className="flex-1 text-center text-[10px] tabular-nums text-gray-400">
                                {tampilLabel(i) ? d.label : ''}
                            </span>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

function Arsip({ bulan, retensi }) {
    const ubah = (b, simpan) =>
        router.post(
            route('penghasilan.simpan'),
            { periode: b.periode, simpan },
            {
                preserveScroll: true,
                preserveState: true,
                only: ['bulan'],
                onSuccess: () => toast(simpan ? `Transaksi ${b.label} disimpan permanen` : `${b.label} akan terhapus otomatis`),
                onError: () => toast('Gagal menyimpan pilihan', 'error'),
            },
        );

    const [ini, ...lain] = bulan;

    return (
        <section className="rounded-2xl border border-brand-100 bg-white p-4">
            <h2 className="text-sm font-semibold">Penyimpanan transaksi</h2>
            <p className="mt-0.5 text-xs text-gray-500">
                Transaksi disimpan {retensi} bulan, lalu terhapus otomatis. Centang untuk menyimpan bulan tersebut secara permanen.
            </p>

            {ini && (
                <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl bg-brand-50 p-3">
                    <input
                        type="checkbox"
                        checked={ini.disimpan}
                        onChange={(e) => ubah(ini, e.target.checked)}
                        className="mt-0.5 h-5 w-5 rounded border-brand-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span className="min-w-0">
                        <span className="block text-sm font-medium">Simpan transaksi bulan ini</span>
                        <span className="block text-xs text-gray-600">
                            {ini.label} • {rupiah(ini.total)} • {ini.jumlah} transaksi
                        </span>
                        {!ini.disimpan && (
                            <span className="block text-xs text-amber-700">
                                Mulai terhapus {tanggal(ini.dihapus_mulai, { day: 'numeric', month: 'long', year: 'numeric' })}
                            </span>
                        )}
                    </span>
                </label>
            )}

            <ul className="mt-3 divide-y divide-brand-50">
                {lain.map((b) => (
                    <li key={b.periode}>
                        <label className="flex cursor-pointer items-center gap-3 py-2.5">
                            <input
                                type="checkbox"
                                checked={b.disimpan}
                                onChange={(e) => ubah(b, e.target.checked)}
                                className="h-4 w-4 rounded border-brand-300 text-brand-600 focus:ring-brand-500"
                            />
                            <span className="min-w-0 flex-1">
                                <span className="block text-sm">{b.label}</span>
                                <span className="block text-xs text-gray-500">
                                    {b.disimpan
                                        ? 'Disimpan permanen'
                                        : `Terhapus mulai ${tanggal(b.dihapus_mulai, { day: 'numeric', month: 'short', year: 'numeric' })}`}
                                </span>
                            </span>
                            <span className="shrink-0 text-right">
                                <span className="block text-sm font-medium tabular-nums">{rupiah(b.total)}</span>
                                <span className="block text-xs text-gray-500">{b.jumlah} transaksi</span>
                            </span>
                        </label>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default function Penghasilan({ rentang, ringkasan, bulan, retensi }) {
    const aktif = RENTANG.find((r) => r.key === rentang) ?? RENTANG[0];
    const satuHari = rentang === 'hari';

    return (
        <>
            <Head title="Penghasilan" />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Link
                        href={route('dapur')}
                        className="grid h-9 w-9 place-items-center rounded-lg bg-white text-brand-700 ring-1 ring-brand-100 hover:bg-brand-50"
                        aria-label="Kembali ke dapur"
                    >
                        <Icon name="chevron" className="h-4 w-4 rotate-180" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Penghasilan</h1>
                        <p className="text-sm text-gray-500">{aktif.sub} • hanya pesanan selesai</p>
                    </div>
                </div>

                <div className="flex gap-1 rounded-xl bg-white p-1 ring-1 ring-brand-100" role="tablist">
                    {RENTANG.map((r) => (
                        <Link
                            key={r.key}
                            href={route('penghasilan', { rentang: r.key })}
                            only={['rentang', 'ringkasan']}
                            preserveScroll
                            preserveState
                            role="tab"
                            aria-selected={rentang === r.key}
                            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                                rentang === r.key ? 'bg-brand-700 text-white' : 'text-brand-700 hover:bg-brand-50'
                            }`}
                        >
                            {r.judul}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
                <div className="col-span-2 lg:col-span-1">
                    <Stat label={`Total penghasilan • ${aktif.sub.toLowerCase()}`} value={rupiah(ringkasan.total)} aksen />
                </div>
                <Stat label="Transaksi selesai" value={ringkasan.jumlah} />
                <Stat label="Rata-rata per transaksi" value={rupiah(ringkasan.rata)} />
            </div>

            <div className="grid gap-5 lg:grid-cols-3 lg:items-start">
                <div className="space-y-5 lg:col-span-2">
                    <Grafik data={ringkasan.grafik} />

                    <section className="rounded-2xl border border-brand-100 bg-white">
                        <h2 className="border-b border-brand-50 px-4 py-3 text-sm font-semibold">
                            Daftar transaksi
                            {ringkasan.jumlah > ringkasan.transaksi.length && (
                                <span className="ml-1 font-normal text-gray-400">({ringkasan.transaksi.length} terbaru)</span>
                            )}
                        </h2>
                        {ringkasan.transaksi.length ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="text-left text-xs text-gray-500">
                                        <tr>
                                            <th className="px-4 py-2 font-medium">Waktu</th>
                                            <th className="px-4 py-2 font-medium">Pesanan</th>
                                            <th className="hidden px-4 py-2 font-medium sm:table-cell">Bayar</th>
                                            <th className="px-4 py-2 text-right font-medium">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-brand-50">
                                        {ringkasan.transaksi.map((t) => (
                                            <tr key={t.id}>
                                                <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-gray-600">
                                                    {tanggal(
                                                        t.waktu,
                                                        satuHari
                                                            ? { hour: '2-digit', minute: '2-digit' }
                                                            : { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' },
                                                    )}
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    <span className="font-medium text-brand-700">{t.nomor}</span>
                                                    <span className="block max-w-[10rem] truncate text-xs text-gray-500">{t.nama}</span>
                                                </td>
                                                <td className="hidden px-4 py-2.5 text-gray-600 sm:table-cell">
                                                    {METODE[t.metode] ?? t.metode}
                                                    {t.bukti && (
                                                        <a
                                                            href={t.bukti}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="ml-2 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-800"
                                                        >
                                                            <Icon name="image" className="h-3.5 w-3.5" /> Bukti
                                                        </a>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-2.5 text-right font-medium tabular-nums">{rupiah(t.total)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="py-8 text-center text-sm text-gray-400">Belum ada transaksi</p>
                        )}
                    </section>
                </div>

                <Arsip bulan={bulan} retensi={retensi} />
            </div>
        </>
    );
}

Penghasilan.layout = (page) => <KantinLayout>{page}</KantinLayout>;
