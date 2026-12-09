import Icon from '@/Components/Kantin/Icon';
import KantinLayout, { toast } from '@/Layouts/KantinLayout';
import { useCart } from '@/lib/cart';
import { rupiah } from '@/lib/format';
import { Head, Link } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

function Stepper({ value, onChange, max }) {
    return (
        <div className="flex items-center justify-between rounded-xl bg-brand-600 text-white shadow-sm shadow-brand-600/30">
            <button
                type="button"
                onClick={() => onChange(value - 1)}
                className="grid h-9 w-10 place-items-center rounded-xl transition hover:bg-brand-700 active:scale-90"
                aria-label="Kurangi"
            >
                <Icon name="minus" className="h-4 w-4" />
            </button>
            <span key={value} className="animate-pop text-sm font-bold tabular-nums">
                {value}
            </span>
            <button
                type="button"
                onClick={() => onChange(value + 1)}
                disabled={value >= max}
                className="grid h-9 w-10 place-items-center rounded-xl transition hover:bg-brand-700 active:scale-90 disabled:opacity-40"
                aria-label="Tambah"
            >
                <Icon name="plus" className="h-4 w-4" />
            </button>
        </div>
    );
}

function LaukSheet({ menu, onClose, onConfirm }) {
    const [dipilih, setDipilih] = useState([]);
    const [tampil, setTampil] = useState(false);

    useEffect(() => {
        const t = requestAnimationFrame(() => setTampil(true));
        return () => cancelAnimationFrame(t);
    }, []);

    const tutup = (aksi) => {
        setTampil(false);
        setTimeout(aksi, 200);
    };

    const toggle = (l) =>
        setDipilih((p) => (p.some((x) => x.id === l.id) ? p.filter((x) => x.id !== l.id) : [...p, l]));
    const total = menu.harga + dipilih.reduce((n, l) => n + l.harga, 0);

    return createPortal(
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
            <div
                className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 ${
                    tampil ? 'opacity-100' : 'opacity-0'
                }`}
                onClick={() => tutup(onClose)}
            />
            <div
                role="dialog"
                aria-modal="true"
                className={`relative w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl transition-all duration-300 ease-out ${
                    tampil ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-90 opacity-0'
                }`}
            >
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold leading-snug">{menu.nama}</h2>
                        <p className="text-sm text-gray-500">Pilih lauk tambahan (boleh lebih dari satu)</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => tutup(onClose)}
                        className="rounded-lg px-2 text-2xl leading-none text-gray-400 hover:bg-brand-50 hover:text-brand-700"
                        aria-label="Tutup"
                    >
                        ×
                    </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                    {menu.lauk.map((l, i) => {
                        const aktif = dipilih.some((x) => x.id === l.id);
                        return (
                            <label
                                key={l.id}
                                style={{ transitionDelay: tampil ? `${i * 40}ms` : '0ms' }}
                                className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium ring-1 transition duration-300 active:scale-95 ${
                                    tampil ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                                } ${aktif ? 'bg-brand-50 text-brand-800 ring-2 ring-brand-500' : 'ring-brand-100 hover:bg-brand-50/50'}`}
                            >
                                <input
                                    type="checkbox"
                                    checked={aktif}
                                    onChange={() => toggle(l)}
                                    className="h-4 w-4 shrink-0 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                                />
                                <span className="min-w-0">
                                    <span className="block leading-tight">{l.nama}</span>
                                    <span className="block text-xs font-normal text-gray-500">+{rupiah(l.harga)}</span>
                                </span>
                            </label>
                        );
                    })}
                </div>

                <button
                    type="button"
                    onClick={() => tutup(() => onConfirm(dipilih))}
                    className="mt-5 w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-95"
                >
                    Tambah ke keranjang • <span key={total} className="inline-block animate-pop">{rupiah(total)}</span>
                </button>
            </div>
        </div>,
        document.body,
    );
}

function FotoPopup({ menu, onClose }) {
    const [tampil, setTampil] = useState(false);

    useEffect(() => {
        const t = requestAnimationFrame(() => setTampil(true));
        const esc = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', esc);
        return () => {
            cancelAnimationFrame(t);
            document.removeEventListener('keydown', esc);
        };
    }, [onClose]);

    return createPortal(
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
            <div
                className={`absolute inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ${
                    tampil ? 'opacity-100' : 'opacity-0'
                }`}
                onClick={onClose}
            />
            <figure
                role="dialog"
                aria-modal="true"
                aria-label={menu.nama}
                className={`relative max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl transition-all duration-300 ease-out ${
                    tampil ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
                }`}
            >
                <img src={menu.foto} alt={menu.nama} className="max-h-[75vh] w-full object-contain" />
                <figcaption className="px-4 py-3 text-center text-sm font-semibold text-brand-900">{menu.nama}</figcaption>
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/50 text-xl leading-none text-white transition hover:bg-black/70"
                    aria-label="Tutup"
                >
                    ×
                </button>
            </figure>
        </div>,
        document.body,
    );
}

function MenuCard({ menu, index = 0, kategori }) {
    const { add, setQty, qtyOf } = useCart();
    const [pilihLauk, setPilihLauk] = useState(false);
    const [lihatFoto, setLihatFoto] = useState(false);
    const [fotoMuat, setFotoMuat] = useState(false);
    const qty = qtyOf(menu.id);
    const adaLauk = menu.lauk?.length > 0;
    const nonaktif = !menu.tersedia;
    const habis = nonaktif || menu.stok <= 0;
    const menipis = !habis && menu.stok <= 5;

    return (
        <article
            style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
            className={`group flex animate-fade-up flex-col rounded-2xl border bg-white p-2.5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10 sm:p-3 ${
                qty > 0 ? 'border-brand-400 ring-1 ring-brand-400' : 'border-brand-100'
            }`}
        >
            <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-100 via-brand-50 to-amber-50 text-brand-300">
                {menu.foto ? (
                    <button
                        type="button"
                        onClick={() => setLihatFoto(true)}
                        className="h-full w-full cursor-zoom-in"
                        aria-label={`Lihat foto ${menu.nama}`}
                    >
                        {!fotoMuat && <span className="absolute inset-0 animate-pulse bg-brand-200/70" />}
                        <img
                            ref={(el) => el?.complete && !fotoMuat && setFotoMuat(true)}
                            src={menu.foto}
                            alt={menu.nama}
                            loading="lazy"
                            onLoad={() => setFotoMuat(true)}
                            onError={() => setFotoMuat(true)}
                            className={`h-full w-full object-cover transition duration-500 group-hover:scale-110 ${
                                fotoMuat ? 'opacity-100' : 'opacity-0'
                            }`}
                        />
                    </button>
                ) : (
                    <span className="select-none text-5xl font-bold text-brand-200 transition duration-500 group-hover:scale-125 group-hover:rotate-6">
                        {menu.nama.charAt(0).toUpperCase()}
                    </span>
                )}
                {kategori && (
                    <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-brand-700 backdrop-blur">
                        {kategori}
                    </span>
                )}
                {menipis && (
                    <span className="absolute bottom-2 left-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Sisa {menu.stok}
                    </span>
                )}
                {habis && (
                    <span className="pointer-events-none absolute inset-0 grid place-items-center bg-white/75 px-3 text-center text-sm font-semibold text-gray-500 backdrop-blur-[1px]">
                        {nonaktif ? 'Menu sedang tidak tersedia' : 'Menu sudah habis'}
                    </span>
                )}
            </div>

            <div className="mt-3 flex-1">
                <h3 className="text-[15px] font-semibold leading-snug">{menu.nama}</h3>
                {menu.deskripsi && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-500">{menu.deskripsi}</p>
                )}
            </div>

            <p className="mt-3 text-base font-semibold text-brand-700">{rupiah(menu.harga)}</p>

            <div className="mt-2.5">
                {qty > 0 ? (
                    <Stepper value={qty} onChange={(n) => setQty(menu.id, n)} max={menu.stok} />
                ) : (
                    <button
                        type="button"
                        disabled={habis}
                        onClick={() => {
                            if (adaLauk) return setPilihLauk(true);
                            add(menu);
                            toast(`${menu.nama} ditambahkan ke keranjang`);
                        }}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-100 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-600 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-brand-100 disabled:hover:text-brand-800"
                    >
                        <Icon name="plus" className="h-4 w-4" />
                        Tambah
                    </button>
                )}
            </div>

            {lihatFoto && <FotoPopup menu={menu} onClose={() => setLihatFoto(false)} />}

            {pilihLauk && (
                <LaukSheet
                    menu={menu}
                    onClose={() => setPilihLauk(false)}
                    onConfirm={(lauk) => {
                        add(menu, lauk);
                        setPilihLauk(false);
                        toast(`${menu.nama} ditambahkan ke keranjang`);
                    }}
                />
            )}
        </article>
    );
}

function CartBar() {
    const { count, total } = useCart();
    if (!count) return null;

    return (
        <Link
            href={route('keranjang')}
            className="fixed inset-x-4 bottom-[4.25rem] z-20 mx-auto flex max-w-md animate-slide-up items-center justify-between rounded-2xl bg-gradient-to-r from-brand-700 to-brand-500 px-4 py-3 text-white shadow-xl shadow-brand-900/30 transition active:scale-95 md:hidden"
        >
            <span className="flex items-center gap-2 text-sm">
                <Icon name="bag" className="h-4 w-4" />
                <span key={count} className="inline-block animate-pop">{count}</span> item
            </span>
            <span className="flex items-center gap-1 text-sm font-semibold">
                {rupiah(total)}
                <Icon name="chevron" className="h-4 w-4" />
            </span>
        </Link>
    );
}

function FilterUrutan({ urut, arah, setUrut, setArah }) {
    const [buka, setBuka] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!buka) return;
        const tutup = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setBuka(false);
        };
        document.addEventListener('mousedown', tutup);
        return () => document.removeEventListener('mousedown', tutup);
    }, [buka]);

    const opsi = (aktif, label, onClick) => (
        <button
            type="button"
            onClick={onClick}
            className={`w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                aktif ? 'bg-brand-600 text-white' : 'text-brand-800 hover:bg-brand-50'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div ref={ref} className="relative flex shrink-0 items-center gap-2">
            <button
                type="button"
                onClick={() => setArah(arah === 'asc' ? 'desc' : 'asc')}
                title={arah === 'asc' ? 'Ascending' : 'Descending'}
                aria-label={arah === 'asc' ? 'Ascending, klik untuk descending' : 'Descending, klik untuk ascending'}
                className="order-2 grid h-9 w-9 place-items-center rounded-full bg-white text-black ring-1 ring-brand-100 transition hover:bg-brand-50 hover:ring-brand-300 active:scale-90"
            >
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`h-5 w-5 transition-transform duration-300 ${arah === 'asc' ? '' : '-scale-y-100'}`}
                >
                    <path d="M5 4v15M2 16l3 3 3-3" />
                    <path d="M12 5h4M12 10h6M12 15h8M12 20h10" />
                </svg>
            </button>
            <button
                type="button"
                onClick={() => setBuka((b) => !b)}
                aria-expanded={buka}
                className="order-1 flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-50 hover:ring-brand-300 active:scale-95"
            >
                Filter
                <Icon name="chevron" className={`h-3.5 w-3.5 transition ${buka ? '-rotate-90' : 'rotate-90'}`} />
            </button>

            {buka && (
                <div className="absolute right-0 top-full order-3 mt-2 w-52 animate-fade-up rounded-2xl bg-white p-2 text-brand-900 shadow-xl shadow-brand-900/20">
                    <p className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                        Urutkan berdasarkan
                    </p>
                    {opsi(urut === 'abjad', 'Abjad', () => setUrut('abjad'))}
                    {opsi(urut === 'harga', 'Harga', () => setUrut('harga'))}
                </div>
            )}
        </div>
    );
}

export default function Menu({ kategoris, menus }) {
    const [q, setQ] = useState('');
    const [kat, setKat] = useState(null);
    const [urut, setUrut] = useState('abjad');
    const [arah, setArah] = useState('asc');
    const [hanyaTersedia, setHanyaTersedia] = useState(false);

    const tampil = useMemo(() => {
        const kata = q.trim().toLowerCase();
        const hasil = menus.filter(
            (m) =>
                (!kat || m.kategori_id === kat) &&
                (!kata || m.nama.toLowerCase().includes(kata)) &&
                (!hanyaTersedia || (m.tersedia && m.stok > 0)),
        );
        const faktor = arah === 'asc' ? 1 : -1;
        return hasil.sort((a, b) =>
            urut === 'harga'
                ? (a.harga - b.harga || a.nama.localeCompare(b.nama)) * faktor
                : a.nama.localeCompare(b.nama) * faktor,
        );
    }, [menus, q, kat, urut, arah, hanyaTersedia]);

    const namaKategori = useMemo(() => Object.fromEntries(kategoris.map((k) => [k.id, k.nama])), [kategoris]);
    const jumlahPerKat = useMemo(() => {
        const hitung = {};
        menus.forEach((m) => {
            hitung[m.kategori_id] = (hitung[m.kategori_id] || 0) + 1;
        });
        return hitung;
    }, [menus]);

    const chip = (aktif) =>
        `flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition duration-200 active:scale-95 ${
            aktif
                ? 'bg-brand-700 text-white shadow-md shadow-brand-700/30'
                : 'bg-white text-brand-700 ring-1 ring-brand-100 hover:-translate-y-0.5 hover:bg-brand-50 hover:ring-brand-300'
        }`;

    const hitung = (aktif, n) => (
        <span
            className={`rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${
                aktif ? 'bg-white/20 text-white' : 'bg-brand-50 text-brand-600'
            }`}
        >
            {n}
        </span>
    );

    return (
        <>
            <Head title="Menu" />

            <section className="relative z-0 mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 px-5 py-7 text-white shadow-lg shadow-brand-900/20 sm:px-8 sm:py-10">
                <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 animate-float rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 animate-float rounded-full bg-amber-300/20 [animation-delay:1.5s]" />
                <div className="pointer-events-none absolute right-6 top-6 hidden h-16 w-16 rounded-full border-4 border-white/20 sm:block" />

                <div className="relative max-w-xl animate-fade-up">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" />
                        Dapur buka · {menus.length} menu tersedia
                    </span>
                    <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Mau makan apa hari ini?</h1>
                    <p className="mt-2 text-sm text-white/80 sm:text-base">
                        Pesan dari meja, ambil saat nomormu dipanggil.
                    </p>

                    <div className="group relative mt-5">
                        <Icon
                            name="search"
                            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400 transition group-focus-within:text-brand-600"
                        />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Cari makanan atau minuman"
                            className="w-full rounded-2xl border-0 bg-white py-3 pl-11 pr-4 text-sm text-brand-900 shadow-lg shadow-brand-900/20 transition placeholder:text-gray-400 focus:ring-4 focus:ring-amber-300/60"
                        />
                    </div>
                </div>
            </section>

            <div className="sticky top-[57px] z-20 -mx-4 mb-5 bg-canvas/90 px-4 py-2 backdrop-blur sm:mx-0 sm:px-0">
                <div className="flex items-center gap-2">
                    <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto py-1 [&::-webkit-scrollbar]:hidden">
                        <button type="button" onClick={() => setKat(null)} className={chip(kat === null)}>
                            Semua {hitung(kat === null, menus.length)}
                        </button>
                        {kategoris.map((k) => (
                            <button key={k.id} type="button" onClick={() => setKat(k.id)} className={chip(kat === k.id)}>
                                {k.nama} {hitung(kat === k.id, jumlahPerKat[k.id] || 0)}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => setHanyaTersedia((v) => !v)}
                            aria-pressed={hanyaTersedia}
                            className={chip(hanyaTersedia)}
                        >
                            {hanyaTersedia && <Icon name="check" className="h-3.5 w-3.5" />}
                            Tersedia saja
                        </button>
                    </div>
                    <FilterUrutan urut={urut} arah={arah} setUrut={setUrut} setArah={setArah} />
                </div>
            </div>

            {tampil.length ? (
                <div
                    key={`${kat}-${q}-${urut}-${arah}-${hanyaTersedia}`}
                    className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5"
                >
                    {tampil.map((m, i) => (
                        <MenuCard key={m.id} menu={m} index={i} kategori={kat ? null : namaKategori[m.kategori_id]} />
                    ))}
                </div>
            ) : (
                <div className="animate-fade-up py-16 text-center">
                    <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-400">
                        <Icon name="search" className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-medium text-brand-800">Menu tidak ditemukan</p>
                    <button
                        type="button"
                        onClick={() => {
                            setQ('');
                            setKat(null);
                            setHanyaTersedia(false);
                        }}
                        className="mt-2 text-sm font-medium text-brand-600 hover:text-brand-800"
                    >
                        Reset pencarian
                    </button>
                </div>
            )}

            <CartBar />
        </>
    );
}

Menu.layout = (page) => <KantinLayout>{page}</KantinLayout>;
