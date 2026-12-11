import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { TAG_LABELS, rupee, type ShopProduct } from "@/data/shop";

export default function ProductCard({ p, priority = false }: { p: ShopProduct; priority?: boolean }) {
  return (
    <Link href={`/products/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden" style={{ background: p.tone }}>
        <Image
          src={`/images/products/${p.slug}.webp`}
          alt={p.name}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 bg-ivory/90 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-charcoal backdrop-blur">
          {TAG_LABELS[p.tags[0]]}
        </span>
        <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-charcoal px-4 py-3 text-sm text-ivory transition-transform duration-500 group-hover:translate-y-0 group-focus-visible:translate-y-0">
          Configure &amp; buy <ArrowUpRight size={16} />
        </span>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h3 className="font-serif text-xl leading-tight sm:text-2xl">{p.name}</h3>
          <p className="mt-1 truncate text-sm text-charcoal/60">{p.tagline}</p>
        </div>
        <p className="shrink-0 text-sm sm:text-right">
          <span className="block text-[11px] uppercase tracking-wider text-charcoal/50">From</span>
          <span className="font-medium">{rupee(p.rate)}</span>
          <span className="text-charcoal/50"> /sq ft</span>
        </p>
      </div>
      <ul className="mt-3 flex gap-1.5" aria-label="Available colours">
        {p.swatches.slice(0, 6).map((s) => (
          <li key={s.id} title={s.label} className="h-4 w-4 rounded-full border border-charcoal/15" style={{ background: s.hex }} />
        ))}
        {p.swatches.length > 6 && <li className="ml-1 text-xs text-charcoal/50">+{p.swatches.length - 6}</li>}
      </ul>
    </Link>
  );
}
