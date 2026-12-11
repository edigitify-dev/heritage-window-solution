"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { useEffect, useState } from "react";
import { BUSINESS } from "@/data/products";
import Image from "next/image";
import { lockScroll, unlockScroll } from "@/lib/scrollLock";

const LINKS = [
  { label: "Shop", id: "collection", href: "/collections" },
  { label: "About", id: "about", href: "/#about" },
  { label: "Contact", id: "contact", href: "#contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const pathname = usePathname();
  const { count, openDrawer } = useCart();
  // inner pages have light backgrounds, so the bar must always use its solid dark style there
  const solid = scrolled || pathname !== "/";

  // Scrolled state + hide on scroll down / show on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    const html = document.documentElement;
    // during the pinned 3D journey the bar is normally hidden; scrolling up or touching the top edge brings it back
    const peek = (on: boolean) => html.toggleAttribute("data-nav-peek", on);
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > lastY && y > 160) {
        setHidden(true);
        peek(false);
      } else if (y < lastY - 2) {
        setHidden(false);
        peek(true);
      }
      lastY = y;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.clientY < 64) {
        setHidden(false);
        peek(true);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      peek(false);
    };
  }, []);

  // Highlight the section currently in view
  useEffect(() => {
    setActive("");
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(
      Boolean,
    ) as HTMLElement[];
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [pathname]);

  // close the mobile menu whenever the route changes
  useEffect(() => setOpen(false), [pathname]);

  // Lock body scroll + close on Escape when mobile menu is open
  useEffect(() => {
    if (!open) return;
    lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      unlockScroll();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 flex justify-center px-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:px-6 ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${solid ? "pt-3" : "pt-5"}`}
      >
        <div
          className={`flex w-full items-center justify-between text-ivory transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            solid
              ? "max-w-5xl rounded-full border border-white/15 bg-black/45 py-2.5 pl-6 pr-2.5 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.6)] backdrop-blur-xl"
              : "max-w-full border border-transparent bg-transparent px-2 py-2.5 md:px-6"
          }`}
        >
          {/* Logo + wordmark */}
          <Link
            href="/"
            aria-label="Heritage Window Solutions"
            className="group flex items-center gap-3"
            onClick={() => setOpen(false)}
          >
            <Image src="/logos/logo.webp" alt="" width={40} height={40} priority />

            <span className="flex flex-col leading-none">
              <span className="block whitespace-nowrap font-sans text-[22px] font-bold uppercase leading-none tracking-tight">
                HER
                {/* "I" sitting on the baseline, dot top = cap height */}
                <span className="relative mx-[0.08em] inline-block h-[0.54em] w-[0.15em] bg-current align-baseline">
                  <span className="absolute bottom-[calc(100%+0.04em)] left-0 h-[0.15em] w-[0.15em] rounded-full bg-[#d2232a]" />
                </span>
                TAGE
              </span>
              <span className="mt-1 font-sans text-[7px] font-medium uppercase tracking-[0.34em] opacity-80">
                Window Solutions
              </span>
            </span>
          </Link>

          {/* Desktop links */}
          <nav
            className="hidden items-center gap-1 text-sm md:flex"
            aria-label="Primary"
          >
            {LINKS.map((l) => {
              const isActive = pathname.startsWith("/collections") || pathname.startsWith("/products") ? l.href === "/collections" : active === l.id;
              return (
                <Link
                  key={l.id}
                  href={l.href}
                  className="group relative px-4 py-2 tracking-wide"
                >
                  <span
                    className={`transition-opacity duration-300 ${
                      isActive
                        ? "opacity-100"
                        : "opacity-70 group-hover:opacity-100"
                    }`}
                  >
                    {l.label}
                  </span>
                  <span
                    className={`absolute inset-x-4 bottom-1 h-px origin-left bg-current transition-transform duration-500 ease-out ${
                      isActive
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right side: call button + hamburger */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open cart, ${count} items`}
              className="relative grid h-11 w-11 place-items-center rounded-full border border-white/20 transition hover:bg-white/10"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
              {count > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#d2232a] px-1 text-[11px] font-semibold text-white">{count}</span>
              )}
            </button>

            <a
              href={`tel:+${BUSINESS.whatsapp}`}
              className="hidden items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-sm font-medium text-black transition-transform duration-300 hover:scale-[1.03] active:scale-95 md:inline-flex"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              {BUSINESS.phone}
            </a>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="relative grid h-11 w-11 place-items-center rounded-full border border-white/20 md:hidden"
            >
              <span
                className={`absolute h-px w-5 bg-current transition-all duration-500 ${
                  open ? "rotate-45" : "-translate-y-1.5"
                }`}
              />
              <span
                className={`absolute h-px w-5 bg-current transition-all duration-300 ${
                  open ? "scale-x-0 opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute h-px w-5 bg-current transition-all duration-500 ${
                  open ? "-rotate-45" : "translate-y-1.5"
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen menu */}
      <div
        className={`fixed inset-0 z-40 flex flex-col justify-between bg-black/95 px-8 pb-10 pt-28 text-ivory backdrop-blur-2xl transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav className="flex flex-col gap-2" aria-label="Mobile">
          {LINKS.map((l, i) => (
            <Link
              key={l.id}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`group flex items-baseline gap-4 border-b border-white/10 py-5 font-serif text-4xl transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                open ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
              style={{ transitionDelay: open ? `${150 + i * 90}ms` : "0ms" }}
            >
              <span className="font-sans text-xs tracking-widest opacity-40">
                0{i + 1}
              </span>
              {l.label}
            </Link>
          ))}
        </nav>

        <a
          href={`tel:+${BUSINESS.whatsapp}`}
          className={`flex items-center justify-between rounded-full bg-ivory px-6 py-4 text-black transition-all duration-700 ${
            open ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
          style={{ transitionDelay: open ? "450ms" : "0ms" }}
        >
          <span className="text-sm font-medium">Call us</span>
          <span className="text-sm">{BUSINESS.phone}</span>
        </a>
      </div>
    </>
  );
}
