import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const KEY = 'kantin.cart.v1';
const CartContext = createContext(null);

/** Harga per porsi = harga menu + lauk tambahan (server menghitung ulang saat pesan). */
export const hargaSatuan = (i) => i.harga + (i.lauk ?? []).reduce((n, l) => n + l.harga, 0);

export function CartProvider({ children }) {
    const [items, setItems] = useState([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
            if (Array.isArray(saved)) setItems(saved);
        } catch {
            /* abaikan data rusak */
        }
        setReady(true);
    }, []);

    useEffect(() => {
        if (ready) localStorage.setItem(KEY, JSON.stringify(items));
    }, [items, ready]);

    const value = useMemo(() => {
        const setQty = (id, jumlah) =>
            setItems((prev) =>
                prev
                    .map((i) => (i.menu_id === id ? { ...i, jumlah: Math.min(jumlah, i.stok) } : i))
                    .filter((i) => i.jumlah > 0),
            );

        return {
            items,
            count: items.reduce((n, i) => n + i.jumlah, 0),
            total: items.reduce((n, i) => n + i.jumlah * hargaSatuan(i), 0),
            qtyOf: (id) => items.find((i) => i.menu_id === id)?.jumlah ?? 0,
            add: (menu, lauk = []) =>
                setItems((prev) => {
                    const ada = prev.find((i) => i.menu_id === menu.id);
                    if (!ada) {
                        return [
                            ...prev,
                            { menu_id: menu.id, nama: menu.nama, harga: menu.harga, stok: menu.stok, jumlah: 1, catatan: '', lauk },
                        ];
                    }
                    return prev.map((i) =>
                        i.menu_id === menu.id ? { ...i, stok: menu.stok, jumlah: Math.min(i.jumlah + 1, menu.stok) } : i,
                    );
                }),
            setQty,
            remove: (id) => setQty(id, 0),
            setNote: (id, catatan) =>
                setItems((prev) => prev.map((i) => (i.menu_id === id ? { ...i, catatan } : i))),
            clear: () => setItems([]),
        };
    }, [items]);

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
