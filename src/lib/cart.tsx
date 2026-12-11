"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Unit } from "@/data/shop";

export type CartLine = {
  id: string; slug: string; name: string; colour: string; hex: string; variant?: string; control: string;
  mount: "Inside recess" | "Outside recess"; width: number; height: number; unit: Unit; qty: number; unitPrice: number;
};
type Ctx = {
  lines: CartLine[]; count: number; subtotal: number; hydrated: boolean; drawer: boolean;
  add: (l: Omit<CartLine, "id">, opts?: { open?: boolean }) => void; remove: (id: string) => void; setQty: (id: string, q: number) => void;
  clear: () => void; openDrawer: () => void; closeDrawer: () => void;
};
const CartCtx = createContext<Ctx | null>(null);
const KEY = "hws-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setLines(JSON.parse(raw)); } catch {}
    setHydrated(true);
  }, []);
  // keep several tabs in step
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return;
      try { setLines(JSON.parse(e.newValue)); } catch {}
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  }, [lines, hydrated]);

  const add: Ctx["add"] = useCallback((l, opts) => {
    const id = [l.slug, l.colour, l.variant, l.control, l.mount, l.width, l.height, l.unit].join("|");
    setLines((cur) => {
      const hit = cur.find((x) => x.id === id);
      return hit ? cur.map((x) => (x.id === id ? { ...x, qty: Math.min(x.qty + l.qty, 20) } : x)) : [...cur, { ...l, id }];
    });
    if (opts?.open !== false) setDrawer(true);
  }, []);
  const value = useMemo<Ctx>(() => ({
    lines, hydrated, drawer,
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + l.qty * l.unitPrice, 0),
    add,
    remove: (id) => setLines((c) => c.filter((x) => x.id !== id)),
    setQty: (id, q) => setLines((c) => c.map((x) => (x.id === id ? { ...x, qty: Math.max(1, Math.min(q, 20)) } : x))),
    clear: () => setLines([]),
    openDrawer: () => setDrawer(true),
    closeDrawer: () => setDrawer(false),
  }), [lines, hydrated, drawer, add]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}
export const useCart = () => {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
};
