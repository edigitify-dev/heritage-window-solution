"use client";
import { STAGES } from "@/lib/cinematic/scrollTimeline";

/** The one side indicator for the whole journey (hero included). Active state is written from the scroll ticker via
 *  data-active (no React re-renders). The wrapper does the positioning so .hero-fade can animate the nav freely. */
export default function ExperienceProgress({
  onJump,
}: {
  onJump: (p: number) => void;
}) {
  return (
    <div
      data-stage="progress"
      className="pointer-events-none absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 transition-opacity duration-500 md:right-[2.2vw] md:block"
    >
      <nav
        aria-label="Product exploration stages"
        className="hero-fade pointer-events-auto flex flex-col items-center gap-3 text-xs tracking-wider"
      >
        {STAGES.map((s, i) => (
          <button
            key={s.n}
            type="button"
            data-dot={i}
            data-active={i === 0 ? "true" : "false"}
            onClick={() => onJump(s.p)}
            aria-label={s.label}
            title={s.label}
            className="rounded-full border border-transparent px-3.5 py-1.5 text-ivory/60 transition-all duration-500 hover:text-ivory data-[active=true]:border-ivory/70 data-[active=true]:text-ivory"
          >
            {s.n}
          </button>
        ))}
      </nav>
    </div>
  );
}
