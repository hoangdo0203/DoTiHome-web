"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Check, X } from "lucide-react";

export type CartItem = {
  id: number;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  qty: number;
  stock: number;
};

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (id: number, qty: number) => void;
  remove: (id: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "dth_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc giỏ hàng đã lưu sau khi hydrate
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* giỏ hàng hỏng thì bỏ qua */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const showToast = useCallback((name: string) => {
    setToast(name);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  const add = useCallback<CartContextValue["add"]>(
    (item, qty = 1) => {
      setItems((prev) => {
        const found = prev.find((p) => p.id === item.id);
        if (found) {
          return prev.map((p) => (p.id === item.id ? { ...p, ...item, qty: Math.min(p.qty + qty, item.stock || 99) } : p));
        }
        return [...prev, { ...item, qty: Math.min(qty, item.stock || 99) }];
      });
      showToast(item.name);
    },
    [showToast],
  );

  const setQty = useCallback((id: number, qty: number) => {
    setItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, qty: Math.max(1, Math.min(qty, p.stock || 99)) } : p)),
    );
  }, []);

  const remove = useCallback((id: number) => setItems((prev) => prev.filter((p) => p.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: items.reduce((s, i) => s + i.qty * i.price, 0),
      add,
      setQty,
      remove,
      clear,
    }),
    [items, ready, add, setQty, remove, clear],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        {toast && (
          <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-[6px] bg-ink px-4 py-3 text-paper shadow-lg">
            <Check className="size-5 shrink-0 text-oak" aria-hidden />
            <p className="flex-1 text-sm">
              Đã thêm <strong className="font-semibold">{toast}</strong> vào giỏ hàng
            </p>
            <Link href="/gio-hang" className="shrink-0 text-sm font-semibold underline underline-offset-4">
              Xem giỏ
            </Link>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-white/10"
              aria-label="Đóng thông báo"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart phải nằm trong CartProvider");
  return ctx;
}
