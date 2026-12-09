import Icon from '@/Components/Kantin/Icon';
import KantinLayout, { toast } from '@/Layouts/KantinLayout';
import { hargaSatuan, useCart } from '@/lib/cart';
import { METODE, TIPE, rupiah } from '@/lib/format';
import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

function SaranMinuman({ saran }) {
    const { add, qtyOf } = useCart();
    if (!saran?.length) return null;

    return (
        <div className="rounded-2xl border border-dashed border-brand-200 p-3.5">
            <p className="text-sm font-semibold">Tambah minuman?</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {saran.map((m) => {
                    const ada = qtyOf(m.id) > 0;
                    return (
                        <button
                            key={m.id}
                            type="button"
                            disabled={ada}
                            onClick={() => {
                                add(m);
                                toast(`${m.nama} ditambahkan ke keranjang`);
                            }}
                            className="group flex flex-col overflow-hidden rounded-xl bg-white text-left ring-1 ring-brand-100 transition hover:-translate-y-0.5 hover:ring-brand-300 active:scale-95 disabled:cursor-default disabled:hover:translate-y-0"
                        >
                            <span className="grid aspect-[4/3] place-items-center overflow-hidden bg-gradient-to-br from-brand-100 to-brand-50 text-2xl font-bold text-brand-300">
                                {m.foto ? (
                                    <img src={m.foto} alt="" loading="lazy" className="h-full w-full object-cover" />
                                ) : (
                                    m.nama.charAt(0)
                                )}
                            </span>
                            <span className="p-2">
                                <span className="block truncate text-xs font-medium">{m.nama}</span>
                                <span className="mt-0.5 flex items-center justify-between text-xs">
                                    <span className="font-semibold text-brand-700">{rupiah(m.harga)}</span>
                                    {ada ? (
                                        <Icon name="check" className="h-4 w-4 text-brand-500" />
                                    ) : (
                                        <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-white">
                                            <Icon name="plus" className="h-3 w-3" />
                                        </span>
                                    )}
                                </span>
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function Konfirmasi({ items, data, total, processing, onBatal, onPesan }) {
    const [tampil, setTampil] = useState(false);

    useEffect(() => {
        const t = requestAnimationFrame(() => setTampil(true));
        const esc = (e) => e.key === 'Escape' && !processing && onBatal();
        document.addEventListener('keydown', esc);
        return () => {
            cancelAnimationFrame(t);
            document.removeEventListener('keydown', esc);
        };
    }, [onBatal, processing]);

    return createPortal(
        <div className="fixed inset-0 z-50 grid place-items-end p-0 sm:place-items-center sm:p-4">
            <div
                className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 ${tampil ? 'opacity-100' : 'opacity-0'}`}
                onClick={() => !processing && onBatal()}
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="judul-konfirmasi"
                className={`relative w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl transition-all duration-300 ease-out sm:rounded-3xl ${
                    tampil ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                }`}
            >
                <h2 id="judul-konfirmasi" className="text-lg font-semibold">Konfirmasi pesanan</h2>
                <p className="text-sm text-gray-500">Pastikan pesananmu sudah benar.</p>

                <ul className="mt-4 max-h-56 space-y-2 overflow-y-auto rounded-xl bg-canvas p-3 text-sm">
                    {items.map((i) => (
                        <li key={i.menu_id} className="flex justify-between gap-3">
                            <span className="min-w-0">
                                <span className="font-medium">
                                    {i.jumlah}× {i.nama}
                                </span>
                                {i.lauk?.length > 0 && (
                                    <span className="block text-xs text-gray-500">+ {i.lauk.map((l) => l.nama).join(', ')}</span>
                                )}
                                {i.catatan && <span className="block text-xs text-amber-700">Catatan: {i.catatan}</span>}
                            </span>
                            <span className="shrink-0 text-gray-600">{rupiah(i.jumlah * hargaSatuan(i))}</span>
                        </li>
                    ))}
                </ul>

                <dl className="mt-4 grid grid-cols-2 gap-y-1.5 text-sm">
                    <dt className="text-gray-500">Atas nama</dt>
                    <dd className="text-right font-medium">{data.nama_pembeli}</dd>
                    <dt className="text-gray-500">Tipe</dt>
                    <dd className="text-right font-medium">{TIPE[data.tipe_pesanan]}</dd>
                    <dt className="text-gray-500">Pembayaran</dt>
                    <dd className="text-right font-medium">{METODE[data.metode_bayar]}</dd>
                    {data.bukti_bayar && (
                        <>
                            <dt className="text-gray-500">Bukti bayar</dt>
                            <dd className="truncate text-right font-medium">{data.bukti_bayar.name}</dd>
                        </>
                    )}
                    <dt className="pt-2 font-semibold">Total</dt>
                    <dd className="pt-2 text-right text-lg font-semibold text-brand-700">{rupiah(total)}</dd>
                </dl>

                <div className="mt-5 flex gap-2">
                    <button
                        type="button"
                        onClick={onBatal}
                        disabled={processing}
                        className="flex-1 rounded-xl bg-brand-50 py-3 text-sm font-semibold text-brand-800 transition hover:bg-brand-100 disabled:opacity-60"
                    >
                        Periksa lagi
                    </button>
                    <button
                        type="button"
                        onClick={onPesan}
                        disabled={processing}
                        autoFocus
                        className="flex-[1.4] rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-95 disabled:opacity-60"
                    >
                        {processing ? 'Memproses…' : 'Ya, pesan sekarang'}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}

const field =
    'w-full rounded-xl border-0 bg-white py-2.5 px-3.5 text-sm ring-1 ring-brand-100 placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500';

function Segmented({ value, onChange, options }) {
    return (
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-brand-50 p-1">
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    onClick={() => onChange(o.value)}
                    className={`rounded-lg py-2 text-sm font-medium transition ${
                        value === o.value ? 'bg-white text-brand-800 shadow-sm' : 'text-brand-700/70'
                    }`}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

// Data dummy: ganti dengan rekening asli kantin.
const REKENING = { bank: 'Bank BCA', nomor: '123456789', nama: 'Kantin' };

function BuktiBayar({ metode, file, onFile, error }) {
    const [pratinjau, setPratinjau] = useState(null);

    useEffect(() => {
        if (!file) return setPratinjau(null);
        const url = URL.createObjectURL(file);
        setPratinjau(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    return (
        <div className="mt-3 space-y-3 rounded-xl bg-canvas p-3.5">
            {metode === 'qris' ? (
                <div className="text-center">
                    <p className="text-sm font-medium">Scan QRIS berikut, lalu bayar sesuai total</p>
                    <a href="/images/qris.png" target="_blank" rel="noreferrer" className="mx-auto mt-2 block max-w-[240px]">
                        <img src="/images/qris.png" alt="Kode QRIS kantin" className="w-full rounded-lg ring-1 ring-brand-100" />
                    </a>
                    <p className="mt-1 text-xs text-gray-500">Ketuk gambar untuk memperbesar</p>
                </div>
            ) : (
                <div>
                    <p className="text-sm font-medium">Transfer ke rekening berikut</p>
                    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                        <dt className="text-gray-500">Bank</dt>
                        <dd className="font-medium">{REKENING.bank}</dd>
                        <dt className="text-gray-500">No. rekening</dt>
                        <dd className="flex items-center gap-2 font-semibold tabular-nums">
                            {REKENING.nomor}
                            <button
                                type="button"
                                onClick={() => navigator.clipboard?.writeText(REKENING.nomor).then(() => toast('Nomor rekening disalin'))}
                                className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-brand-700 ring-1 ring-brand-100 hover:bg-brand-50"
                            >
                                Salin
                            </button>
                        </dd>
                        <dt className="text-gray-500">Atas nama</dt>
                        <dd className="font-medium">{REKENING.nama}</dd>
                    </dl>
                </div>
            )}

            <div>
                <Label error={error}>Upload bukti pembayaran</Label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-brand-100 hover:ring-brand-300">
                    {pratinjau ? (
                        <img src={pratinjau} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                    ) : (
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-500">
                            <Icon name="image" className="h-5 w-5" />
                        </span>
                    )}
                    <span className="min-w-0 text-sm">
                        <span className="block truncate font-medium">{file ? file.name : 'Pilih foto / screenshot'}</span>
                        <span className="block text-xs text-gray-500">JPG, PNG, atau WEBP, maks. 4 MB</span>
                    </span>
                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                        className="sr-only"
                        required
                    />
                </label>
            </div>
        </div>
    );
}

function Label({ children, error }) {
    return (
        <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-sm font-medium">{children}</span>
            {error && <span className="text-xs text-red-600">{error}</span>}
        </div>
    );
}

export default function Keranjang({ saran = [] }) {
    const { items, setQty, remove, setNote, total, count, clear } = useCart();
    const form = useForm({ nama_pembeli: '', no_hp: '', tipe_pesanan: 'dine_in', metode_bayar: 'cash', bukti_bayar: null });
    const [konfirmasi, setKonfirmasi] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        setKonfirmasi(true);
    };

    const kirim = () => {
        form.transform((d) => ({
            ...d,
            items: items.map((i) => ({ menu_id: i.menu_id, jumlah: i.jumlah, catatan: i.catatan || null,
                lauk_ids: (i.lauk ?? []).map((l) => l.id),
            })),
        }));
        form.post(route('pesanan.store'), {
            onSuccess: () => {
                try {
                    sessionStorage.setItem('kantin.pesananBaru', '1');
                } catch {
                    /* abaikan */
                }
                clear();
            },
            onError: (errors) => {
                setKonfirmasi(false);
                const itemErr = Object.keys(errors).some((k) => k.startsWith('items.'));
                toast(
                    errors.items ||
                        errors.bukti_bayar ||
                        (itemErr ? 'Ada menu di keranjang yang sudah tidak tersedia. Hapus lalu pesan ulang.' : null) ||
                        'Pesanan gagal dikirim. Periksa kembali isian.',
                    'error',
                );
            },
        });
    };

    if (!items.length) {
        return (
            <>
                <Head title="Keranjang" />
                <div className="mx-auto max-w-sm py-20 text-center">
                    <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-400">
                        <Icon name="bag" className="h-6 w-6" />
                    </div>
                    <h1 className="text-lg font-semibold">Keranjang masih kosong</h1>
                    <p className="mt-1 text-sm text-gray-500">Pilih menu dulu, lalu kembali ke sini untuk memesan.</p>
                    <Link
                        href={route('menu')}
                        className="mt-5 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
                    >
                        Lihat menu
                    </Link>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title="Keranjang" />
            <h1 className="mb-5 text-2xl font-semibold tracking-tight">Keranjang</h1>

            <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
                <section className="space-y-3">
                    {items.map((i) => (
                        <div key={i.menu_id} className="rounded-2xl border border-brand-100 bg-white p-3.5">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h2 className="text-[15px] font-semibold leading-snug">{i.nama}</h2>
                                    {i.lauk?.length > 0 && (
                                        <p className="mt-0.5 text-xs text-gray-500">
                                            + {i.lauk.map((l) => l.nama).join(', ')}
                                        </p>
                                    )}
                                    <p className="mt-0.5 text-sm font-semibold text-brand-700">{rupiah(hargaSatuan(i))}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => remove(i.menu_id)}
                                    className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                                    aria-label={`Hapus ${i.nama}`}
                                >
                                    <Icon name="trash" className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="mt-3 flex items-center gap-3">
                                <input
                                    value={i.catatan}
                                    onChange={(e) => setNote(i.menu_id, e.target.value)}
                                    maxLength={500}
                                    placeholder="Catatan (mis. sambal dipisah)"
                                    className="min-w-0 flex-1 rounded-lg border-0 bg-brand-50 px-3 py-2 text-sm placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500"
                                />
                                <div className="flex shrink-0 items-center rounded-lg bg-brand-50">
                                    <button type="button" onClick={() => setQty(i.menu_id, i.jumlah - 1)} className="grid h-9 w-9 place-items-center text-brand-700" aria-label="Kurangi">
                                        <Icon name="minus" className="h-4 w-4" />
                                    </button>
                                    <span className="w-6 text-center text-sm font-semibold tabular-nums">{i.jumlah}</span>
                                    <button type="button" onClick={() => setQty(i.menu_id, i.jumlah + 1)} disabled={i.jumlah >= i.stok} className="grid h-9 w-9 place-items-center text-brand-700 disabled:opacity-40" aria-label="Tambah">
                                        <Icon name="plus" className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                    <Link href={route('menu')} className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-800">
                        <Icon name="plus" className="h-4 w-4" /> Tambah menu
                    </Link>

                    <SaranMinuman saran={saran} />
                </section>

                <aside className="space-y-5 rounded-2xl border border-brand-100 bg-white p-4 sm:p-5 lg:sticky lg:top-20">
                    <div>
                        <Label>Tipe pesanan</Label>
                        <Segmented
                            value={form.data.tipe_pesanan}
                            onChange={(v) => form.setData('tipe_pesanan', v)}
                            options={[
                                { value: 'dine_in', label: 'Makan di tempat' },
                                { value: 'take_away', label: 'Bungkus' },
                            ]}
                        />
                    </div>

                    <div>
                        <Label error={form.errors.nama_pembeli}>Nama</Label>
                        <input
                            value={form.data.nama_pembeli}
                            onChange={(e) => form.setData('nama_pembeli', e.target.value)}
                            placeholder="Nama untuk dipanggil"
                            className={field}
                            autoComplete="name"
                            required
                        />
                    </div>

                    <div>
                        <Label error={form.errors.no_hp}>
                            WhatsApp <span className="font-normal text-gray-400">(opsional)</span>
                        </Label>
                        <input
                            value={form.data.no_hp}
                            onChange={(e) => form.setData('no_hp', e.target.value)}
                            placeholder="08xx xxxx xxxx"
                            inputMode="tel"
                            className={field}
                            autoComplete="tel"
                        />
                    </div>

                    <div>
                        <Label>Pembayaran</Label>
                        <div className="space-y-2">
                            {[
                                { v: 'cash', t: 'Tunai di kasir', d: 'Bayar saat mengambil pesanan' },
                                { v: 'qris', t: 'QRIS', d: 'Scan QRIS lalu upload bukti bayar' },
                                { v: 'transfer', t: 'Transfer', d: 'Transfer lalu upload bukti bayar' },
                            ].map((m) => (
                                <label
                                    key={m.v}
                                    className={`flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 ring-1 transition ${
                                        form.data.metode_bayar === m.v ? 'bg-brand-50 ring-2 ring-brand-500' : 'ring-brand-100 hover:bg-brand-50/50'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="metode_bayar"
                                        value={m.v}
                                        checked={form.data.metode_bayar === m.v}
                                        onChange={() => form.setData((d) => ({ ...d, metode_bayar: m.v, bukti_bayar: null }))}
                                        className="h-4 w-4 border-gray-300 text-brand-600 focus:ring-brand-500"
                                    />
                                    <span>
                                        <span className="block text-sm font-medium">{m.t}</span>
                                        <span className="block text-xs text-gray-500">{m.d}</span>
                                    </span>
                                </label>
                            ))}
                        </div>
                        {form.data.metode_bayar !== 'cash' && (
                            <BuktiBayar
                                key={form.data.metode_bayar}
                                metode={form.data.metode_bayar}
                                file={form.data.bukti_bayar}
                                onFile={(f) => form.setData('bukti_bayar', f)}
                                error={form.errors.bukti_bayar}
                            />
                        )}
                    </div>

                    <div className="border-t border-brand-100 pt-4">
                        <div className="flex items-baseline justify-between text-sm text-gray-500">
                            <span>Subtotal ({count} item)</span>
                            <span>{rupiah(total)}</span>
                        </div>
                        <div className="mt-2 flex items-baseline justify-between">
                            <span className="font-semibold">Total</span>
                            <span className="text-xl font-semibold text-brand-700">{rupiah(total)}</span>
                        </div>
                    </div>

                    {(form.errors.items || Object.keys(form.errors).some((k) => k.startsWith('items.'))) && (
                        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                            {form.errors.items || 'Ada menu yang tidak tersedia. Periksa keranjangmu.'}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                    >
                        {form.processing ? 'Memproses…' : `Pesan • ${rupiah(total)}`}
                    </button>
                </aside>
            </form>

            {konfirmasi && (
                <Konfirmasi
                    items={items}
                    data={form.data}
                    total={total}
                    processing={form.processing}
                    onBatal={() => setKonfirmasi(false)}
                    onPesan={kirim}
                />
            )}
        </>
    );
}

Keranjang.layout = (page) => <KantinLayout>{page}</KantinLayout>;
