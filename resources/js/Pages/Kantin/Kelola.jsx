import Icon from '@/Components/Kantin/Icon';
import KantinLayout, { toast } from '@/Layouts/KantinLayout';
import { rupiah } from '@/lib/format';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { createPortal } from 'react-dom';

const field =
    'w-full rounded-xl border-0 bg-white py-2.5 px-3.5 text-sm ring-1 ring-brand-100 placeholder:text-gray-400 focus:ring-2 focus:ring-brand-500';

function Dialog({ judul, onClose, children }) {
    return createPortal(
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
            <div className="relative max-h-[90vh] w-full max-w-md animate-slide-up overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold">{judul}</h2>
                    <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-brand-50" aria-label="Tutup">
                        <Icon name="x" className="h-4 w-4" />
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body,
    );
}

function Field({ label, error, children }) {
    return (
        <label className="block">
            <span className="mb-1 flex items-baseline justify-between text-sm font-medium">
                {label}
                {error && <span className="text-xs font-normal text-red-600">{error}</span>}
            </span>
            {children}
        </label>
    );
}

function Simpan({ processing }) {
    return (
        <button
            type="submit"
            disabled={processing}
            className="mt-2 w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
            {processing ? 'Menyimpan…' : 'Simpan'}
        </button>
    );
}

function FormMenu({ menu, kategoris, lauks, onClose }) {
    const baru = !menu.id;
    const form = useForm({
        kategori_id: menu.kategori_id ?? kategoris[0]?.id ?? '',
        nama: menu.nama ?? '',
        deskripsi: menu.deskripsi ?? '',
        harga: menu.harga ?? '',
        stok: menu.stok ?? 0,
        tersedia: menu.tersedia ?? true,
        lauk_ids: menu.lauk_ids ?? [],
        foto: null,
        hapus_foto: false,
    });
    const [preview, setPreview] = useState(menu.foto ?? null);

    const pilihFoto = (file) => {
        form.setData((d) => ({ ...d, foto: file, hapus_foto: false }));
        setPreview(file ? URL.createObjectURL(file) : (menu.foto ?? null));
    };
    const buangFoto = () => {
        form.setData((d) => ({ ...d, foto: null, hapus_foto: true }));
        setPreview(null);
    };

    const toggle = (id) =>
        form.setData('lauk_ids', form.data.lauk_ids.includes(id) ? form.data.lauk_ids.filter((x) => x !== id) : [...form.data.lauk_ids, id]);

    const submit = (e) => {
        e.preventDefault();
        const opsi = {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                onClose();
                toast(baru ? 'Menu ditambahkan' : 'Menu tersimpan');
            },
            onError: () => toast('Periksa kembali isian form', 'error'),
        };
        if (baru) form.post(route('kelola.menu.store'), opsi);
        else {
            form.transform((d) => ({ ...d, _method: 'put' }));
            form.post(route('kelola.menu.update', menu.id), opsi);
        }
    };

    return (
        <Dialog judul={baru ? 'Tambah menu' : 'Ubah menu'} onClose={onClose}>
            <form onSubmit={submit} className="space-y-3">
                <div>
                    <span className="mb-1 flex items-baseline justify-between text-sm font-medium">
                        Foto <span className="text-xs font-normal text-red-600">{form.errors.foto}</span>
                    </span>
                    <div className="flex items-center gap-3">
                        <div className="grid h-20 w-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-50 text-brand-300">
                            {preview ? <img src={preview} alt="" className="h-full w-full object-cover" /> : <Icon name="image" className="h-6 w-6" />}
                        </div>
                        <div className="min-w-0 space-y-1.5">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => pilihFoto(e.target.files[0] ?? null)}
                                className="block w-full text-xs text-gray-500 file:mr-2 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-brand-800 hover:file:bg-brand-100"
                            />
                            {preview && (
                                <button type="button" onClick={buangFoto} className="text-xs font-medium text-red-600 hover:text-red-700">
                                    Hapus foto
                                </button>
                            )}
                            <p className="text-[11px] text-gray-400">JPG/PNG, maks 2 MB</p>
                        </div>
                    </div>
                </div>
                <Field label="Nama" error={form.errors.nama}>
                    <input className={field} value={form.data.nama} onChange={(e) => form.setData('nama', e.target.value)} required />
                </Field>
                <Field label="Kategori" error={form.errors.kategori_id}>
                    <select className={field} value={form.data.kategori_id} onChange={(e) => form.setData('kategori_id', e.target.value)}>
                        {kategoris.map((k) => (
                            <option key={k.id} value={k.id}>{k.nama}</option>
                        ))}
                    </select>
                </Field>
                <Field label="Deskripsi" error={form.errors.deskripsi}>
                    <input className={field} value={form.data.deskripsi} onChange={(e) => form.setData('deskripsi', e.target.value)} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                    <Field label="Harga" error={form.errors.harga}>
                        <input type="number" min="0" className={field} value={form.data.harga} onChange={(e) => form.setData('harga', e.target.value)} required />
                    </Field>
                    <Field label="Stok" error={form.errors.stok}>
                        <input type="number" min="0" className={field} value={form.data.stok} onChange={(e) => form.setData('stok', e.target.value)} required />
                    </Field>
                </div>
                <label className="flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" checked={form.data.tersedia} onChange={(e) => form.setData('tersedia', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
                    Tersedia
                </label>

                <div>
                    <span className="mb-1.5 block text-sm font-medium">Lauk tambahan untuk menu ini</span>
                    {lauks.length ? (
                        <div className="grid grid-cols-2 gap-2">
                            {lauks.map((l) => (
                                <label key={l.id} className={`flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm ring-1 transition ${form.data.lauk_ids.includes(l.id) ? 'bg-brand-50 ring-2 ring-brand-500' : 'ring-brand-100'}`}>
                                    <input type="checkbox" checked={form.data.lauk_ids.includes(l.id)} onChange={() => toggle(l.id)} className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
                                    <span>
                                        {l.nama}
                                        <span className="block text-xs text-gray-500">+{rupiah(l.harga)}</span>
                                    </span>
                                </label>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500">Belum ada lauk. Tambahkan di tab Lauk.</p>
                    )}
                </div>
                <Simpan processing={form.processing} />
            </form>
        </Dialog>
    );
}

function FormLauk({ lauk, onClose }) {
    const baru = !lauk.id;
    const form = useForm({ nama: lauk.nama ?? '', harga: lauk.harga ?? '', tersedia: lauk.tersedia ?? true });

    const submit = (e) => {
        e.preventDefault();
        const opsi = {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                toast(baru ? 'Lauk ditambahkan' : 'Lauk tersimpan');
            },
            onError: () => toast('Periksa kembali isian form', 'error'),
        };
        if (baru) form.post(route('kelola.lauk.store'), opsi);
        else form.put(route('kelola.lauk.update', lauk.id), opsi);
    };

    return (
        <Dialog judul={baru ? 'Tambah lauk' : 'Ubah lauk'} onClose={onClose}>
            <form onSubmit={submit} className="space-y-3">
                <Field label="Nama" error={form.errors.nama}>
                    <input className={field} value={form.data.nama} onChange={(e) => form.setData('nama', e.target.value)} required />
                </Field>
                <Field label="Harga tambahan" error={form.errors.harga}>
                    <input type="number" min="0" className={field} value={form.data.harga} onChange={(e) => form.setData('harga', e.target.value)} required />
                </Field>
                <label className="flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" checked={form.data.tersedia} onChange={(e) => form.setData('tersedia', e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
                    Tersedia
                </label>
                <Simpan processing={form.processing} />
            </form>
        </Dialog>
    );
}

function Baris({ judul, sub, kanan, onEdit, onHapus, onToggle, foto, aktif = true }) {
    return (
        <div className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-white p-3.5">
            {foto !== undefined && (
                <div className={`grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-50 text-brand-300 ${aktif ? '' : 'opacity-50'}`}>
                    {foto ? <img src={foto} alt="" className="h-full w-full object-cover" /> : <Icon name="image" className="h-5 w-5" />}
                </div>
            )}
            <div className={`min-w-0 flex-1 ${aktif ? '' : 'opacity-50'}`}>
                <p className="truncate text-[15px] font-semibold">{judul}</p>
                {sub && <p className="truncate text-xs text-gray-500">{sub}</p>}
            </div>
            <span className={`shrink-0 text-sm font-semibold text-brand-700 ${aktif ? '' : 'opacity-50'}`}>{kanan}</span>
            {onToggle && (
                <button
                    type="button"
                    role="switch"
                    aria-checked={aktif}
                    onClick={onToggle}
                    title={aktif ? 'Nonaktifkan' : 'Aktifkan'}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${aktif ? 'bg-brand-600' : 'bg-gray-300'}`}
                >
                    <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${aktif ? 'translate-x-5' : ''}`} />
                </button>
            )}
            <button type="button" onClick={onEdit} className="rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-800 hover:bg-brand-100">
                Ubah
            </button>
            {onHapus && (
                <button type="button" onClick={onHapus} className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600" aria-label="Hapus">
                    <Icon name="trash" className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}

export default function Kelola({ kategoris, menus, lauks }) {
    const [tab, setTab] = useState('menu');
    const [edit, setEdit] = useState(null); // { jenis: 'menu' | 'lauk', data: {} }

    const hapus = (nama, url) => {
        if (confirm(`Hapus "${nama}"?`))
            router.delete(url, { preserveScroll: true, onSuccess: () => toast(`"${nama}" dihapus`) });
    };

    const tabCls = (aktif) =>
        `rounded-lg px-4 py-2 text-sm font-medium transition ${aktif ? 'bg-white text-brand-800 shadow-sm' : 'text-brand-700/70'}`;

    return (
        <>
            <Head title="Kelola menu" />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Kelola menu</h1>
                    <Link href={route('dapur')} className="text-sm font-medium text-brand-600 hover:text-brand-800">
                        ← Kembali ke dapur
                    </Link>
                </div>
                <button
                    type="button"
                    onClick={() => setEdit({ jenis: tab, data: {} })}
                    className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 active:scale-95"
                >
                    <Icon name="plus" className="h-4 w-4" />
                    {tab === 'menu' ? 'Tambah menu' : 'Tambah lauk'}
                </button>
            </div>

            <div className="mb-4 inline-flex gap-1 rounded-xl bg-brand-50 p-1">
                <button type="button" onClick={() => setTab('menu')} className={tabCls(tab === 'menu')}>Menu ({menus.length})</button>
                <button type="button" onClick={() => setTab('lauk')} className={tabCls(tab === 'lauk')}>Lauk ({lauks.length})</button>
            </div>

            <div className="space-y-2">
                {tab === 'menu'
                    ? menus.map((m) => (
                          <Baris
                              key={m.id}
                              judul={m.nama}
                              foto={m.foto}
                              sub={`Stok ${m.stok} • ${m.lauk_ids.length} lauk tambahan${m.tersedia ? '' : ' • nonaktif'}`}
                              kanan={rupiah(m.harga)}
                              aktif={m.tersedia}
                              onToggle={() =>
                                  router.patch(route('kelola.menu.toggle', m.id), {}, {
                                      preserveScroll: true,
                                      onSuccess: () => toast(`${m.nama} ${m.tersedia ? 'dinonaktifkan' : 'diaktifkan'}`),
                                  })
                              }
                              onEdit={() => setEdit({ jenis: 'menu', data: m })}
                              onHapus={m.pernah_dipesan ? undefined : () => hapus(m.nama, route('kelola.menu.destroy', m.id))}
                          />
                      ))
                    : lauks.map((l) => (
                          <Baris
                              key={l.id}
                              judul={l.nama}
                              sub={l.tersedia ? null : 'Tidak tersedia'}
                              kanan={`+${rupiah(l.harga)}`}
                              aktif={l.tersedia}
                              onEdit={() => setEdit({ jenis: 'lauk', data: l })}
                              onHapus={() => hapus(l.nama, route('kelola.lauk.destroy', l.id))}
                          />
                      ))}
            </div>

            {edit?.jenis === 'menu' && (
                <FormMenu key={edit.data.id ?? 'baru'} menu={edit.data} kategoris={kategoris} lauks={lauks} onClose={() => setEdit(null)} />
            )}
            {edit?.jenis === 'lauk' && <FormLauk key={edit.data.id ?? 'baru'} lauk={edit.data} onClose={() => setEdit(null)} />}
        </>
    );
}

Kelola.layout = (page) => <KantinLayout>{page}</KantinLayout>;
