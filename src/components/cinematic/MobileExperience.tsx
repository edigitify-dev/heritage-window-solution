import Link from "next/link";
import { STAGE_COPY as C } from "@/data/blindFeatures";
import { finishes } from "@/data/productVariations";
import { products } from "@/data/products";

/**
 * Static, non-pinned telling of the same story. Used when the visitor prefers reduced motion or WebGL
 * is unavailable. The visuals are CSS stand-ins until real macro photography is supplied
 * (see ASSET_REQUIREMENTS.md: detail imagery for Stages 04-07).
 */
const slats = "repeating-linear-gradient(180deg,#b7a283 0 14px,#8f7b5f 14px 18px,#d3c3a4 18px 28px)";
const art: Record<string, string> = {
  material: slats,
  profile: "linear-gradient(160deg,#cdbd9f,#8c795e 55%,#d9cbb0)",
  mechanism: "repeating-linear-gradient(90deg,#8d7458 0 6px,#5c4a39 6px 9px,#8d7458 9px 40px)",
  finishes: "radial-gradient(circle at 30% 20%,#d8cab2,#8c7a66 70%)",
};
const items = [
  { id: "material", ...C.material },
  { id: "profile", ...C.profile },
  { id: "mechanism", ...C.mechanism },
  { id: "finishes", ...C.finishes },
] as const;

export default function MobileExperience() {
  return (
    <div className="bg-charcoal text-ivory">
      {items.map((s) => (
        <section key={s.id} className="grid gap-8 px-6 py-20 md:grid-cols-2 md:items-center md:px-16">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-ivory/70">{s.eyebrow}</p>
            <h2 className="h-display mt-4 text-5xl font-light italic md:text-6xl">{s.title}</h2>
            <p className="mt-5 max-w-sm text-ivory/85">{s.body}</p>
            {s.id === "finishes" && (
              <div className="mt-6 flex gap-3" aria-label="Finishes">
                {finishes.map((f) => (
                  <span key={f.id} title={f.label} className="h-9 w-9 rounded-full border border-ivory/30" style={{ background: f.hex }} />
                ))}
              </div>
            )}
          </div>
          <div className="aspect-[4/3] w-full" style={{ background: art[s.id] }} aria-hidden="true" />
        </section>
      ))}
      <section className="px-6 py-20 md:px-16">
        <p className="text-[11px] uppercase tracking-[0.3em] text-ivory/70">{C.collection.eyebrow}</p>
        <h2 className="h-display mt-4 text-5xl font-light italic md:text-6xl">{C.collection.title}</h2>
        <p className="mt-5 max-w-sm text-ivory/85">{C.collection.body}</p>
        <ul className="mt-8 grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
          {products.map((p) => (
            <li key={p.slug}>
              <Link href={`/products/${p.slug}`} className="block border border-ivory/25 px-4 py-5 transition-colors hover:bg-ivory/10">
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
