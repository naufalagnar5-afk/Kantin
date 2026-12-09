import Icon from '@/Components/Kantin/Icon';
import { CartProvider, useCart } from '@/lib/cart';
import { rupiah } from '@/lib/format';
import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const NAV = [
    { name: 'Menu', icon: 'menu', route: 'menu', match: (u) => u === '/' || u.startsWith('/?') },
    { name: 'Keranjang', icon: 'bag', route: 'keranjang', match: (u) => u.startsWith('/keranjang') },
    { name: 'Antrean', icon: 'receipt', route: 'antrean', match: (u) => u.startsWith('/antrean') },
];

function Logo() {
    return (
        <Link href={route('menu')} className="flex items-center" aria-label="Adifah Kantin dan Katering">
            <img src="/images/logo.png" alt="Adifah Kantin dan Katering" className="h-9 w-auto" />
        </Link>
    );
}

function Badge({ n }) {
    if (!n) return null;
    return (
        <span
            key={n}
            className="absolute -right-2 -top-1.5 grid h-4 min-w-4 animate-pop place-items-center rounded-full bg-amber-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white"
        >
            {n}
        </span>
    );
}

const UKURAN = ['normal', 'besar', 'sangat-besar'];
const LABEL_UKURAN = { normal: 'Normal', besar: 'Besar', 'sangat-besar': 'Sangat besar' };

function Tampilan() {
    const [gelap, setGelap] = useState(false);
    const [ukuran, setUkuran] = useState('normal');

    useEffect(() => {
        const d = document.documentElement;
        setGelap(d.classList.contains('dark'));
        setUkuran(d.dataset.fs || 'normal');
    }, []);

    const simpan = (k, v) => {
        try {
            localStorage.setItem(k, v);
        } catch {
            /* abaikan */
        }
    };

    const ubahTema = () => {
        const baru = !gelap;
        document.documentElement.classList.toggle('dark', baru);
        simpan('kantin.tema', baru ? 'gelap' : 'terang');
        setGelap(baru);
    };

    const ubahUkuran = () => {
        const baru = UKURAN[(UKURAN.indexOf(ukuran) + 1) % UKURAN.length];
        if (baru === 'normal') delete document.documentElement.dataset.fs;
        else document.documentElement.dataset.fs = baru;
        simpan('kantin.font', baru === 'normal' ? '' : baru);
        setUkuran(baru);
    };

    const btn =
        'grid h-9 min-w-9 place-items-center rounded-lg px-2 text-brand-700 transition hover:bg-brand-100 active:scale-90';

    return (
        <div className="flex items-center gap-0.5">
            <button
                type="button"
                onClick={ubahUkuran}
                title={`Ukuran teks: ${LABEL_UKURAN[ukuran]}`}
                aria-label={`Ukuran teks: ${LABEL_UKURAN[ukuran]}. Klik untuk mengganti`}
                className={btn}
            >
                <span className="font-bold leading-none">
                    <span className="text-xs">A</span>
                    <span className={ukuran === 'normal' ? 'text-base' : ukuran === 'besar' ? 'text-lg' : 'text-xl'}>A</span>
                </span>
            </button>
            <button
                type="button"
                onClick={ubahTema}
                title={gelap ? 'Mode terang' : 'Mode gelap'}
                aria-label={gelap ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
                className={btn}
            >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    {gelap ? (
                        <>
                            <circle cx="12" cy="12" r="4" />
                            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                        </>
                    ) : (
                        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
                    )}
                </svg>
            </button>
        </div>
    );
}

function Shell({ children }) {
    const { url } = usePage();
    const { count, total } = useCart();

    return (
        <div className="min-h-screen bg-canvas text-brand-900">
            <header className="sticky top-0 z-30 border-b border-brand-100 bg-white/85 backdrop-blur">
                <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
                    <Logo />
                    <div className="flex items-center gap-1">
                    <nav className="hidden items-center gap-1 md:flex">
                        {NAV.map((n) => (
                            <Link
                                key={n.name}
                                href={route(n.route)}
                                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition duration-200 ${
                                    n.match(url) ? 'bg-brand-100 text-brand-800' : 'text-brand-700/70 hover:-translate-y-0.5 hover:bg-brand-50'
                                }`}
                            >
                                {n.name}
                            </Link>
                        ))}
                        <Link
                            href={route('keranjang')}
                            className="relative ml-2 flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm shadow-brand-600/30 transition hover:bg-brand-700 hover:shadow-md active:scale-95"
                        >
                            <Icon name="bag" className="h-4 w-4" />
                            {count > 0 ? rupiah(total) : 'Keranjang'}
                            <Badge n={count} />
                        </Link>
                    </nav>
                    <Tampilan />
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 md:pb-12">{children}</main>

            <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-100 bg-white md:hidden">
                <div className="mx-auto grid max-w-md grid-cols-3 pb-[env(safe-area-inset-bottom)]">
                    {NAV.map((n) => {
                        const aktif = n.match(url);
                        return (
                            <Link
                                key={n.name}
                                href={route(n.route)}
                                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition active:scale-90 ${
                                    aktif ? 'text-brand-700' : 'text-gray-400'
                                }`}
                            >
                                <span
                                    className={`relative rounded-full px-4 py-1 transition-colors duration-200 ${
                                        aktif ? 'bg-brand-100' : ''
                                    }`}
                                >
                                    <Icon name={n.icon} className="h-5 w-5" />
                                    {n.name === 'Keranjang' && <Badge n={count} />}
                                </span>
                                {n.name}
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}

export default function KantinLayout({ children }) {
    return (
        <CartProvider>
            <Shell>{children}</Shell>
        </CartProvider>
    );
}
