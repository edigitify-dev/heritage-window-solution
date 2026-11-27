"use client";
import { useState } from "react";
import { BUSINESS, products } from "@/data/products";
export default function Enquiry() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "notConnected">("idle");
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), err: Record<string, string> = {};
    if (!String(f.get("name")).trim()) err.name = "Enter your full name.";
    if (!/^[+\d][\d\s-]{8,14}$/.test(String(f.get("phone")))) err.phone = "Enter a valid phone number.";
    const em = String(f.get("email")); if (em && !/^\S+@\S+\.\S+$/.test(em)) err.email = "Enter a valid email, or leave it blank.";
    if (!String(f.get("city")).trim()) err.city = "Enter your city.";
    setErrors(err);
    // TODO: connect submission backend (decision pending). Do not fake success.
    if (!Object.keys(err).length) setState("notConnected");
  }
  const input = "w-full border-b border-ivory/40 bg-transparent py-3 text-ivory placeholder:text-ivory/50";
  const Err = ({ k }: { k: string }) => errors[k] ? <p role="alert" className="mt-1 text-sm text-sand">{errors[k]}</p> : null;
  return (
    <section id="enquire" className="bg-charcoal px-6 py-32 text-ivory md:px-12">
      <h2 className="h-display max-w-3xl text-5xl md:text-7xl">Let's make your windows extraordinary.</h2>
      <p className="mt-6 max-w-md">Tell us about your space. Our experts will help you find the perfect window treatment.</p>
      <form onSubmit={onSubmit} noValidate className="mt-12 grid max-w-3xl gap-8 md:grid-cols-2">
        <div><input className={input} name="name" placeholder="Full name" aria-label="Full name" /><Err k="name" /></div>
        <div><input className={input} name="phone" placeholder="Phone number" aria-label="Phone number" inputMode="tel" /><Err k="phone" /></div>
        <div><input className={input} name="email" placeholder="Email (optional)" aria-label="Email" /><Err k="email" /></div>
        <div><input className={input} name="city" placeholder="City" aria-label="City" /><Err k="city" /></div>
        <select className={input} name="type" aria-label="Residential or commercial" defaultValue="Residential"><option className="text-charcoal">Residential</option><option className="text-charcoal">Commercial</option></select>
        <select className={input} name="blind" aria-label="Preferred blind type">{products.map(p => <option className="text-charcoal" key={p.slug}>{p.name}</option>)}</select>
        <input className={input} name="size" placeholder="Approximate window size" aria-label="Approximate window size" />
        <input className={input} name="notes" placeholder="Additional requirements" aria-label="Additional requirements" />
        <div className="md:col-span-2"><button className="bg-ivory px-8 py-3 text-sm text-charcoal">Request a consultation</button></div>
      </form>
      {state === "notConnected" && <p role="status" className="mt-8 max-w-xl border border-sand p-4 text-sm">Your details are valid, but online submission is not connected yet, so nothing was sent. Please <a className="underline" href={`https://wa.me/${BUSINESS.whatsapp}`}>message us on WhatsApp</a> or call {BUSINESS.phone}.</p>}
    </section>);
}
