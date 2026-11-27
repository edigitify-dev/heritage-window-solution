"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { STAGE_COPY as C } from "@/data/blindFeatures";
import { finishes } from "@/data/productVariations";
import { products } from "@/data/products";
import type { StoreRef } from "@/lib/cinematic/store";

const eyebrow = "text-[11px] uppercase tracking-[0.3em] text-ivory/90";
const title = "h-display mt-5 text-5xl font-light italic md:text-7xl";
const body = "mt-6 max-w-xs text-sm leading-relaxed text-ivory/90 md:text-base";
// each overlay block fades/blurs with scroll (see writeOverlay); they start hidden to avoid a flash
const hiddenStyle = { opacity: 0, visibility: "hidden" } as const;

/** Finale showcase (right side, 4 tiles). Swap `src` for your own photos, e.g. "/images/projects/work-1.webp".
 *  Until then these reuse existing product photos as stand-ins. */
const WORKS = [
  {
    src: "/images/products/zebra-blinds.webp",
    slug: "zebra-blinds",
    label: "Living room",
  },
  {
    src: "/images/products/wooden-blinds.webp",
    slug: "wooden-blinds",
    label: "Home office",
  },
  {
    src: "/images/products/roman-blinds.webp",
    slug: "roman-blinds",
    label: "Bedroom",
  },
  {
    src: "/images/products/roller-blinds.webp",
    slug: "roller-blinds",
    label: "Workspace",
  },
];

/** Outer element does the positioning (Tailwind transforms); the inner [data-stage] element is the one scroll animates.
 *  `scrim` adds a soft dark halo (see .text-scrim in globals.css) behind just this block's text. */
function Block({
  id,
  pos,
  inner = "",
  scrim = false,
  children,
}: {
  id: string;
  pos: string;
  inner?: string;
  scrim?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`pointer-events-none absolute z-10 ${pos}`}>
      <div
        data-stage={id}
        className={`will-change-[opacity,filter,transform] ${scrim ? "text-scrim" : ""} ${inner}`}
        style={hiddenStyle}
      >
        {children}
      </div>
    </div>
  );
}
const left =
  "left-6 right-6 bottom-28 md:left-16 md:right-auto md:bottom-auto md:top-1/2 md:-translate-y-1/2";

function Swatches({
  store,
  selected,
  onSelect,
}: {
  store: StoreRef;
  selected: number;
  onSelect: (i: number) => void;
}) {
  return (
    <div
      className="pointer-events-auto mt-8 flex items-center gap-3"
      role="radiogroup"
      aria-label="Finish"
    >
      {finishes.map((f, i) => (
        <button
          key={f.id}
          role="radio"
          aria-checked={selected === i}
          aria-label={f.label}
          title={f.label}
          onClick={() => {
            store.current.finish = i;
            onSelect(i);
          }}
          className={`h-9 w-9 rounded-full border transition-all duration-300 hover:scale-110 focus-visible:scale-110 ${
            selected === i
              ? "scale-110 border-ivory ring-1 ring-ivory ring-offset-2 ring-offset-charcoal/60"
              : "border-ivory/30"
          }`}
          style={{ background: f.hex }}
        />
      ))}
    </div>
  );
}

/** Generic arched profile outline, drawn from the slat's own curve. No dimensions are implied. */
function ProfileOutline() {
  return (
    <svg
      width="150"
      height="52"
      viewBox="0 0 150 52"
      fill="none"
      className="mt-8 text-ivory/70"
      aria-hidden="true"
    >
      <path d="M8 38 Q75 6 142 38" stroke="currentColor" strokeWidth="1" />
      <path
        d="M8 38 Q75 10 142 38 L142 42 Q75 14 8 42 Z"
        stroke="currentColor"
        strokeWidth="0.6"
        strokeOpacity="0.6"
      />
      <circle cx="75" cy="22" r="1.6" fill="currentColor" />
    </svg>
  );
}

export default function StageContent({
  store,
  finish,
  setFinish,
}: {
  store: StoreRef;
  finish: number;
  setFinish: (i: number) => void;
}) {
  const demo = useRef<gsap.core.Tween | null>(null);
  const playTilt = () => {
    demo.current?.kill();
    const o = store.current;
    o.demoTilt = 0;
    demo.current = gsap.to(o, {
      demoTilt: 0.55,
      duration: 0.9,
      ease: "power2.inOut",
      yoyo: true,
      repeat: 1,
    });
  };

  return (
    <>
      <Block id="label" pos="bottom-10 left-6 md:left-16" scrim>
        <div className="flex items-center gap-4">
          <span className="h-px w-12 bg-ivory/60" />
          <p className="text-[11px] uppercase tracking-[0.3em] text-ivory/90">
            {C.label.text}
          </p>
        </div>
      </Block>

      <Block id="material" pos={left} scrim>
        <p className={eyebrow}>{C.material.eyebrow}</p>
        <h2 className={title}>{C.material.title}</h2>
        <p className={body}>{C.material.body}</p>
        <Swatches store={store} selected={finish} onSelect={setFinish} />
      </Block>

      <Block id="profile" pos={left} scrim>
        <p className={eyebrow}>{C.profile.eyebrow}</p>
        <h2 className={title}>{C.profile.title}</h2>
        <p className={body}>{C.profile.body}</p>
        <ProfileOutline />
      </Block>

      <Block id="mechanism" pos={left} scrim>
        <p className={eyebrow}>{C.mechanism.eyebrow}</p>
        <h2 className={title}>{C.mechanism.title}</h2>
        <p className={body}>{C.mechanism.body}</p>
        <button
          onClick={playTilt}
          aria-label="Tilt the slats"
          className="pointer-events-auto mt-8 flex h-10 w-10 items-center justify-center rounded-full border border-ivory/60 text-ivory transition-colors hover:bg-ivory/15"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </Block>

      <Block id="finishes" pos={left} scrim>
        <p className={eyebrow}>{C.finishes.eyebrow}</p>
        <h2 className={title}>{C.finishes.title}</h2>
        <p className={body}>{C.finishes.body}</p>
        <Swatches store={store} selected={finish} onSelect={setFinish} />
      </Block>

      <Block id="collection" pos={left} scrim>
        <p className={eyebrow}>{C.collection.eyebrow}</p>
        <h2 className={title}>{C.collection.title}</h2>
        <p className={body}>{C.collection.body}</p>
        <Link
          href="/collections"
          aria-label="View the full collection"
          className="pointer-events-auto mt-8 flex h-10 w-10 items-center justify-center rounded-full border border-ivory/60 text-ivory transition-colors hover:bg-ivory/15"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 7h10M8 3l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
        </Link>
        {/* real links: keyboard / screen-reader route to every product, mirrored by the clickable 3D panels */}
        <ul className="pointer-events-auto mt-8 hidden max-w-xs flex-wrap gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.2em] text-ivory/80 md:flex">
          {products.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/products/${p.slug}`}
                className="transition-colors hover:text-ivory focus-visible:text-ivory"
              >
                {p.name.replace(" Blinds", "")}
              </Link>
            </li>
          ))}
        </ul>
      </Block>

      {/* finale: dark charcoal text on the light veil, so no scrim here.
          Phones: headline on top, 2x2 tiles under it. md+: headline left, tiles right (clear of the stage numbers). */}
      <Block id="finale" pos="inset-0" inner="h-full">
        <div className="flex h-full flex-col justify-center gap-7 px-6 pb-16 pt-24 md:flex-row md:items-center md:justify-between md:gap-10 md:pb-0 md:pl-16 md:pr-[8vw] md:pt-0">
          {/* closing statement */}
          <div className="max-w-xl">
            <div className="flex items-center gap-4">
              <span className="h-px w-10 bg-bronze" />
              <p className="text-[11px] uppercase tracking-[0.3em] text-charcoal/60">
                Selected work
              </p>
            </div>
            <h2 className="h-display mt-4 text-5xl leading-[0.95] text-charcoal sm:text-6xl lg:text-7xl xl:text-8xl">
              {C.finale.text[0]}{" "}
              <em className="font-light italic text-bronze">
                {C.finale.text[1]}
              </em>
            </h2>
            <p className="mt-5 hidden max-w-sm text-base leading-relaxed text-charcoal/70 sm:block">
              From living rooms to workspaces, every window styled to suit the
              space it lives in.
            </p>
            <Link
              href="/collections"
              className="pointer-events-auto group mt-6 inline-flex items-center gap-3 bg-charcoal px-7 py-3.5 text-sm text-ivory transition hover:bg-bronze md:mt-8"
            >
              Shop the collection
              <span
                aria-hidden
                className="transition-transform group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>

          {/* gallery: 2 x 2, sized from both width and height so it always fits the pinned viewport */}
          <ul className="pointer-events-auto grid w-[min(86vw,44vh)] shrink-0 grid-cols-2 gap-3 md:w-[min(34vw,50vh)] md:gap-4">
            {WORKS.map((w) => (
              <li
                key={w.src}
                className="relative aspect-square shadow-[0_18px_40px_-18px_rgba(36,35,31,0.45)] md:aspect-[4/5] md:[&:nth-child(even)]:translate-y-8"
              >
                <Link
                  href={`/products/${w.slug}`}
                  className="group relative block h-full w-full overflow-hidden bg-beige"
                >
                  <Image
                    src={w.src}
                    alt={w.label}
                    fill
                    sizes="(min-width: 768px) 17vw, 43vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/65 to-transparent px-3 pb-2 pt-8 text-[10px] uppercase tracking-[0.2em] text-ivory md:pb-2.5 md:text-[11px]">
                    {w.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Block>
    </>
  );
}
