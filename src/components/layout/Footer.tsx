import Link from "next/link";
import { BUSINESS, products } from "@/data/products";
export default function Footer() {
  return (<footer className="bg-charcoal px-6 py-16 text-beige md:px-12"><div className="grid gap-12 md:grid-cols-3">
    <div><p className="font-serif text-3xl text-ivory">{BUSINESS.name}</p>
      <p className="mt-4 max-w-sm text-sm leading-relaxed">Custom-made window blinds for residential and commercial spaces.</p></div>
    <ul className="grid grid-cols-2 gap-2 text-sm"><li><Link href="/collections" className="text-ivory underline">Shop all blinds</Link></li><li><Link href="/cart">Cart</Link></li>{products.map(p => <li key={p.slug}><Link href={`/products/${p.slug}`}>{p.name}</Link></li>)}</ul>
    <div className="space-y-2 text-sm"><a className="block" href={`tel:+${BUSINESS.whatsapp}`}>{BUSINESS.phone}</a>
      <a className="block" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
      <a className="block" href={BUSINESS.instagram}>Instagram</a><a className="block" href={BUSINESS.facebook}>Facebook</a>
      <a className="block" href="https://www.heritagewindowsolutions.in/privacy-policy">Privacy Policy</a>
      <a className="block" href="https://www.heritagewindowsolutions.in/terms-conditions">Terms &amp; Conditions</a></div></div>
    <p className="mt-12 text-xs">© 2026 {BUSINESS.name}</p></footer>);
}
