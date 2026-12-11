"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { BUSINESS } from "@/data/products";
import { rupee } from "@/data/shop";
import { useCart } from "@/lib/cart";
import { lineSummary } from "@/components/shop/CartLineRow";

type Errors = Record<string, string>;
const input = "w-full border border-charcoal/25 bg-transparent px-4 py-3 text-sm placeholder:text-charcoal/40";

export default function CheckoutPage() {
  const { lines, subtotal, hydrated, clear } = useCart();
  const [errors, setErrors] = useState<Errors>({});
  const [placed, setPlaced] = useState<{ ref: string; wa: string } | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const err: Errors = {};
    if (!v("name")) err.name = "Enter your full name.";
    if (!/^(\+91[\s-]?)?[6-9]\d{9}$/.test(v("phone").replace(/\s|-/g, ""))) err.phone = "Enter a valid 10-digit mobile number.";
    if (v("email") && !/^\S+@\S+\.\S+$/.test(v("email"))) err.email = "Enter a valid email, or leave it blank.";
    if (!v("address")) err.address = "Enter your delivery address.";
    if (!v("city")) err.city = "Enter your city.";
    if (!/^\d{6}$/.test(v("pin"))) err.pin = "Enter a 6-digit PIN code.";
    setErrors(err);
    const keys = Object.keys(err);
    if (keys.length) {
      (e.currentTarget.elements.namedItem(keys[0]) as HTMLElement | null)?.focus();
      return;
    }

    const ref = "HWS-" + Date.now().toString(36).toUpperCase();
    const text = [
      `New order request ${ref}`,
      "",
      ...lines.map((l, i) => `${i + 1}. ${l.name} × ${l.qty} — ${rupee(l.unitPrice * l.qty)}\n   ${lineSummary(l)}`),
      "",
      `Subtotal: ${rupee(subtotal)}`,
      "",
      `Name: ${v("name")}`, `Phone: ${v("phone")}`, ...(v("email") ? [`Email: ${v("email")}`] : []),
      `Address: ${v("address")}, ${v("city")} - ${v("pin")}`, ...(v("notes") ? [`Notes: ${v("notes")}`] : []),
    ].join("\n");
    // TODO: connect an online payment gateway (e.g. Razorpay) and an order API here. Until then the order is
    // handed to the team over WhatsApp, and no payment is taken or claimed.
    const wa = `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(text)}`;
    setPlaced({ ref, wa });
    clear();
    window.open(wa, "_blank", "noopener");
  }

  const Err = ({ k }: { k: string }) => errors[k] ? <p role="alert" className="mt-1 text-xs text-[#b3261e]">{errors[k]}</p> : null;
  const bad = (k: string) => (errors[k] ? "!border-[#b3261e]" : "");

  if (placed) {
    return (
      <div className="bg-ivory px-6 pb-24 pt-40 md:px-12 md:pt-48">
        <div className="mx-auto max-w-xl text-center">
          <CheckCircle2 size={48} strokeWidth={1.3} className="mx-auto text-bronze" />
          <h1 className="h-display mt-6 text-5xl">Order request prepared</h1>
          <p className="mt-4 text-charcoal/70">Reference <strong>{placed.ref}</strong>. Send the pre-filled WhatsApp message to submit it — our team will confirm your measurements, delivery and payment with you there.</p>
          <p className="mt-2 text-sm text-charcoal/60">No payment has been taken.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={placed.wa} target="_blank" rel="noopener noreferrer" className="bg-charcoal px-8 py-3 text-sm text-ivory">Open WhatsApp</a>
            <Link href="/collections" className="border border-charcoal px-8 py-3 text-sm">Continue shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory px-6 pb-24 pt-36 md:px-12 md:pt-44">
      <div className="mx-auto max-w-6xl">
        <h1 className="h-display text-5xl md:text-7xl">Checkout</h1>
        {!hydrated ? null : lines.length === 0 ? (
          <div className="mt-12">
            <p className="text-charcoal/70">Your cart is empty.</p>
            <Link href="/collections" className="mt-6 inline-block bg-charcoal px-8 py-3 text-sm text-ivory">Shop the collection</Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_24rem]">
            <form onSubmit={onSubmit} noValidate className="space-y-10">
              <fieldset className="grid gap-5 sm:grid-cols-2">
                <legend className="mb-5 text-xs uppercase tracking-[0.2em] text-bronze">Contact</legend>
                <div><input name="name" placeholder="Full name" aria-label="Full name" autoComplete="name" className={`${input} ${bad("name")}`} /><Err k="name" /></div>
                <div><input name="phone" placeholder="Mobile number" aria-label="Mobile number" inputMode="tel" autoComplete="tel" className={`${input} ${bad("phone")}`} /><Err k="phone" /></div>
                <div className="sm:col-span-2"><input name="email" placeholder="Email (optional)" aria-label="Email" autoComplete="email" className={`${input} ${bad("email")}`} /><Err k="email" /></div>
              </fieldset>
              <fieldset className="grid gap-5 sm:grid-cols-2">
                <legend className="mb-5 text-xs uppercase tracking-[0.2em] text-bronze">Delivery address</legend>
                <div className="sm:col-span-2"><textarea name="address" rows={3} placeholder="House / flat, street, area" aria-label="Address" autoComplete="street-address" className={`${input} ${bad("address")}`} /><Err k="address" /></div>
                <div><input name="city" placeholder="City" aria-label="City" autoComplete="address-level2" className={`${input} ${bad("city")}`} /><Err k="city" /></div>
                <div><input name="pin" placeholder="PIN code" aria-label="PIN code" inputMode="numeric" maxLength={6} autoComplete="postal-code" className={`${input} ${bad("pin")}`} /><Err k="pin" /></div>
                <div className="sm:col-span-2"><input name="notes" placeholder="Notes for our team (optional)" aria-label="Notes" className={input} /></div>
              </fieldset>
              <div className="border border-charcoal/15 bg-beige/50 p-5 text-sm leading-relaxed text-charcoal/80">
                <p className="font-medium text-charcoal">How payment works</p>
                <p className="mt-1">Submitting sends your order to our team on WhatsApp. They confirm measurements, delivery and share payment details — you pay nothing on this page.</p>
              </div>
              <button className="w-full bg-charcoal px-8 py-4 text-sm text-ivory transition hover:bg-bronze sm:w-auto">Place order request</button>
            </form>

            <aside className="h-fit border border-charcoal/15 p-6 lg:sticky lg:top-28">
              <h2 className="font-serif text-2xl">Your order</h2>
              <ul className="mt-4 divide-y divide-charcoal/10">
                {lines.map((l) => (
                  <li key={l.id} className="flex justify-between gap-4 py-4 text-sm">
                    <div><p className="font-medium">{l.name} <span className="text-charcoal/50">× {l.qty}</span></p><p className="mt-1 text-xs text-charcoal/60">{lineSummary(l)}</p></div>
                    <p className="shrink-0">{rupee(l.unitPrice * l.qty)}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-baseline justify-between border-t border-charcoal/15 pt-4"><span>Subtotal</span><span className="font-serif text-3xl">{rupee(subtotal)}</span></div>
              <Link href="/cart" className="mt-4 inline-block text-sm underline underline-offset-4">Edit cart</Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
