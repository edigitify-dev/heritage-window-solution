"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { createStore, sampleAt, type Tier } from "@/lib/cinematic/store";
import {
  SCROLL_VH,
  WINDOWS,
  activeStage,
  heroValue,
  stageValue,
  writeOverlay,
  type StageId,
} from "@/lib/cinematic/scrollTimeline";
import HeroContent, { MODES, type Mode } from "./HeroContent";
import StageContent from "./StageContent";
import ExperienceProgress from "./ExperienceProgress";
import MobileExperience from "./MobileExperience";

const CinematicCanvas = dynamic(() => import("./CinematicCanvas"), {
  ssr: false,
});

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") ||
      c.getContext("webgl")) as WebGLRenderingContext | null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

function detectTier(): Tier {
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !hasWebGL()
  )
    return "static";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const weak =
    (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  return window.innerWidth < 768 || (coarse && weak) ? "lite" : "full";
}

/**
 * Pinned, scroll-driven camera journey. ScrollTrigger (scrub) produces a 0..1 progress value;
 * a ticker smooths it once, and both the 3D camera and the DOM overlays read that same value.
 */
export default function CinematicExperience() {
  const router = useRouter();
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const store = useRef(createStore());

  const [tier, setTier] = useState<Tier | null>(null);
  const [mode, setMode] = useState<Mode | "start">("start");
  const [finish, setFinish] = useState(0);
  const [mountCanvas, setMountCanvas] = useState(false);
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(true);

  useEffect(() => setTier(detectTier()), []);

  // mount the heavy canvas shortly after the loader's own scene has started, so the two never compete for first paint
  useEffect(() => {
    if (!tier || tier === "static") return;
    const t = setTimeout(() => setMountCanvas(true), 400);
    return () => clearTimeout(t);
  }, [tier]);

  // loader hand-off: identical to the previous hero (waits for the "loader-done" event)
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let ctx: gsap.Context | undefined;
    const start = () => {
      ctx = gsap.context(() => {
        if (reduce) {
          setMode("Balanced");
          return;
        }
        gsap
          .timeline({ delay: 0.1 })
          .call(() => setMode("Balanced"), [], 0.5)
          .fromTo(
            ".word > span",
            { yPercent: 110 },
            { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.12 },
            0.6,
          )
          .fromTo(
            ".hero-fade",
            { opacity: 0, y: 16 },
            {
              opacity: 1,
              y: 0,
              duration: 1,
              stagger: 0.15,
              ease: "power2.out",
            },
            1.5,
          );
      }, root);
    };
    if (document.documentElement.dataset.loaded === "1") start();
    else window.addEventListener("loader-done", start, { once: true });
    return () => {
      window.removeEventListener("loader-done", start);
      ctx?.revert();
    };
  }, []);

  useEffect(() => {
    store.current.modeTilt = mode === "start" ? MODES.Privacy : MODES[mode];
  }, [mode]);

  // pause rendering once the section has scrolled away
  useEffect(() => {
    if (!root.current || !tier || tier === "static") return;
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), {
      threshold: 0,
    });
    io.observe(root.current);
    return () => io.disconnect();
  }, [tier]);

  // useLayoutEffect on purpose: on unmount its cleanup runs BEFORE React removes the DOM, so the pin wrapper
  // GSAP inserted is reverted first. With useEffect the section is still inside it and removeChild throws.
  useLayoutEffect(() => {
    if (!tier || tier === "static" || !root.current) return;
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    const el = root.current;
    const s = store.current;
    const html = document.documentElement;

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * SCROLL_VH[tier])}`,
      pin: true,
      pinSpacing: true,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      refreshPriority: 10, // the hero pin adds scroll distance, so it must be measured BEFORE every section below it
      onUpdate: (self) => {
        s.target = self.progress;
      },
    });
    trigger.current = st;
    s.target = st.progress;
    // sections below (the collection) may have measured themselves before this pin existed: re-measure everything
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    const q = (n: string) =>
      el.querySelector<HTMLElement>(`[data-stage="${n}"]`);
    const heroEl = q("hero"),
      shadeEl = q("shade"),
      progressEl = q("progress");
    const stageEls = (Object.keys(WINDOWS) as StageId[]).map(
      (id) => [id, q(id)] as const,
    );
    const dots = Array.from(el.querySelectorAll<HTMLElement>("[data-dot]"));
    let lastDot = -1,
      lastBlur = -1,
      lastVeil = -1,
      lastShowProgress: boolean | null = null,
      lastImmersive: boolean | null = null;

    const tick = (_t: number, dtMs: number) => {
      const dt = Math.min(0.05, dtMs / 1000);
      s.value += (s.target - s.value) * (1 - Math.exp(-7 * dt));
      if (Math.abs(s.target - s.value) < 2e-5) s.value = s.target;
      const p = s.value;
      const smp = sampleAt(p);
      s.sample = smp;

      // stage 02: hero UI dissolves (opacity + blur + slight scale + upward drift), driven by scroll
      const h = heroValue(p);
      if (heroEl) writeOverlay(heroEl, h, -1, 12, 44, 0.025);
      if (shadeEl) writeOverlay(shadeEl, h, 1, 0, 0);
      for (const [id, node] of stageEls) {
        if (!node) continue;
        const w = WINDOWS[id];
        writeOverlay(node, stageValue(p, w), p < (w[1] + w[2]) / 2 ? 1 : -1);
      }

      // canvas blur masks the long whip-pans; veil melts the end into the next section
      // a full-screen CSS blur is costly on weak GPUs: the lite tier skips it
      const b = tier === "lite" ? 0 : Math.round(smp.blur * 4) / 4;
      if (wrap.current && b !== lastBlur) {
        lastBlur = b;
        wrap.current.style.filter = b > 0.1 ? `blur(${b}px)` : "none";
      }
      const vv = Math.round(smp.veil * 100) / 100;
      if (veil.current && vv !== lastVeil) {
        lastVeil = vv;
        veil.current.style.opacity = String(vv);
      }

      const immersive = p > 0.04 && p < 0.985;
      if (immersive !== lastImmersive) {
        lastImmersive = immersive;
        html.toggleAttribute("data-cine-immersive", immersive);
      }
      // the side indicator is visible for the whole journey and only leaves with the final veil
      const showProgress = p < 0.985;
      if (showProgress !== lastShowProgress) {
        lastShowProgress = showProgress;
        if (progressEl) progressEl.style.opacity = showProgress ? "1" : "0";
      }
      const d = activeStage(p);
      if (d !== lastDot) {
        lastDot = d;
        dots.forEach((n, i) => (n.dataset.active = String(i === d)));
      }
    };
    gsap.ticker.add(tick);
    tick(0, 16);

    return () => {
      cancelAnimationFrame(raf);
      gsap.ticker.remove(tick);
      st.kill(true);
      trigger.current = null;
      html.removeAttribute("data-cine-immersive");
    };
  }, [tier]);

  const jump = useCallback((p: number) => {
    const st = trigger.current;
    if (!st) return;
    gsap.to(window, {
      scrollTo: { y: st.start + p * (st.end - st.start), autoKill: true },
      duration: 1.8,
      ease: "power2.inOut",
    });
  }, []);

  const onSelectProduct = useCallback(
    (slug: string) => router.push(`/products/${slug}`),
    [router],
  );
  const cinematic = tier === "full" || tier === "lite";

  return (
    <>
      {/* stable wrapper: GSAP's pin-spacer is inserted INSIDE this div, never into React's own parent */}
      <div className="relative">
        <section
          ref={root}
          className="relative h-svh min-h-[640px] overflow-hidden bg-charcoal text-ivory"
          aria-label="Heritage window blinds, explored in detail"
        >
          <div className="absolute inset-0 bg-[linear-gradient(135deg,#3a2e22,#24231F_60%,#14110d)]" />
          {tier === "static" && (
            <Image
              src="/images/hero/intro-window.webp"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-60"
            />
          )}
          {cinematic && (
            <div
              ref={wrap}
              className="absolute -inset-[3%] transition-opacity duration-[1400ms] will-change-[filter]"
              style={{ opacity: ready ? 1 : 0 }}
            >
              {mountCanvas && (
                <CinematicCanvas
                  store={store}
                  tier={tier}
                  running={running}
                  onReady={() => setReady(true)}
                  onSelectProduct={onSelectProduct}
                />
              )}
            </div>
          )}
          <div
            data-stage="shade"
            className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-r from-[#2a2018]/85 via-[#2a2018]/35 to-transparent"
          />
          <div
            ref={veil}
            className="pointer-events-none absolute inset-0 z-[6] bg-ivory opacity-0"
          />
          <HeroContent mode={mode} setMode={setMode} onJump={jump} />
          {cinematic && (
            <>
              <StageContent
                store={store}
                finish={finish}
                setFinish={setFinish}
              />
              <ExperienceProgress onJump={jump} />
            </>
          )}
        </section>
      </div>
      {tier === "static" && <MobileExperience />}
    </>
  );
}
