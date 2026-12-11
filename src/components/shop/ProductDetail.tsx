"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Check, Minus, Plus, MessageCircle, Ruler, ClipboardCheck, Truck } from "lucide-react";
import { BUSINESS } from "@/data/products";
import { MIN_BILLABLE_SQFT, SIZE_LIMITS, TAG_LABELS, priceFor, rupee, validSize, type ShopProduct, type Unit } from "@/data/shop";
import { useCart } from "@/lib/cart";
import ProductCard from "./ProductCard";

const label = "text-xs uppercase tracking-[0.2em] text-bronze";

export default function ProductDetail({ product: p, related }: { product: ShopProduct; related: ShopProduct[] }) {
  const router = useRouter();
  const { add } = useCart();
  const [unit, setUnit] = useState<Unit>("in");
  const [w, setW] = useState("36");
  const [h, setH] = useState("48");
  const [swatchId, setSwatchId] = useState(p.swatches[0].id);
  const [variantId, setVariantId] = useState(p.variants?.[0]?.id);
  const [controlId, setControlId] = useState(p.controls[0].id);
  const [mount, setMount] = useState<"Inside recess" | "Outside recess">("Inside recess");
  const [qty, setQty] = useState(1);
  const [touched, setTouched] = useState(false);

  const swatch = p.swatches.find((s) => s.id === swatchId)!;
  const variant = p.variants?.find((v) => v.id === variantId);
  const control = p.controls.find((c) => c.id === controlId)!;
  const wn = parseFloat(w), hn = parseFloat(h);
  const wOk = validSize(wn, unit), hOk = validSize(hn, unit);
  const ok = wOk && hOk;
  const price = useMemo(
    () => (ok ? priceFor(p.slug, { w: wn, h: hn, unit, variantId, controlId }) : null),
    [ok, p.slug, wn, hn, unit, variantId, controlId],
  );
  const features = p.features.filter((f) => f !== "TODO");
  const lim = SIZE_LIMITS[unit];

  const switchUnit = (u: Unit) => {
    if (u === unit) return;
    const f = u === "cm" ? 2.54 : 1 / 2.54;
    const conv = (v: string) => (parseFloat(v) ? String(Math.round(parseFloat(v) * f * 10) / 10) : v);
    setW(conv(w)); setH(conv(h)); setUnit(u);
  };

  const line = () => ({
    slug: p.slug, name: p.name, colour: swatch.label, hex: swatch.hex, variant: variant?.label, control: control.label,
    mount, width: wn, height: hn, unit, qty, unitPrice: price!.total,
  });
  const submit = (buy: boolean) => {
    setTouched(true);
    if (!price) return;
    if (buy) {
      add(line(), { open: false });
      router.push("/checkout");
    } else add(line());
  };

  const field = (bad: boolean) =>
    `w-full border bg-transparent px-4 py-3 text-lg ${touched && bad ? "border-[#b3261e]" : "border-charcoal/25"}`;
  const chip = (on: boolean) =>
    `border px-4 py-2.5 text-left text-sm transition ${on ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/25 hover:border-charcoal"}`;

  return (
    <article className="bg-ivory">
      <div className="mx-auto max-w-7xl px-6 pb-20 pt-32 md:px-12 md:pt-40">
        <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.2em] text-charcoal/50">
          <Link href="/" className="hover:text-charcoal">Home</Link> <span className="mx-2">/</span>
          <Link href="/collections" className="hover:text-charcoal">Shop</Link> <span className="mx-2">/</span>
          <span className="text-charcoal">{p.name}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* gallery */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative aspect-[4/5] overflow-hidden" style={{ background: p.tone }}>
              <Image src={`/images/products/${p.slug}.webp`} alt={p.name} fill priority sizes="(min-width: 1024px) 48vw, 100vw" className="object-cover" />
            </div>
            <div className="mt-4 flex items-center gap-4 border border-charcoal/10 p-4">
              <span className="h-14 w-14 shrink-0 rounded-full border border-charcoal/15 shadow-inner" style={{ background: swatch.hex }} />
              <div className="text-sm">
                <p className="font-medium">{swatch.label}</p>
                <p className="text-charcoal/60">Selected colour for {p.name.toLowerCase()}</p>
              </div>
            </div>
          </div>

          {/* buy box */}
          <div>
            <p className="flex flex-wrap gap-2">
              {p.tags.map((t) => <span key={t} className="bg-beige px-3 py-1 text-[11px] uppercase tracking-[0.14em]">{TAG_LABELS[t]}</span>)}
            </p>
            <h1 className="h-display mt-4 text-5xl md:text-6xl">{p.name}</h1>
            <p className="mt-3 text-bronze">{p.tagline}</p>

            <p className="mt-6 flex items-baseline gap-3">
              <span className="font-serif text-5xl">{price ? rupee(price.total) : rupee(p.rate * MIN_BILLABLE_SQFT)}</span>
              <span className="text-sm text-charcoal/60">{price ? "for this size, per blind" : "starting price, per blind"}</span>
            </p>

            <p className="mt-6 max-w-xl leading-relaxed text-charcoal/80">
              {p.verified ? p.description : `Made to measure ${p.name.toLowerCase()} — ${p.tagline.toLowerCase()} Configure your size and finish below.`}
            </p>
            {features.length > 0 && (
              <ul className="mt-5 space-y-2">
                {features.map((f) => (
                  <li key={f} className="flex gap-3 text-sm"><Check size={16} className="mt-0.5 shrink-0 text-bronze" />{f}</li>
                ))}
              </ul>
            )}

            <div className="mt-10 space-y-9 border-t border-charcoal/10 pt-10">
              {/* size */}
              <fieldset>
                <div className="flex items-center justify-between">
                  <legend className={label}>1 · Window size</legend>
                  <div className="inline-flex border border-charcoal/25 text-xs" role="group" aria-label="Unit">
                    {(["in", "cm"] as Unit[]).map((u) => (
                      <button key={u} type="button" aria-pressed={unit === u} onClick={() => switchUnit(u)} className={`px-3 py-1.5 uppercase ${unit === u ? "bg-charcoal text-ivory" : ""}`}>{u === "in" ? "inches" : "cm"}</button>
                    ))}
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <label className="block text-sm">Width
                    <input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} className={`${field(!wOk)} mt-1`} aria-invalid={touched && !wOk} />
                  </label>
                  <label className="block text-sm">Height
                    <input inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} className={`${field(!hOk)} mt-1`} aria-invalid={touched && !hOk} />
                  </label>
                </div>
                {!ok && <p role="alert" className="mt-2 text-sm text-[#b3261e]">Enter a width and height between {lim.min} and {lim.max} {unit}.</p>}
                <p className="mt-3 flex gap-2 text-xs leading-relaxed text-charcoal/60">
                  <Ruler size={14} className="mt-0.5 shrink-0" />
                  Measure the window at the top, middle and bottom and use the smallest width. Billed on a minimum of {MIN_BILLABLE_SQFT} sq ft.
                </p>
              </fieldset>

              {/* colour */}
              <fieldset>
                <legend className={label}>2 · Colour — <span className="normal-case tracking-normal text-charcoal">{swatch.label}</span></legend>
                <div className="mt-4 flex flex-wrap gap-3">
                  {p.swatches.map((s) => (
                    <button key={s.id} type="button" onClick={() => setSwatchId(s.id)} aria-label={s.label} aria-pressed={s.id === swatchId} title={s.label}
                      className={`h-11 w-11 rounded-full border-2 p-0.5 transition ${s.id === swatchId ? "border-charcoal" : "border-transparent hover:border-charcoal/40"}`}>
                      <span className="block h-full w-full rounded-full border border-charcoal/10" style={{ background: s.hex }} />
                    </button>
                  ))}
                </div>
              </fieldset>

              {p.variants && (
                <fieldset>
                  <legend className={label}>3 · {p.variantLabel}</legend>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {p.variants.map((v) => (
                      <button key={v.id} type="button" aria-pressed={v.id === variantId} onClick={() => setVariantId(v.id)} className={chip(v.id === variantId)}>
                        <span className="block font-medium">{v.label}</span>
                        {v.note && <span className="mt-0.5 block text-xs opacity-70">{v.note}</span>}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              <fieldset>
                <legend className={label}>{p.variants ? "4" : "3"} · Operation</legend>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {p.controls.map((c) => (
                    <button key={c.id} type="button" aria-pressed={c.id === controlId} onClick={() => setControlId(c.id)} className={chip(c.id === controlId)}>
                      <span className="flex justify-between gap-2 font-medium"><span>{c.label}</span><span className="opacity-80">{c.add ? `+${rupee(c.add)}` : "Included"}</span></span>
                      {c.note && <span className="mt-0.5 block text-xs opacity-70">{c.note}</span>}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className={label}>{p.variants ? "5" : "4"} · Fitting</legend>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {(["Inside recess", "Outside recess"] as const).map((m) => (
                    <button key={m} type="button" aria-pressed={m === mount} onClick={() => setMount(m)} className={chip(m === mount)}>
                      <span className="block font-medium">{m}</span>
                      <span className="mt-0.5 block text-xs opacity-70">{m === "Inside recess" ? "Fits within the window frame" : "Mounted on the wall or frame, covers the opening"}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* summary + CTA */}
            <div className="mt-10 border border-charcoal/15 bg-beige/50 p-6">
              {price ? (
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between"><dt className="text-charcoal/70">Area ({price.area.toFixed(1)} sq ft{price.area < MIN_BILLABLE_SQFT ? `, billed as ${MIN_BILLABLE_SQFT}` : ""})</dt><dd>{rupee(price.base)}</dd></div>
                  {price.add > 0 && <div className="flex justify-between"><dt className="text-charcoal/70">{control.label}</dt><dd>{rupee(price.add)}</dd></div>}
                  <div className="flex justify-between"><dt className="text-charcoal/70">Quantity</dt><dd>× {qty}</dd></div>
                  <div className="flex items-baseline justify-between border-t border-charcoal/15 pt-3"><dt>Total</dt><dd className="font-serif text-3xl">{rupee(price.total * qty)}</dd></div>
                </dl>
              ) : <p className="text-sm text-charcoal/70">Enter a valid window size to see your price.</p>}

              <div className="mt-5 flex flex-wrap gap-3">
                <div className="inline-flex items-center border border-charcoal/25 bg-ivory">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-12 w-11 place-items-center"><Minus size={16} /></button>
                  <span className="w-8 text-center" aria-live="polite">{qty}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(20, q + 1))} className="grid h-12 w-11 place-items-center"><Plus size={16} /></button>
                </div>
                <button type="button" onClick={() => submit(false)} className="h-12 flex-1 border border-charcoal px-6 text-sm transition hover:bg-charcoal hover:text-ivory">Add to cart</button>
                <button type="button" onClick={() => submit(true)} className="h-12 w-full bg-charcoal px-6 text-sm text-ivory transition hover:bg-bronze sm:w-auto sm:flex-1">Buy now</button>
              </div>
              <a href={`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(`Hi, I have a question about ${p.name}.`)}`} className="mt-4 inline-flex items-center gap-2 text-sm underline underline-offset-4">
                <MessageCircle size={16} /> Need help measuring? Ask us on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* how it works */}
        <section className="mt-24 border-t border-charcoal/10 pt-16">
          <h2 className="h-display text-4xl md:text-5xl">How ordering works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              { Icon: Ruler, t: "Configure", d: "Enter your window size and choose the colour, operation and fitting." },
              { Icon: ClipboardCheck, t: "Confirm", d: "Place your order and our team confirms the details with you." },
              { Icon: Truck, t: "Delivered & fitted", d: "Your blinds are made to measure and scheduled for delivery." },
            ].map(({ Icon, t, d }, i) => (
              <li key={t} className="border-t border-charcoal/20 pt-5">
                <span className="font-serif text-sm text-bronze">0{i + 1}</span>
                <Icon size={24} strokeWidth={1.3} className="mt-3 text-bronze" />
                <h3 className="mt-3 font-serif text-2xl">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* related */}
        <section className="mt-24">
          <div className="flex items-end justify-between">
            <h2 className="h-display text-4xl md:text-5xl">You may also like</h2>
            <Link href="/collections" className="border-b border-charcoal pb-1 text-sm">View all</Link>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {related.map((r) => <li key={r.slug}><ProductCard p={r} /></li>)}
          </ul>
        </section>
      </div>
    </article>
  );
}
