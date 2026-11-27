"use client";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { rupee } from "@/data/shop";
import { useCart, type CartLine } from "@/lib/cart";

export const lineSummary = (l: CartLine) =>
  [l.colour, l.variant, l.control, `${l.width} × ${l.height} ${l.unit}`, l.mount].filter(Boolean).join(" · ");

export default function CartLineRow({ l, compact = false }: { l: CartLine; compact?: boolean }) {
  const { setQty, remove, closeDrawer } = useCart();
  return (
    <li className="flex gap-4 py-5">
      <Link href={`/products/${l.slug}`} onClick={closeDrawer} className={`relative shrink-0 overflow-hidden bg-beige ${compact ? "h-24 w-20" : "h-32 w-28"}`}>
        <Image src={`/images/products/${l.slug}.webp`} alt={l.name} fill sizes="112px" className="object-cover" />
        <span className="absolute bottom-1 left-1 h-4 w-4 rounded-full border border-white/70" style={{ background: l.hex }} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <h3 className="font-serif text-xl leading-tight">{l.name}</h3>
          <p className="shrink-0 font-medium">{rupee(l.unitPrice * l.qty)}</p>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-charcoal/60">{lineSummary(l)}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="inline-flex items-center border border-charcoal/20">
            <button aria-label="Decrease quantity" onClick={() => setQty(l.id, l.qty - 1)} className="grid h-8 w-8 place-items-center hover:bg-beige"><Minus size={14} /></button>
            <span className="w-8 text-center text-sm" aria-live="polite">{l.qty}</span>
            <button aria-label="Increase quantity" onClick={() => setQty(l.id, l.qty + 1)} className="grid h-8 w-8 place-items-center hover:bg-beige"><Plus size={14} /></button>
          </div>
          <button onClick={() => remove(l.id)} className="inline-flex items-center gap-1.5 text-xs text-charcoal/60 hover:text-charcoal">
            <Trash2 size={14} /> Remove
          </button>
        </div>
      </div>
    </li>
  );
}
