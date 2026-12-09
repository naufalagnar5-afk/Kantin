import KantinLayout from '@/Layouts/KantinLayout';
import { METODE, STATUS, TIPE, rupiah, sejak, useNow } from '@/lib/format';
import { Head, Link, router, usePoll } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const LANGKAH = ['menunggu', 'diproses', 'siap', 'selesai'];
const KEY = 'kantin.lastKode';

function Progress({ status }) {
    if (status === 'dibatalkan') {
        return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Pesanan dibatalkan oleh kasir.</p>;
    }
    const idx = LANGKAH.indexOf(status);
    return (
        <ol className="grid grid-cols-4 gap-1.5">
            {LANGKAH.map((s, i) => (
                <li key={s}>
                    <div className={`h-1.5 rounded-full ${i <= idx ? 'bg-brand-500' : 'bg-brand-100'}`} />
                    <p className={`mt-1.5 text-[11px] leading-tight ${i === idx ? 'font-semibold text-brand-800' : 'text-gray-400'}`}>
                        {STATUS[s].label}
                    </p>
                </li>
            ))}
        </ol>
    );
}

function Tiket({ pesanan }) {
    const now = useNow();
    const siap = pesanan.status === 'siap';

    return (
        <section className="rounded-2xl border border-brand-100 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs text-gray-500">Nomor antrean</p>
                    <p className="text-4xl font-semibold tracking-tight text-brand-700">{pesanan.nomor}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ${STATUS[pesanan.status]?.tone}`}>
                    {STATUS[pesanan.status]?.label}
                </span>
            </div>

            {siap && (
                <p className="mt-4 rounded-lg bg-brand-100 px-3 py-2.5 text-sm font-medium text-brand-800">
                    Pesananmu sudah siap. Ambil di counter ya, {pesanan.nama}.
                </p>
            )}

            <div className="mt-5">
                <Progress status={pesanan.status} />
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-y-2 text-sm">
                <dt className="text-gray-500">Atas nama</dt>
                <dd className="text-right font-medium">{pesanan.nama}</dd>
                <dt className="text-gray-500">Tipe</dt>
                <dd className="text-right font-medium">{TIPE[pesanan.tipe] ?? pesanan.tipe}</dd>
                <dt className="text-gray-500">Pembayaran</dt>
                <dd className="text-right font-medium">{METODE[pesanan.metode] ?? pesanan.metode}</dd>
                <dt className="text-gray-500">Dipesan</dt>
                <dd className="text-right font-medium">{sejak(pesanan.waktu, now)}</dd>
            </dl>

            <ul className="mt-5 divide-y divide-brand-100 border-t border-brand-100">
                {pesanan.items.map((it, i) => (
                    <li key={i} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                        <div>
                            <span className="font-medium">
                                {it.jumlah}× {it.nama}
                            </span>
                            {it.catatan && <p className="text-xs text-gray-500">{it.catatan}</p>}
                        </div>
                        <span className="text-gray-600">{rupiah(it.jumlah * it.harga)}</span>
                    </li>
                ))}
                <li className="flex items-baseline justify-between pt-3">
                    <span className="font-semibold">Total</span>
                    <span className="text-lg font-semibold text-brand-700">{rupiah(pesanan.total)}</span>
                </li>
            </ul>
        </section>
    );
}

function Papan({ aktif }) {
    const kolom = [
        { key: 'diproses', judul: 'Sedang dimasak' },
        { key: 'siap', judul: 'Siap diambil' },
    ];
    return (
        <section className="rounded-2xl border border-brand-100 bg-white p-5">
            <h2 className="mb-4 text-sm font-semibold">Antrean saat ini</h2>
            <div className="grid grid-cols-2 gap-4">
                {kolom.map((k) => {
                    const daftar = aktif.filter((a) => a.status === k.key);
                    return (
                        <div key={k.key}>
                            <p className="mb-2 text-xs text-gray-500">{k.judul}</p>
                            <div className="flex flex-wrap gap-1.5">
                                {daftar.length ? (
                                    daftar.map((a) => (
                                        <span
                                            key={a.nomor}
                                            className={`rounded-lg px-2.5 py-1 text-sm font-semibold ${
                                                k.key === 'siap' ? 'bg-brand-600 text-white' : 'bg-brand-50 text-brand-800'
                                            }`}
                                        >
                                            {a.nomor}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-sm text-gray-300">—</span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export default function Antrean({ kode, pesanan, aktif }) {
    const [terakhir, setTerakhir] = useState(null);
    const [cari, setCari] = useState('');

    usePoll(5000, { only: ['pesanan', 'aktif'] });

    useEffect(() => {
        if (pesanan) localStorage.setItem(KEY, pesanan.kode);
        setTerakhir(localStorage.getItem(KEY));
    }, [pesanan]);

    const lacak = (e) => {
        e.preventDefault();
        if (cari.trim()) router.get(route('antrean'), { kode: cari.trim() });
    };

    return (
        <>
            <Head title="Antrean" />
            <h1 className="mb-5 text-2xl font-semibold tracking-tight">Antrean</h1>

            <div className="grid gap-5 lg:grid-cols-[1fr_360px] lg:items-start">
                <div className="space-y-4">
                    {pesanan ? (
                        <Tiket pesanan={pesanan} />
                    ) : (
                        <section className="rounded-2xl border border-brand-100 bg-white p-5">
                            <h2 className="font-semibold">Lacak pesananmu</h2>
                            {kode && <p className="mt-1 text-sm text-red-600">Pesanan dengan kode itu tidak ditemukan.</p>}
                            {terakhir && terakhir !== kode && (
                                <Link
                                    href={route('antrean', { kode: terakhir })}
                                    className="mt-3 inline-block rounded-lg bg-brand-100 px-3 py-2 text-sm font-medium text-brand-800 hover:bg-brand-200"
                                >
                                    Lihat pesanan terakhirku
                                </Link>
                            )}
                            <form onSubmit={lacak} className="mt-4 flex gap-2">
                                <input
                                    value={cari}
                                    onChange={(e) => setCari(e.target.value)}
                                    placeholder="Kode pesanan"
                                    className="min-w-0 flex-1 rounded-xl border-0 bg-white px-3.5 py-2.5 text-sm ring-1 ring-brand-100 focus:ring-2 focus:ring-brand-500"
                                />
                                <button className="rounded-xl bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700">
                                    Cari
                                </button>
                            </form>
                        </section>
                    )}
                </div>

                <Papan aktif={aktif} />
            </div>
        </>
    );
}

Antrean.layout = (page) => <KantinLayout>{page}</KantinLayout>;
