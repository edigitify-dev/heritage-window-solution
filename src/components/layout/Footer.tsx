import Link from "next/link";
import { BUSINESS, products } from "@/data/products";

const link = "inline-block text-beige/70 transition-colors duration-300 hover:text-ivory";
const head = "text-[11px] uppercase tracking-[0.25em] text-sand";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function Footer() {
  return (
    <footer id="contact" className="bg-charcoal px-6 pb-10 pt-20 text-beige md:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-8 border-b border-ivory/10 pb-14 md:flex-row md:items-end">
          <h2 className="h-display max-w-xl text-4xl text-ivory md:text-6xl">
            Let&apos;s find the right blind for your window.
          </h2>
          <div className="flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${BUSINESS.whatsapp}`}
              {...ext}
              className="bg-ivory px-7 py-3 text-sm text-charcoal transition-colors hover:bg-sand"
            >
              Chat on WhatsApp
            </a>
            <a
              href={`tel:+${BUSINESS.whatsapp}`}
              className="border border-ivory/30 px-7 py-3 text-sm text-ivory transition-colors hover:bg-ivory/10"
            >
              Call {BUSINESS.phone}
            </a>
          </div>
        </div>

        <div className="grid gap-12 py-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="font-serif text-3xl text-ivory">{BUSINESS.name}</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-beige/70">
              Custom-made window blinds for residential and commercial spaces.
            </p>
          </div>

          <nav aria-label="Shop" className="md:col-span-4">
            <h3 className={head}>Shop</h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              <li className="col-span-2">
                <Link href="/collections" className="inline-block text-ivory underline underline-offset-4 transition-colors hover:text-sand">
                  All blinds
                </Link>
              </li>
              {products.map((p) => (
                <li key={p.slug}>
                  <Link href={`/products/${p.slug}`} className={link}>
                    {p.name.replace(" Blinds", "")}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <h3 className={head}>Contact</h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li><a className={link} href={`tel:+${BUSINESS.whatsapp}`}>{BUSINESS.phone}</a></li>
              <li><a className={`${link} break-all`} href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></li>
              <li><a className={link} href={BUSINESS.instagram} {...ext}>Instagram</a></li>
              <li><a className={link} href={BUSINESS.facebook} {...ext}>Facebook</a></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className={head}>Help</h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li><Link className={link} href="/cart">Cart</Link></li>
              <li><a className={link} href="https://www.heritagewindowsolutions.in/privacy-policy" {...ext}>Privacy Policy</a></li>
              <li><a className={link} href="https://www.heritagewindowsolutions.in/terms-conditions" {...ext}>Terms &amp; Conditions</a></li>
            </ul>
          </div>
        </div>

        <p className="border-t border-ivory/10 pt-6 text-xs text-beige/50">© 2026 {BUSINESS.name}</p>
      </div>
    </footer>
  );
}
