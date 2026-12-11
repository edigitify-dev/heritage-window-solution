"use client";
import Link from "next/link";
import type { Dispatch, ReactNode, SetStateAction } from "react";

export const MODES = { Privacy: 1.28, Balanced: 0.56, Open: 0 } as const; // slat tilt (rad) per light mode
export type Mode = keyof typeof MODES;

function Icon({
  children,
  size = 20,
  className = "",
}: {
  children: ReactNode;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

const MODE_ICONS: Record<Mode, ReactNode> = {
  Privacy: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1" />
      <path d="M3 8h18M3 12h18M3 16h18" />
    </>
  ),
  Balanced: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </>
  ),
  Open: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
};

const TRUST: { label: string; icon: ReactNode }[] = [
  {
    label: "Premium Materials",
    icon: (
      <>
        <path d="M6 3h12l4 6-10 13L2 9Z" />
        <path d="M11 3 8 9l4 13 4-13-3-6" />
        <path d="M2 9h20" />
      </>
    ),
  },
  {
    label: "Made to Measure",
    icon: (
      <>
        <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
        <path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2" />
      </>
    ),
  },
  {
    label: "Long Lasting Quality",
    icon: (
      <>
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
];

/** Stage 01 UI. Class names (.word, .hero-fade) are kept: the loader hand-off CSS and intro animation rely on them.
 *  Note: elements with .hero-fade are animated with GSAP (opacity + y), so they never carry translate classes themselves. */
export default function HeroContent({
  mode,
  setMode,
  onJump,
}: {
  mode: Mode | "start";
  setMode: Dispatch<SetStateAction<Mode | "start">>;
  onJump: (p: number) => void;
}) {
  return (
    <div
      data-stage="hero"
      className="absolute inset-0 z-10 will-change-[opacity,filter,transform]"
    >
      {/* soft floor shade so the bottom row stays readable over the sofa / floor */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />

      <div className="relative flex h-full flex-col px-6 pb-12 pt-28 md:px-[5vw] md:pb-10 md:pt-24">
        {/* main copy block, vertically centred in the space above the trust row */}
        <div className="flex flex-1 flex-col justify-center">
          <p className="hero-fade flex items-center gap-5 text-[10px] font-medium uppercase tracking-[0.42em] text-ivory/85 md:text-[10px]">
            Premium Window Treatments
            <span className="hidden h-px w-24 bg-gradient-to-r from-ivory/50 to-transparent sm:block" />
          </p>

          <h1
            className="h-display mt-7 text-[clamp(3.25rem,5.9vw,7rem)]"
            aria-label="Light changes everything."
          >
            <span className="block" aria-hidden="true">
              {["Light", "changes"].map((w) => (
                <span
                  key={w}
                  className="word mr-[0.22em] pb-[0.14em] -mb-[0.14em]"
                >
                  <span>{w}</span>
                </span>
              ))}
            </span>
            <span className="block" aria-hidden="true">
              <span className="word pb-[0.18em] pr-[0.08em] -mb-[0.18em]">
                <span className="italic text-[#f0cfa5]">everything.</span>
              </span>
            </span>
          </h1>

          <p className="hero-fade mt-8 max-w-[25rem] text-[clamp(1rem,1vw,1.25rem)] leading-relaxed text-ivory/90">
            Transform the way you experience your space. Beautifully crafted
            window treatments, designed around your lifestyle.
          </p>

          <div className="hero-fade mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/collections"
              className="group inline-flex items-center gap-5 rounded-full bg-[#f8e5cd] py-1 pl-6 pr-2 text-sm font-medium text-charcoal transition-transform duration-300 hover:scale-[1.02] active:scale-95"
            >
              Shop Blinds Now
              <span className="grid h-10 w-10 place-items-center rounded-full bg-charcoal text-ivory transition-transform duration-300 group-hover:translate-x-0.5">
                <Icon size={18} className="[stroke-width:1.8]">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </Icon>
              </span>
            </Link>
            <a
              href="#about"
              className="inline-flex items-center gap-3 rounded-full border border-ivory/40 px-6 py-3 text-sm text-ivory backdrop-blur-sm transition-colors duration-300 hover:bg-ivory/10"
            >
              <Icon size={18}>
                <path d="M7 5v14l11-7z" />
              </Icon>
              Discover Our Story
            </a>
          </div>
        </div>

        {/* trust row, bottom-left */}
        <ul className="hero-fade hidden items-stretch gap-0 text-[13px] text-ivory/90 md:flex">
          {TRUST.map((t, i) => (
            <li key={t.label} className="flex items-stretch">
              {i > 0 && (
                <span className="mx-8 w-px bg-ivory/25" aria-hidden="true" />
              )}
              <div className="flex flex-col gap-3">
                <Icon size={20} className="text-ivory/90">
                  {t.icon}
                </Icon>
                <span className="whitespace-nowrap">{t.label}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* light control, bottom-right (bottom-centre on small screens) */}
      <div
        role="group"
        aria-label="Light control"
        className="hero-fade absolute inset-x-0 bottom-6 mx-auto hidden w-fit items-center md:flex rounded-full border border-ivory/30 bg-black/20 p-1.5 text-sm backdrop-blur-md md:inset-x-auto md:bottom-8 md:right-[3vw] md:mx-0"
      >
        {(Object.keys(MODES) as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
            className={`flex items-center gap-2.5 rounded-full px-4 py-2.5 transition-colors duration-300 md:px-6 ${
              mode === m
                ? "bg-[#4a2f1c] text-ivory"
                : "text-ivory/85 hover:bg-ivory/10"
            }`}
          >
            <Icon size={18}>{MODE_ICONS[m]}</Icon>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
