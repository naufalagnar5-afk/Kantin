import Icon from '@/Components/Kantin/Icon';
import KantinLayout, { toast } from '@/Layouts/KantinLayout';
import { METODE, TIPE, rupiah, sejak, useNow } from '@/lib/format';
import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const KOLOM = [
    { key: 'menunggu', judul: 'Menunggu', dot: 'bg-amber-400' },
    { key: 'diproses', judul: 'Diproses', dot: 'bg-sky-400' },
    { key: 'siap', judul: 'Siap diambil', dot: 'bg-brand-500' },
];

const PESAN_STATUS = {
    diproses: 'diterima & mulai dimasak',
    siap: 'siap diambil',
    selesai: 'selesai',
    dibatalkan: 'ditolak',
};

const ubah = (id, status, nomor) =>
    router.patch(route('dapur.status', id), { status }, {
        preserveScroll: true,
        only: ['pesanans', 'stats'],
        onSuccess: () => toast(`Pesanan ${nomor} ${PESAN_STATUS[status]}`),
        onError: () => toast('Gagal mengubah status pesanan', 'error'),
    });

const btn = 'flex-1 rounded-lg py-2.5 text-sm font-medium transition';
const btnUtama = `${btn} bg-brand-600 text-white hover:bg-brand-700`;
const btnSekunder = `${btn} bg-brand-50 text-brand-800 hover:bg-brand-100`;

function Kartu({ p, now }) {
    return (
        <article className="rounded-2xl border border-brand-100 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                        <span className="text-xl font-semibold text-brand-700">{p.nomor}</span>
                        <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] font-medium text-brand-700">
                            {TIPE[p.tipe] ?? p.tipe}
                        </span>
                    </div>
                    <p className="truncate text-sm font-medium">{p.nama}</p>
                    {p.no_hp && <p className="text-xs text-gray-500">{p.no_hp}</p>}
                </div>
                <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold">{rupiah(p.total)}</p>
                    <p className="text-xs text-gray-500">{METODE[p.metode] ?? p.metode}</p>
                </div>
            </div>

            {p.bukti && (
                <a
                    href={p.bukti}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 flex items-center gap-3 rounded-xl bg-brand-50 p-2 text-sm transition hover:bg-brand-100"
                >
                    <img src={p.bukti} alt={`Bukti bayar ${p.nomor}`} loading="lazy" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                    <span>
                        <span className="block font-medium text-brand-800">Bukti pembayaran</span>
                        <span className="block text-xs text-gray-500">Ketuk untuk melihat ukuran penuh</span>
                    </span>
                </a>
            )}
            {!p.bukti && p.metode !== 'cash' && (
                <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">Belum ada bukti pembayaran</p>
            )}

            <ul className="mt-3 space-y-1.5 rounded-xl bg-canvas p-3 text-sm">
                {p.items.map((it, i) => (
                    <li key={i}>
                        <span className="font-medium">
                            {it.jumlah}× {it.nama}
                        </span>
                        {it.catatan && <p className="text-xs text-amber-700">Catatan: {it.catatan}</p>}
                    </li>
                ))}
            </ul>

            <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
                <Icon name="clock" className="h-3.5 w-3.5" />
                {sejak(p.waktu, now)}
            </p>

            <div className="mt-3 flex gap-2">
                {p.status === 'menunggu' && (
                    <>
                        <button
                            className={btnSekunder}
                            onClick={() => window.confirm(`Tolak pesanan ${p.nomor}?`) && ubah(p.id, 'dibatalkan', p.nomor)}
                        >
                            Tolak
                        </button>
                        <button className={btnUtama} onClick={() => ubah(p.id, 'diproses', p.nomor)}>
                            Terima &amp; masak
                        </button>
                    </>
                )}
                {p.status === 'diproses' && (
                    <button className={btnUtama} onClick={() => ubah(p.id, 'siap', p.nomor)}>
                        Tandai siap diambil
                    </button>
                )}
                {p.status === 'siap' && (
                    <button className={btnUtama} onClick={() => ubah(p.id, 'selesai', p.nomor)}>
                        Selesaikan
                    </button>
                )}
            </div>
        </article>
    );
}

function Stat({ label, value, aksen }) {
    return (
        <div className={`rounded-2xl border p-4 ${aksen ? 'border-brand-700 bg-brand-700 text-white' : 'border-brand-100 bg-white'}`}>
            <p className={`text-xs ${aksen ? 'text-white/80' : 'text-gray-500'}`}>{label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
        </div>
    );
}

export default function Dapur({ pesanans, stats }) {
    const { admin } = usePage().props.auth;
    const now = useNow();
    const [tab, setTab] = useState('semua');
    const [q, setQ] = useState('');

    usePoll(5000, { only: ['pesanans', 'stats'] });

    const menunggu = pesanans.filter((p) => p.status === 'menunggu').length;

    const tampil = useMemo(() => {
        const kata = q.trim().toLowerCase();
        return pesanans.filter((p) => !kata || p.nomor.toLowerCase().includes(kata) || p.nama.toLowerCase().includes(kata));
    }, [pesanans, q]);

    const hitung = (k) => pesanans.filter((p) => p.status === k).length;

    return (
        <>
            <Head title="Dapur" />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Dapur &amp; kasir</h1>
                    <p className="text-sm text-gray-500">Diperbarui otomatis tiap 5 detik • {admin?.nama}</p>
                </div>
                <div className="flex items-center gap-2">
                    {admin?.role === 'admin' && (
                        <Link
                            href={route('kelola')}
                            className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-brand-700 ring-1 ring-brand-100 hover:bg-brand-50"
                        >
                            Kelola menu
                        </Link>
                    )}
                    <button
                        onClick={() => router.post(route('dapur.logout'))}
                        className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-medium text-gray-600 ring-1 ring-brand-100 hover:bg-brand-50"
                    >
                        <Icon name="logout" className="h-4 w-4" />
                        Keluar
                    </button>
                </div>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Stat label="Antrean aktif" value={pesanans.length} />
                <Stat label="Perlu dikonfirmasi" value={menunggu} />
                <Stat label="Selesai hari ini" value={stats.selesai} />
                <Link
                    href={route('penghasilan')}
                    className="group rounded-2xl border border-brand-700 bg-brand-700 p-4 text-white transition hover:bg-brand-800"
                    title="Lihat penghasilan"
                >
                    <p className="flex items-center justify-between text-xs text-white/80">
                        Omzet hari ini
                        <Icon name="chevron" className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">{rupiah(stats.omzet)}</p>
                </Link>
            </div>

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:hidden [&::-webkit-scrollbar]:hidden">
                    {[{ key: 'semua', judul: 'Semua', n: pesanans.length }, ...KOLOM.map((k) => ({ ...k, n: hitung(k.key) }))].map((t) => (
                        <button
                            key={t.key}
                            onClick={() => setTab(t.key)}
                            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
                                tab === t.key ? 'bg-brand-700 text-white' : 'bg-white text-brand-700 ring-1 ring-brand-100'
                            }`}
                        >
                            {t.judul} <span className="opacity-70">{t.n}</span>
                        </button>
                    ))}
                </div>
                <div className="relative w-full sm:ml-auto sm:max-w-xs">
                    <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Cari nomor atau nama"
                        className="w-full rounded-xl border-0 bg-white py-2 pl-9 pr-3 text-sm ring-1 ring-brand-100 focus:ring-2 focus:ring-brand-500"
                    />
                </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-3 lg:items-start">
                {KOLOM.map((k) => {
                    const daftar = tampil.filter((p) => p.status === k.key);
                    return (
                        <section key={k.key} className={`${tab === 'semua' || tab === k.key ? 'block' : 'hidden'} lg:block`}>
                            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                                <span className={`h-2 w-2 rounded-full ${k.dot}`} />
                                {k.judul}
                                <span className="font-normal text-gray-400">{daftar.length}</span>
                            </h2>
                            <div className="space-y-3">
                                {daftar.length ? (
                                    daftar.map((p) => <Kartu key={p.id} p={p} now={now} />)
                                ) : (
                                    <p className="rounded-2xl border border-dashed border-brand-200 py-8 text-center text-sm text-gray-400">
                                        Kosong
                                    </p>
                                )}
                            </div>
                        </section>
                    );
                })}
            </div>
        </>
    );
}

Dapur.layout = (page) => <KantinLayout>{page}</KantinLayout>;
