"use client";
import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { Eye, Sun, Gem } from "lucide-react";
import { products } from "@/data/products";

const ease = [0.22, 1, 0.36, 1] as const;
const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.9, ease, delay },
});

const pillars = [
  {
    Icon: Eye,
    title: "Privacy",
    text: "Full cover when you want it, never at the cost of your view.",
  },
  {
    Icon: Sun,
    title: "Natural light",
    text: "Shape and filter daylight to suit every hour of the day.",
  },
  {
    Icon: Gem,
    title: "Timeless aesthetics",
    text: "Refined finishes that stay beautiful long after trends move on.",
  },
];

const stats = [
  { value: "10+", label: "Years of expertise" },
  { value: String(products.length), label: "Blind styles" },
  { value: "100%", label: "India-owned" },
];

export default function Introduction() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  // gentle parallax: image drifts inside an oversized layer so edges never show
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <section
      id="about"
      ref={ref}
      className="relative overflow-hidden bg-ivory px-6 py-24 md:px-12 md:py-36"
    >
      {/* soft decorative wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full bg-beige/70 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-12 lg:gap-20">
        {/* ---------- copy ---------- */}
        <div className="lg:col-span-6">
          <motion.div {...reveal()} className="flex items-center gap-4">
            <span className="h-px w-10 bg-bronze" />
            <p className="text-xs uppercase tracking-[0.25em] text-bronze">
              About us
            </p>
          </motion.div>

          <motion.h2
            {...reveal(0.08)}
            className="h-display mt-6 text-5xl sm:text-6xl xl:text-7xl"
          >
            Every window deserves a{" "}
            <em className="font-light italic text-bronze">better</em>{" "}
            perspective.
          </motion.h2>

          <motion.p
            {...reveal(0.16)}
            className="mt-8 max-w-xl text-lg leading-relaxed text-charcoal/75"
          >
            From elegant residential interiors to sophisticated workspaces, we
            create window solutions that balance privacy, natural light and
            timeless aesthetics.
          </motion.p>

          {/* pillars */}
          <ul className="mt-12 grid gap-px overflow-hidden border border-charcoal/10 bg-charcoal/10 sm:grid-cols-3">
            {pillars.map(({ Icon, title, text }, i) => (
              <motion.li
                key={title}
                {...reveal(0.2 + i * 0.08)}
                className="bg-ivory p-5 transition-colors hover:bg-beige/60"
              >
                <Icon size={22} strokeWidth={1.4} className="text-bronze" />
                <h3 className="mt-4 font-serif text-xl">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/65">
                  {text}
                </p>
              </motion.li>
            ))}
          </ul>

          {/* stats */}
          <motion.dl
            {...reveal(0.3)}
            className="mt-12 flex flex-wrap gap-x-12 gap-y-6"
          >
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-serif text-5xl leading-none text-charcoal">
                  {s.value}
                </dd>
                <p
                  aria-hidden
                  className="mt-2 text-xs uppercase tracking-[0.18em] text-charcoal/55"
                >
                  {s.label}
                </p>
              </div>
            ))}
          </motion.dl>

          <motion.a
            {...reveal(0.36)}
            href="#collection"
            className="mt-12 inline-flex items-center gap-3 border-b border-charcoal pb-1 text-sm transition hover:border-bronze hover:text-bronze"
          >
            Explore the collection
            <span aria-hidden>→</span>
          </motion.a>
        </div>

        {/* ---------- image ---------- */}
        <div className="relative lg:col-span-6">
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            whileInView={{ clipPath: "inset(0 0 0% 0)" }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.3, ease }}
            className="relative aspect-[4/5] overflow-hidden bg-beige"
          >
            <motion.div style={{ y }} className="absolute inset-[-8%]">
              <Image
                src="/images/hero/intro-window.webp"
                alt="Heritage window blinds in a bright, modern interior"
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </motion.div>
          </motion.div>

          {/* offset frame accent */}
          <div
            aria-hidden
            className="absolute -bottom-5 -left-5 -z-10 hidden h-2/3 w-2/3 border border-bronze/40 md:block"
          />

          {/* floating badge */}
          <motion.div
            {...reveal(0.5)}
            className="absolute -bottom-8 right-4 max-w-[15rem] bg-charcoal p-6 text-ivory shadow-2xl md:-left-10 md:right-auto"
          >
            <p className="font-serif text-4xl leading-none text-sand">10+</p>
            <p className="mt-3 text-sm leading-relaxed text-ivory/80">
              years crafting made-to-measure blinds for Indian homes and
              workspaces.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
