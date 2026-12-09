import Icon from '@/Components/Kantin/Icon';
import KantinLayout from '@/Layouts/KantinLayout';
import { METODE, STATUS, TIPE, rupiah, sejak, useNow } from '@/lib/format';
import { Head, Link, router, usePoll } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

const LANGKAH = [
    { status: 'menunggu', label: 'Diterima', ket: 'Menunggu konfirmasi kasir', icon: 'receipt' },
    { status: 'diproses', label: 'Dimasak', ket: 'Pesananmu sedang dibuat', icon: 'kitchen' },
    { status: 'siap', label: 'Siap', ket: 'Ambil di counter', icon: 'bell' },
];
const KEY = 'kantin.lastKode';
const WARNA_CONFETTI = ['#4A8463', '#F59E0B', '#F43F5E', '#38BDF8', '#A3E635', '#FBBF24'];

function Progress({ status }) {
    if (status === 'dibatalkan') {
        return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">Pesanan dibatalkan oleh kasir.</p>;
    }
    // 'selesai' = semua langkah tuntas.
    const idx = status === 'selesai' ? LANGKAH.length : LANGKAH.findIndex((l) => l.status === status);

    return (
        <ol className="flex items-start">
            {LANGKAH.map((l, i) => {
                const tuntas = i < idx;
                const aktif = i === idx;
                return (
                    <li key={l.status} className="relative flex flex-1 flex-col items-center text-center">
                        {i > 0 && (
                            <span className="absolute right-1/2 top-5 h-1 w-full -translate-y-1/2 overflow-hidden rounded-full bg-brand-100">
                                <span
                                    className={`block h-full bg-brand-500 transition-all duration-700 ease-out ${
                                        i <= idx ? 'w-full' : 'w-0'
                                    }`}
                                />
                            </span>
                        )}
                        <span
                            className={`relative z-10 grid h-10 w-10 place-items-center rounded-full transition-all duration-500 ${
                                tuntas
                                    ? 'bg-brand-500 text-white'
                                    : aktif
                                      ? 'scale-110 animate-glow bg-brand-600 text-white shadow-lg shadow-brand-600/40'
                                      : 'bg-brand-50 text-brand-300 ring-1 ring-brand-100'
                            }`}
                        >
                            <Icon name={tuntas ? 'check' : l.icon} className="h-5 w-5" />
                        </span>
                        <p
                            className={`mt-2 text-sm leading-tight ${
                                aktif ? 'font-semibold text-brand-800' : tuntas ? 'font-medium text-brand-700' : 'text-gray-400'
                            }`}
                        >
                            {l.label}
                        </p>
                        {aktif && <p className="mt-0.5 px-1 text-[11px] leading-tight text-gray-500">{l.ket}</p>}
                    </li>
                );
            })}
        </ol>
    );
}

function Sukses({ pesanan, onTutup }) {
    const potongan = useMemo(
        () =>
            Array.from({ length: 48 }, (_, i) => ({
                left: Math.random() * 100,
                delay: Math.random() * 0.8,
                durasi: 2.2 + Math.random() * 1.8,
                warna: WARNA_CONFETTI[i % WARNA_CONFETTI.length],
                lebar: 6 + Math.random() * 6,
                bulat: Math.random() > 0.6,
            })),
        [],
    );

    useEffect(() => {
        const esc = (e) => e.key === 'Escape' && onTutup();
        document.addEventListener('keydown', esc);
        return () => document.removeEventListener('keydown', esc);
    }, [onTutup]);

    return createPortal(
        <div className="fixed inset-0 z-50 grid animate-fade-in place-items-center overflow-hidden bg-canvas/95 p-6 backdrop-blur-sm">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:hidden">
                {potongan.map((p, i) => (
                    <span
                        key={i}
                        className={`absolute top-0 animate-confetti ${p.bulat ? 'rounded-full' : 'rounded-sm'}`}
                        style={{
                            left: `${p.left}%`,
                            width: p.lebar,
                            height: p.bulat ? p.lebar : p.lebar * 1.6,
                            backgroundColor: p.warna,
                            animationDelay: `${p.delay}s`,
                            animationDuration: `${p.durasi}s`,
                        }}
                    />
                ))}
            </div>

            <div role="dialog" aria-modal="true" aria-labelledby="judul-sukses" className="relative text-center">
                <div className="mx-auto grid h-24 w-24 animate-check-in place-items-center rounded-full bg-brand-500 text-white shadow-2xl shadow-brand-600/40">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-12 w-12">
                        <path d="M5 12.5l4.5 4.5L19 7.5" className="[stroke-dasharray:24] [stroke-dashoffset:24] [animation:gambar-centang_.45s_.35s_ease-out_forwards]" />
                    </svg>
                </div>
                <h2 id="judul-sukses" className="mt-6 animate-fade-up text-2xl font-bold [animation-delay:.3s]">
                    Pesanan berhasil!
                </h2>
                <p className="mt-1 animate-fade-up text-sm text-gray-500 [animation-delay:.4s]">Nomor antreanmu</p>
                <p className="animate-fade-up text-7xl font-black tracking-tight text-brand-700 [animation-delay:.5s] sm:text-8xl">
                    {pesanan.nomor}
                </p>
                <p className="mx-auto mt-3 max-w-xs animate-fade-up text-sm text-gray-500 [animation-delay:.6s]">
                    Simpan nomor ini. Kami akan memanggilmu saat pesanan siap, {pesanan.nama}.
                </p>
                <button
                    type="button"
                    onClick={onTutup}
                    autoFocus
                    className="mt-7 animate-fade-up rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-700 active:scale-95 [animation-delay:.7s]"
                >
                    Lihat status pesanan
                </button>
            </div>
        </div>,
        document.body,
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
                    <p className="text-5xl font-bold tracking-tight text-brand-700 sm:text-6xl">{pesanan.nomor}</p>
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

function DaftarPesanan({ pesanans }) {
    const now = useNow();

    return (
        <section>
            <h2 className="mb-3 text-sm font-semibold">Semua pesanan ({pesanans.length})</h2>
            {pesanans.length ? (
                <div className="grid gap-3 sm:grid-cols-2">
                    {pesanans.map((p) => (
                        <article key={p.id} className="rounded-2xl border border-brand-100 bg-white p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-2xl font-bold tracking-tight text-brand-700">{p.nomor}</p>
                                    <p className="truncate text-sm font-medium">{p.nama}</p>
                                </div>
                                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${STATUS[p.status]?.tone}`}>
                                    {STATUS[p.status]?.label}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                                {TIPE[p.tipe] ?? p.tipe} · {sejak(p.waktu, now)}
                            </p>
                            <ul className="mt-3 space-y-1 border-t border-brand-100 pt-3 text-sm">
                                {p.items.map((it, i) => (
                                    <li key={i}>
                                        <span className="font-medium">
                                            {it.jumlah}× {it.nama}
                                        </span>
                                        {it.catatan && <p className="text-xs text-gray-500">{it.catatan}</p>}
                                    </li>
                                ))}
                            </ul>
                            <p className="mt-3 flex items-baseline justify-between border-t border-brand-100 pt-2 text-sm">
                                <span className="text-gray-500">Total</span>
                                <span className="font-semibold text-brand-700">{rupiah(p.total)}</span>
                            </p>
                        </article>
                    ))}
                </div>
            ) : (
                <p className="rounded-2xl border border-brand-100 bg-white p-5 text-sm text-gray-400">Belum ada pesanan aktif.</p>
            )}
        </section>
    );
}

function Papan({ aktif }) {
    const kolom = [
        { key: 'menunggu', judul: 'Menunggu' },
        { key: 'diproses', judul: 'Sedang dimasak' },
        { key: 'siap', judul: 'Siap diambil' },
    ];
    return (
        <section className="rounded-2xl border border-brand-100 bg-white p-5">
            <h2 className="mb-4 text-sm font-semibold">Antrean saat ini</h2>
            <div className="grid grid-cols-3 gap-4">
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

export default function Antrean({ kode, pesanan, aktif, pesanans = [] }) {
    const [terakhir, setTerakhir] = useState(null);
    const [cari, setCari] = useState('');
    const [sukses, setSukses] = useState(false);
    const tutupSukses = useCallback(() => setSukses(false), []);

    usePoll(5000, { only: ['pesanan', 'aktif', 'pesanans'] });

    useEffect(() => {
        try {
            if (sessionStorage.getItem('kantin.pesananBaru')) {
                sessionStorage.removeItem('kantin.pesananBaru');
                setSukses(true);
            }
        } catch {
            /* abaikan */
        }
    }, []);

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

                    <DaftarPesanan pesanans={pesanans} />
                </div>

                <Papan aktif={aktif} />
            </div>

            {sukses && pesanan && <Sukses pesanan={pesanan} onTutup={tutupSukses} />}
        </>
    );
}

Antrean.layout = (page) => <KantinLayout>{page}</KantinLayout>;
