"use client";
import { useRef, useState } from "react";
export default function BeforeAfter() {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const move = (x: number) => { const r = box.current!.getBoundingClientRect(); setPos(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100))); };
  return (
    <section className="bg-ivory px-6 py-32 md:px-12">
      <h2 className="h-display max-w-3xl text-5xl md:text-7xl">One window. A completely different feeling.</h2>
      <div ref={box} className="relative mt-12 aspect-[16/9] w-full touch-none select-none overflow-hidden"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX); }}
        onPointerMove={(e) => { if (e.buttons) move(e.clientX); }}>
        {/* TEMPORARY: replace both layers with matching photos from one camera angle */}
        <div className="absolute inset-0 bg-gradient-to-b from-sky-200 to-amber-100"><p className="p-4 text-xs">Before: window without blinds (placeholder)</p></div>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)`, background: "repeating-linear-gradient(0deg,#C8B99F 0 22px,#E8E0D4 22px 44px)" }}><p className="p-4 text-right text-xs">After: with blinds (placeholder)</p></div>
        <div className="absolute inset-y-0 w-px bg-white" style={{ left: `${pos}%` }}><span className="absolute top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow" /></div>
        <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)} aria-label="Reveal blinds" className="sr-only" />
      </div>
      <label className="mt-4 block text-sm md:hidden">Reveal blinds<input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)} className="block w-full accent-bronze" /></label>
    </section>);
}
