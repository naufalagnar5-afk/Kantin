import { useEffect, useState } from 'react';

const idr = new Intl.NumberFormat('id-ID');

export const rupiah = (n) => `Rp ${idr.format(Math.round(Number(n) || 0))}`;

export function sejak(iso, now = Date.now()) {
    if (!iso) return '';
    const menit = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
    if (menit < 1) return 'Baru saja';
    if (menit < 60) return `${menit} mnt lalu`;
    return `${Math.floor(menit / 60)} jam lalu`;
}

/** Re-render berkala agar teks waktu relatif tetap segar. */
export function useNow(interval = 30000) {
    const [now, setNow] = useState(Date.now());
    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), interval);
        return () => clearInterval(t);
    }, [interval]);
    return now;
}

export const STATUS = {
    menunggu: { label: 'Menunggu konfirmasi', tone: 'bg-amber-50 text-amber-800 ring-amber-200' },
    diproses: { label: 'Sedang dimasak', tone: 'bg-sky-50 text-sky-800 ring-sky-200' },
    siap: { label: 'Siap diambil', tone: 'bg-brand-100 text-brand-800 ring-brand-300' },
    selesai: { label: 'Selesai', tone: 'bg-gray-100 text-gray-600 ring-gray-200' },
    dibatalkan: { label: 'Dibatalkan', tone: 'bg-red-50 text-red-700 ring-red-200' },
};

export const TIPE = { dine_in: 'Makan di tempat', take_away: 'Bungkus' };
export const METODE = { cash: 'Tunai di kasir', transfer: 'Transfer', qris: 'QRIS' };
