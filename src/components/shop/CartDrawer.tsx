"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { X, ShoppingBag } from "lucide-react";
import { rupee } from "@/data/shop";
import { useCart } from "@/lib/cart";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";
import CartLineRow from "./CartLineRow";

export default function CartDrawer() {
  const { drawer, closeDrawer, lines, subtotal, count } = useCart();
  const pathname = usePathname();
  const closeBtn = useRef<HTMLButtonElement>(null);

  // never leave the drawer open on top of a new page
  useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  useEffect(() => {
    if (!drawer) return;
    lockScroll();
    const focus = setTimeout(() => closeBtn.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(focus);
      unlockScroll();
      window.removeEventListener("keydown", onKey);
    };
  }, [drawer, closeDrawer]);

  return (
    <div
      className={`fixed inset-0 z-[60] ${drawer ? "" : "pointer-events-none"}`}
      aria-hidden={!drawer}
      inert={!drawer}
    >
      <div
        onClick={closeDrawer}
        className={`absolute inset-0 bg-charcoal/50 backdrop-blur-sm transition-opacity duration-500 ${drawer ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${drawer ? "translate-x-0" : "translate-x-full"}`}
      >
        <header className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5">
          <h2 className="font-serif text-3xl">
            Your cart <span className="text-base text-charcoal/50">({count})</span>
          </h2>
          <button
            ref={closeBtn}
            onClick={closeDrawer}
            aria-label="Close cart"
            className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-beige"
          >
            <X size={20} />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <ShoppingBag size={40} strokeWidth={1.2} className="text-bronze" />
            <p className="font-serif text-2xl">Your cart is empty</p>
            <p className="text-sm text-charcoal/60">Choose a style, enter your window size and add it here.</p>
            <Link href="/collections" onClick={closeDrawer} className="bg-charcoal px-7 py-3 text-sm text-ivory transition-colors hover:bg-bronze">
              Browse the collection
            </Link>
          </div>
        ) : (
          <>
            <ul data-lenis-prevent className="flex-1 divide-y divide-charcoal/10 overflow-y-auto overscroll-contain px-6">
              {lines.map((l) => (
                <CartLineRow key={l.id} l={l} compact />
              ))}
            </ul>
            <footer className="border-t border-charcoal/10 px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-charcoal/70">Subtotal</span>
                <span className="font-serif text-3xl">{rupee(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-charcoal/50">Delivery and installation confirmed at checkout.</p>
              <Link href="/checkout" onClick={closeDrawer} className="mt-5 block bg-charcoal py-4 text-center text-sm text-ivory transition-colors hover:bg-bronze">
                Checkout
              </Link>
              <Link href="/cart" onClick={closeDrawer} className="mt-3 block text-center text-sm underline underline-offset-4">
                View full cart
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
