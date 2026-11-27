"use client";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { products } from "@/data/products";
import Image from "next/image";
export default function ProductShowcase() {
  const root = useRef<HTMLElement>(null),
    track = useRef<HTMLDivElement>(null);
  // useLayoutEffect: cleanup must run BEFORE React removes the DOM, otherwise the pin wrapper GSAP inserted breaks removeChild
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const dist = () => track.current!.scrollWidth - window.innerWidth;
        const tween = gsap.to(track.current, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            scrub: 0.6,
            end: () => "+=" + dist(),
            invalidateOnRefresh: true,
            refreshPriority: -1,
          },
        });
        gsap.utils.toArray<HTMLElement>(".prod-art").forEach((el) =>
          gsap.fromTo(
            el,
            { xPercent: -12 },
            {
              xPercent: 12,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          ),
        );
      },
    );
    return () => mm.revert();
  }, []);
  return (
    // stable wrapper: GSAP's pin-spacer is inserted inside this div, never into React's own parent
    <div>
      <section id="collection" ref={root} className="overflow-hidden bg-ivory">
        <div
          ref={track}
          className="flex flex-col md:h-screen md:w-max md:flex-row"
        >
          <div className="flex shrink-0 flex-col justify-center px-6 py-24 md:w-[60vw] md:px-12">
            <h2 className="h-display text-5xl md:text-7xl">The collection</h2>
            <p className="mt-6 max-w-sm">
              Ten ways to shape the light in a room. Keep scrolling.
            </p>
          </div>
          {products.map((p, i) => (
            <article
              key={p.slug}
              className="flex shrink-0 flex-col justify-center gap-8 px-6 py-16 md:w-[80vw] md:flex-row md:items-center md:px-16"
              style={{ background: p.tone }}
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-sand/50 md:h-[70vh] md:w-[28vw]">
                <div className="relative aspect-[4/5] overflow-hidden bg-sand/50 md:h-[70vh] md:w-[28vw]">
                  <div className="prod-art absolute inset-[-14%]">
                    <Image
                      src={`/images/products/${p.slug}.webp`}
                      alt={p.name}
                      fill
                      sizes="(min-width: 768px) 34vw, 100vw"
                      className="object-cover"
                      draggable={false}
                    />
                  </div>
                </div>
              </div>
              <div className="max-w-md">
                <span className="font-serif text-5xl text-bronze">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="h-display mt-2 text-4xl md:text-5xl">
                  {p.name}
                </h3>
                <p className="mt-3 text-bronze">{p.tagline}</p>
                <p className="mt-4 leading-relaxed">{p.description}</p>
                <Link
                  href={`/products/${p.slug}`}
                  className="mt-6 inline-block border-b border-charcoal pb-1 text-sm"
                >
                  Explore {p.name}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
