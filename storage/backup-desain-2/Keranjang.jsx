import Icon from '@/Components/Kantin/Icon';
import KantinLayout from '@/Layouts/KantinLayout';
import { hargaSatuan, useCart } from '@/lib/cart';
import { rupiah } from '@/lib/format';
import { Head, Link, useForm } from '@inertiajs/react';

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

function Label({ children, error }) {
    return (
        <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-sm font-medium">{children}</span>
            {error && <span className="text-xs text-red-600">{error}</span>}
        </div>
    );
}

export default function Keranjang() {
    const { items, setQty, remove, setNote, total, count, clear } = useCart();
    const form = useForm({ nama_pembeli: '', no_hp: '', tipe_pesanan: 'dine_in', metode_bayar: 'cash' });

    const submit = (e) => {
        e.preventDefault();
        form.transform((d) => ({
            ...d,
            items: items.map((i) => ({ menu_id: i.menu_id, jumlah: i.jumlah, catatan: i.catatan || null,
                lauk_ids: (i.lauk ?? []).map((l) => l.id),
            })),
        }));
        form.post(route('pesanan.store'), { onSuccess: clear });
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
                                { v: 'qris', t: 'QRIS', d: 'Scan di kasir' },
                                { v: 'transfer', t: 'Transfer', d: 'Konfirmasi manual ke kasir' },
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
                                        onChange={() => form.setData('metode_bayar', m.v)}
                                        className="h-4 w-4 border-gray-300 text-brand-600 focus:ring-brand-500"
                                    />
                                    <span>
                                        <span className="block text-sm font-medium">{m.t}</span>
                                        <span className="block text-xs text-gray-500">{m.d}</span>
                                    </span>
                                </label>
                            ))}
                        </div>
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

                    {(form.errors.items || form.errors['items.0.menu_id']) && (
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
        </>
    );
}

Keranjang.layout = (page) => <KantinLayout>{page}</KantinLayout>;
