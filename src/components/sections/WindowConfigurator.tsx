"use client";
import { useState } from "react";
import { BUSINESS } from "@/data/products";
const TYPES = ["Zebra", "Roller", "Roman", "Wooden"] as const;
const FABRICS = { Sand: "#C8B99F", White: "#FAF8F4", Stone: "#8F8A80" } as const;
const ROOMS = { "Living Room": "#E8E0D4", Bedroom: "#DDD3C6", Office: "#D9D8D3" } as const;
type T = (typeof TYPES)[number];
function Blind({ type, color, drop }: { type: T; color: string; drop: number }) {
  const h = 300 * drop; // blind covers this much of the 300px window
  const items: React.ReactNode[] = [];
  if (type === "Zebra") for (let y = 0; y < h; y += 24) items.push(<rect key={y} x="0" y={y} width="220" height="12" fill={color} />, <rect key={"t" + y} x="0" y={y + 12} width="220" height="12" fill={color} opacity=".35" />);
  else if (type === "Wooden") for (let y = 0; y < h; y += 14) items.push(<rect key={y} x="0" y={y} width="220" height="11" fill={color} stroke="#24231F" strokeOpacity=".15" />);
  else if (type === "Roman") for (let y = 0; y < h; y += 42) items.push(<path key={y} d={`M0 ${y} Q110 ${y + 14} 220 ${y} V${y + 42} H0Z`} fill={color} stroke="#24231F" strokeOpacity=".12" />);
  else items.push(<rect key="r" width="220" height={h} fill={color} />);
  return <g style={{ transition: "all .5s" }}>{items}<rect y={h - 4} width="220" height="4" fill="#24231F" opacity=".35" /></g>;
}
export default function WindowConfigurator() {
  const [type, setType] = useState<T>("Zebra");
  const [fabric, setFabric] = useState<keyof typeof FABRICS>("Sand");
  const [room, setRoom] = useState<keyof typeof ROOMS>("Living Room");
  const [light, setLight] = useState(70), [privacy, setPrivacy] = useState(40);
  const msg = encodeURIComponent(`Hi, I'd like a quote: ${type} blinds, ${fabric} fabric, for a ${room}.`);
  const pill = (on: boolean) => `px-4 py-2 text-sm border ${on ? "bg-charcoal text-ivory border-charcoal" : "border-charcoal/30"}`;
  return (
    <section id="configurator" className="px-6 py-32 md:px-12" style={{ background: ROOMS[room], transition: "background .6s" }}>
      <h2 className="h-display text-5xl md:text-7xl">Design your window.</h2>
      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <svg viewBox="-30 -30 280 360" className="w-full max-w-md" role="img" aria-label={`${type} blind in ${fabric}, ${room}`}>
          <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFD9EE" /><stop offset="1" stopColor="#FFF2D6" /></linearGradient>
            <clipPath id="win"><rect width="220" height="300" /></clipPath></defs>
          <rect x="-12" y="-12" width="244" height="324" fill="#24231F" />
          <g clipPath="url(#win)"><rect width="220" height="300" fill="url(#sky)" />
            <g style={{ opacity: 0.2 + (privacy / 100) * 0.8 }}><g style={{ filter: `brightness(${0.55 + light / 160})` }}>
              <Blind type={type} color={FABRICS[fabric]} drop={0.2 + (privacy / 100) * 0.8} /></g></g>
            <rect width="220" height="300" fill="#FFE3A8" opacity={(light / 100) * 0.35} style={{ mixBlendMode: "soft-light" }} /></g>
        </svg>
        <div className="space-y-8">
          <div><p className="mb-3 text-sm">Blind type</p><div className="flex flex-wrap gap-2">{TYPES.map((t) => <button key={t} aria-pressed={type === t} onClick={() => setType(t)} className={pill(type === t)}>{t}</button>)}</div></div>
          <div><p className="mb-3 text-sm">Fabric colour</p><div className="flex gap-3">{(Object.keys(FABRICS) as (keyof typeof FABRICS)[]).map((f) => <button key={f} aria-label={f} aria-pressed={fabric === f} onClick={() => setFabric(f)} className={`h-10 w-10 rounded-full border-2 ${fabric === f ? "border-charcoal" : "border-transparent ring-1 ring-charcoal/20"}`} style={{ background: FABRICS[f] }} />)}</div></div>
          <div><p className="mb-3 text-sm">Room</p><div className="flex flex-wrap gap-2">{(Object.keys(ROOMS) as (keyof typeof ROOMS)[]).map((r) => <button key={r} aria-pressed={room === r} onClick={() => setRoom(r)} className={pill(room === r)}>{r}</button>)}</div></div>
          <label className="block text-sm">Light intensity<input type="range" min={0} max={100} value={light} onChange={(e) => setLight(+e.target.value)} className="mt-2 block w-full accent-bronze" /></label>
          <label className="block text-sm">Privacy level<input type="range" min={0} max={100} value={privacy} onChange={(e) => setPrivacy(+e.target.value)} className="mt-2 block w-full accent-bronze" /></label>
          <a href={`https://wa.me/${BUSINESS.whatsapp}?text=${msg}`} className="inline-block bg-charcoal px-7 py-3 text-sm text-ivory">Send this design on WhatsApp</a>
          <p className="text-xs text-charcoal/60">Colours are illustrative. Final fabrics and shades to be confirmed.</p>
        </div>
      </div>
    </section>);
}
