"use client";
import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { products } from "@/data/products";

const pad = (n: number) => String(n + 1).padStart(2, "0");

export default function ProductShowcase() {
  const [active, setActive] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const intent = (i: number) => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setActive(i), 120);
  };
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  const total = products.length;
  const p = products[active];

  const go = useCallback(
    (dir: number) => setActive((i) => (i + dir + total) % total),
    [total],
  );

  // keep the active thumbnail visible in the mobile rail (scroll the rail only, never the page)
  useEffect(() => {
    const rail = railRef.current;
    const el = rail?.children[active] as HTMLElement | undefined;
    if (!rail || !el) return;
    rail.scrollTo({
      left: el.offsetLeft - rail.clientWidth / 2 + el.clientWidth / 2,
      behavior: "smooth",
    });
  }, [active]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      go(-1);
    }
  };

  return (
    <section
      id="collection"
      className="overflow-x-clip bg-ivory px-5 py-16 sm:px-6 md:px-12 md:py-28"
    >
      <div className="mx-auto max-w-7xl">
        {/* header */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-bronze">
              Our range
            </p>
            <h2 className="h-display mt-3 text-4xl sm:text-5xl md:text-7xl">
              The collection
            </h2>
          </div>
          <div className="flex flex-col items-start gap-5 md:items-end">
            <p className="max-w-sm text-charcoal/70 md:text-right">
              Ten ways to shape the light in a room. Pick a style to preview it.
            </p>
            <Link
              href="/collections"
              className="group inline-flex items-center gap-2 border border-charcoal px-6 py-3 text-sm transition hover:bg-charcoal hover:text-ivory"
            >
              Shop all blinds
              <ArrowRight
                size={16}
                className="transition group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        <div
          className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-14"
          onKeyDown={onKey}
        >
          {/* ---------- preview (first on mobile) ---------- */}
          <div className="min-w-0 lg:order-2 lg:col-span-7">
            <div
              className="relative overflow-hidden"
              style={{ background: p.tone, transition: "background .6s" }}
            >
              <div className="relative aspect-[5/4] w-full sm:aspect-[16/10] lg:aspect-[4/3.4]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={p.slug}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Image
                      src={`/images/products/${p.slug}.webp`}
                      alt={p.name}
                      fill
                      priority={active === 0}
                      sizes="(min-width: 1024px) 58vw, 100vw"
                      className="object-cover"
                      draggable={false}
                    />
                  </motion.div>
                </AnimatePresence>

                {/* gradient + counter */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/55 via-transparent to-transparent" />
                <span className="absolute left-4 top-5 font-serif text-xs tracking-widest text-ivory/90 sm:text-sm md:left-7 md:top-6">
                  {pad(active)} / {pad(total - 1)}
                </span>

                {/* arrows */}
                <div className="absolute right-3 top-3 flex gap-2 md:right-6 md:top-5">
                  {[
                    { d: -1, Icon: ArrowLeft, l: "Previous style" },
                    { d: 1, Icon: ArrowRight, l: "Next style" },
                  ].map(({ d, Icon, l }) => (
                    <button
                      key={l}
                      onClick={() => go(d)}
                      aria-label={l}
                      className="grid h-9 w-9 place-items-center rounded-full bg-ivory/90 md:h-10 md:w-10 text-charcoal backdrop-blur transition hover:bg-ivory active:scale-95"
                    >
                      <Icon size={18} />
                    </button>
                  ))}
                </div>

                {/* title overlay */}
                <div className="absolute inset-x-0 bottom-0 p-4 text-ivory sm:p-6 md:p-8">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={p.slug}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.35 }}
                    >
                      <h3 className="h-display text-2xl sm:text-4xl md:text-5xl">
                        {p.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-ivory/85 sm:mt-2 sm:text-sm md:text-base">
                        {p.tagline}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* details */}
            <div className="mt-5 flex flex-col justify-between gap-5 md:mt-6 md:min-h-[6.5rem] md:flex-row md:items-start md:gap-10">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={p.slug}
                  className="max-w-xl text-sm leading-relaxed text-charcoal/80 sm:text-base"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {p.verified
                    ? p.description
                    : `Discover our ${p.name.toLowerCase()} — ${p.tagline.toLowerCase()}`}
                </motion.p>
              </AnimatePresence>
              <Link
                href={`/products/${p.slug}`}
                className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-3.5 text-sm text-ivory transition hover:bg-bronze md:w-auto"
              >
                Configure &amp; buy
                <ArrowUpRight
                  size={16}
                  className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>

          {/* ---------- selector ---------- */}
          <div className="min-w-0 lg:order-1 lg:col-span-5">
            {/* mobile / tablet: thumbnail rail */}
            <div
              ref={railRef}
              role="tablist"
              aria-label="Blind styles"
              className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:px-6 md:-mx-12 md:px-12 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
            >
              {products.map((x, i) => (
                <button
                  key={x.slug}
                  role="tab"
                  aria-selected={i === active}
                  onClick={() => setActive(i)}
                  className={`group w-[4.5rem] shrink-0 snap-center sm:w-24 md:w-28 text-left transition ${
                    i === active ? "opacity-100" : "opacity-60"
                  }`}
                >
                  <div
                    className={`relative aspect-square overflow-hidden ring-2 transition ${
                      i === active ? "ring-charcoal" : "ring-transparent"
                    }`}
                  >
                    <Image
                      src={`/images/products/${x.slug}.webp`}
                      alt=""
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                  <span className="mt-2 block text-[11px] leading-tight sm:text-xs">
                    {x.name.replace(" Blinds", "")}
                  </span>
                </button>
              ))}
            </div>

            {/* desktop: numbered index list */}
            <ul
              role="tablist"
              aria-orientation="vertical"
              aria-label="Blind styles"
              className="hidden border-t border-charcoal/15 lg:block"
            >
              {products.map((x, i) => {
                const on = i === active;
                return (
                  <li key={x.slug} className="border-b border-charcoal/15">
                    <button
                      role="tab"
                      aria-selected={on}
                      tabIndex={on ? 0 : -1}
                      onClick={() => setActive(i)}
                      onMouseEnter={() => intent(i)}
                      onMouseLeave={() => clearTimeout(hoverTimer.current)}
                      onFocus={() => { clearTimeout(hoverTimer.current); setActive(i); }}
                      className="group relative flex w-full items-center gap-5 py-[0.95rem] text-left"
                    >
                      <span
                        className={`w-8 font-serif text-sm transition-colors ${
                          on ? "text-bronze" : "text-charcoal/40"
                        }`}
                      >
                        {pad(i)}
                      </span>
                      <span
                        className={`h-display flex-1 text-2xl transition-all duration-300 xl:text-3xl ${
                          on
                            ? "translate-x-2 text-charcoal"
                            : "text-charcoal/45 group-hover:text-charcoal/70"
                        }`}
                      >
                        {x.name}
                      </span>
                      <ArrowRight
                        size={18}
                        className={`transition-all duration-300 ${
                          on
                            ? "translate-x-0 text-bronze opacity-100"
                            : "-translate-x-2 opacity-0"
                        }`}
                      />
                      {on && (
                        <motion.span
                          layoutId="collection-underline"
                          className="absolute inset-x-0 -bottom-px h-px bg-charcoal"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 36,
                          }}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
