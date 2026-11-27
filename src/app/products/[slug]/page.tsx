import { notFound } from "next/navigation";
import Link from "next/link";
import { products } from "@/data/products";
export function generateStaticParams() { return products.map((p) => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = products.find((x) => x.slug === slug); return { title: p ? `${p.name} | Heritage Window Solutions` : "Product" };
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = products.find((x) => x.slug === slug); if (!p) notFound();
  const related = products.filter((x) => x.slug !== slug).slice(0, 3);
  return (<article><section className="px-6 pb-24 pt-40 md:px-12" style={{ background: p.tone }}>
    <h1 className="h-display text-6xl md:text-8xl">{p.name}</h1><p className="mt-4 text-bronze">{p.tagline}</p>
    <p className="mt-8 max-w-xl leading-relaxed">{p.description}</p>
    <ul className="mt-8 list-disc space-y-2 pl-5">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
    <Link href="/#enquire" className="mt-10 inline-block bg-charcoal px-7 py-3 text-sm text-ivory">Request a consultation</Link></section>
    <section className="px-6 py-16 md:px-12"><h2 className="font-serif text-3xl">Related</h2>
      <ul className="mt-4 flex flex-wrap gap-6">{related.map((r) => <li key={r.slug}><Link className="underline" href={`/products/${r.slug}`}>{r.name}</Link></li>)}</ul></section></article>);
}
