"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SlidersHorizontal, Search, X, Ruler, MessageCircle, Palette } from "lucide-react";
import { BUSINESS } from "@/data/products";
import { TAG_LABELS, allTags, rupee, shopProducts, type Tag } from "@/data/shop";
import ProductCard from "./ProductCard";

type Sort = "featured" | "low" | "high" | "az";
const rates = shopProducts.map((p) => p.rate);
const MIN = Math.min(...rates), MAX = Math.max(...rates);

export default function CollectionsClient() {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("featured");
  const [tags, setTags] = useState<Tag[]>([]);
  const [max, setMax] = useState(MAX);
  const [panel, setPanel] = useState(false);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const out = shopProducts.filter(
      (p) =>
        p.rate <= max &&
        (!tags.length || tags.every((t) => p.tags.includes(t))) &&
        (!term || `${p.name} ${p.tagline}`.toLowerCase().includes(term)),
    );
    if (sort === "low") out.sort((a, b) => a.rate - b.rate);
    else if (sort === "high") out.sort((a, b) => b.rate - a.rate);
    else if (sort === "az") out.sort((a, b) => a.name.localeCompare(b.name));
    else out.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return out;
  }, [q, sort, tags, max]);

  const toggle = (t: Tag) => setTags((c) => (c.includes(t) ? c.filter((x) => x !== t) : [...c, t]));
  const dirty = tags.length > 0 || max < MAX || q !== "";
  const reset = () => { setTags([]); setMax(MAX); setQ(""); };
  const tagCount = (t: Tag) => shopProducts.filter((p) => p.tags.includes(t)).length;

  const filters = (
    <div className="space-y-9">
      <div>
        <h3 className="text-xs uppercase tracking-[0.2em] text-bronze">Features</h3>
        <ul className="mt-4 space-y-3">
          {allTags.map((t) => (
            <li key={t}>
              <label className="flex cursor-pointer items-center gap-3 text-sm">
                <input type="checkbox" checked={tags.includes(t)} onChange={() => toggle(t)} className="h-4 w-4 accent-[#24231F]" />
                <span className="flex-1">{TAG_LABELS[t]}</span>
                <span className="text-xs text-charcoal/40">{tagCount(t)}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="text-xs uppercase tracking-[0.2em] text-bronze">Price per sq ft</h3>
        <input type="range" min={MIN} max={MAX} step={10} value={max} onChange={(e) => setMax(+e.target.value)} aria-label="Maximum price per square foot" className="mt-4 w-full accent-[#24231F]" />
        <p className="mt-1 text-sm text-charcoal/70">Up to {rupee(max)}</p>
      </div>
      {dirty && <button onClick={reset} className="text-sm underline underline-offset-4">Clear all filters</button>}
    </div>
  );

  return (
    <div className="bg-ivory">
      {/* header */}
      <section className="bg-beige px-6 pb-14 pt-36 md:px-12 md:pb-20 md:pt-44">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.2em] text-charcoal/50">
            <Link href="/" className="hover:text-charcoal">Home</Link> <span className="mx-2">/</span> <span className="text-charcoal">Shop</span>
          </nav>
          <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h1 className="h-display text-6xl md:text-8xl">Shop the<br className="hidden md:block" /> collection</h1>
            <p className="max-w-sm text-charcoal/70">
              Every blind is made to measure. Pick a style, enter your window size, choose a finish — and order online.
            </p>
          </div>
        </div>
      </section>

      {/* assurance strip */}
      <section className="border-b border-charcoal/10 px-6 md:px-12">
        <ul className="mx-auto grid max-w-7xl gap-px sm:grid-cols-3">
          {[
            { Icon: Ruler, t: "Made to measure", d: "Cut to your exact window size" },
            { Icon: Palette, t: "Colours & finishes", d: "Choose the look for every room" },
            { Icon: MessageCircle, t: "Expert help", d: "Ask us anything on WhatsApp" },
          ].map(({ Icon, t, d }) => (
            <li key={t} className="flex items-center gap-4 py-5">
              <Icon size={22} strokeWidth={1.4} className="text-bronze" />
              <div><p className="text-sm font-medium">{t}</p><p className="text-xs text-charcoal/60">{d}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-6 py-12 md:px-12 md:py-16">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[15rem_1fr]">
          {/* desktop sidebar */}
          <aside className="hidden lg:block"><div className="sticky top-28">{filters}</div></aside>

          <div>
            {/* toolbar */}
            <div className="flex flex-wrap items-center gap-3 border-b border-charcoal/10 pb-5">
              <label className="relative min-w-[12rem] flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search blinds" aria-label="Search blinds" className="w-full border border-charcoal/20 bg-transparent py-2.5 pl-9 pr-3 text-sm placeholder:text-charcoal/40" />
              </label>
              <button onClick={() => setPanel((v) => !v)} aria-expanded={panel} className="inline-flex items-center gap-2 border border-charcoal/20 px-4 py-2.5 text-sm lg:hidden">
                <SlidersHorizontal size={16} /> Filters{tags.length ? ` (${tags.length})` : ""}
              </button>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort" className="border border-charcoal/20 bg-transparent px-3 py-2.5 text-sm">
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="az">Name: A–Z</option>
              </select>
            </div>

            {panel && <div className="border-b border-charcoal/10 py-6 lg:hidden">{filters}</div>}

            {/* active chips */}
            <div className="flex min-h-[3rem] flex-wrap items-center gap-2 py-4">
              <p className="mr-2 text-sm text-charcoal/60">{list.length} {list.length === 1 ? "style" : "styles"}</p>
              {tags.map((t) => (
                <button key={t} onClick={() => toggle(t)} className="inline-flex items-center gap-1.5 bg-charcoal px-3 py-1 text-xs text-ivory">
                  {TAG_LABELS[t]} <X size={12} />
                </button>
              ))}
            </div>

            {list.length ? (
              <ul className="grid grid-cols-2 gap-x-5 gap-y-10 xl:grid-cols-3">
                {list.map((p, i) => <li key={p.slug} className="animate-reveal" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}><ProductCard p={p} priority={i < 3} /></li>)}
              </ul>
            ) : (
              <div className="py-24 text-center">
                <p className="font-serif text-3xl">No blinds match those filters</p>
                <button onClick={reset} className="mt-6 bg-charcoal px-7 py-3 text-sm text-ivory">Clear filters</button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* help CTA */}
      <section className="bg-charcoal px-6 py-20 text-ivory md:px-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <h2 className="h-display text-4xl md:text-5xl">Not sure which blind is right?</h2>
            <p className="mt-3 max-w-md text-ivory/70">Tell us about the room and we&apos;ll point you to the right style, fabric and size.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`https://wa.me/${BUSINESS.whatsapp}`} className="bg-ivory px-7 py-3 text-sm text-charcoal">Chat on WhatsApp</a>
            <a href={`tel:+${BUSINESS.whatsapp}`} className="border border-ivory/40 px-7 py-3 text-sm">Call {BUSINESS.phone}</a>
          </div>
        </div>
      </section>
    </div>
  );
}
