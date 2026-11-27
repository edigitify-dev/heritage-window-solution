"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import Image from "next/image";
export default function Introduction() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".intro-img",
        { clipPath: "inset(0 100% 0 0)" },
        {
          clipPath: "inset(0 0% 0 0)",
          ease: "power3.inOut",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 70%",
            end: "top 20%",
            scrub: 1,
          },
        },
      );
      gsap.to(".intro-inner", {
        yPercent: -8,
        ease: "none",
        scrollTrigger: { trigger: ref.current, scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section
      id="about"
      ref={ref}
      className="grid gap-12 px-6 py-32 md:grid-cols-12 md:px-12"
    >
      <div className="md:col-span-5 md:pt-24">
        <h2 className="h-display text-5xl md:text-6xl">
          Every window deserves a better perspective.
        </h2>
        <p className="mt-8 max-w-md leading-relaxed">
          From elegant residential interiors to sophisticated workspaces, we
          create window solutions that balance privacy, natural light and
          timeless aesthetics.
        </p>
        <p className="mt-6 text-sm text-bronze">
          Over 10 years of expertise. 100% India-owned.
        </p>
      </div>
      <div className="intro-img relative aspect-[4/5] overflow-hidden bg-beige md:col-span-6 md:col-start-7">
        {/* parallax layer: bigger than the frame (inset -10%) so it can drift without showing edges */}
        <div className="intro-inner absolute inset-[-10%]">
          <Image
            src="/images/hero/intro-window.webp"
            alt="Heritage window blinds in a bright, modern interior"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
