"use client";

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";

export type CartLine = { code: string; name: string; priceKes: number; qty: number };
type Cart = { lines: CartLine[]; set: (l: CartLine) => void; remove: (code: string) => void; clear: () => void };

const Ctx = createContext<Cart | null>(null);
const KEY = "tkc-cart";

// The cart lives in localStorage; this tiny store lets React subscribe to it.
const listeners = new Set<() => void>();
let cache: { raw: string | null; lines: CartLine[] } = { raw: null, lines: [] };
const EMPTY: CartLine[] = [];
function read(): CartLine[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch {}
  if (raw !== cache.raw) {
    try { cache = { raw, lines: raw ? JSON.parse(raw) : [] }; } catch { cache = { raw, lines: [] }; }
  }
  return cache.lines;
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  addEventListener("storage", fn);
  return () => { listeners.delete(fn); removeEventListener("storage", fn); };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  const save = (next: CartLine[]) => {
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
    listeners.forEach((fn) => fn());
  };
  return (
    <Ctx.Provider value={{
      lines,
      set: (l) => save([...lines.filter((x) => x.code !== l.code), ...(l.qty > 0 ? [l] : [])]),
      remove: (code) => save(lines.filter((x) => x.code !== code)),
      clear: () => save([]),
    }}>{children}</Ctx.Provider>
  );
}

export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
};

export function CartButton() {
  const { lines } = useCart();
  const n = lines.reduce((a, l) => a + l.qty, 0);
  return <a className="btn cartbtn" href="/cart">Cart ({n.toLocaleString("en-KE")})</a>;
}

export function AddToCart({ code, name, priceKes, max }: { code: string; name: string; priceKes: number; max: number }) {
  const { lines, set } = useCart();
  const [qty, setQty] = useState(100);
  const [added, setAdded] = useState(false);
  const inCart = lines.find((l) => l.code === code)?.qty;
  return (
    <span className="qty">
      <input type="number" min={50} step={50} max={max} value={qty} aria-label={`Quantity of ${name}`}
        onChange={(e) => setQty(Math.max(0, Math.min(max, parseInt(e.target.value) || 0)))} />
      <button type="button" onClick={() => { set({ code, name, priceKes, qty }); setAdded(true); setTimeout(() => setAdded(false), 1200); }}>
        {added ? "Added" : inCart ? "Update" : "Add"}
      </button>
    </span>
  );
}
