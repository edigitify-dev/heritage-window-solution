import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-ivory px-6 pb-28 pt-44 text-center md:pt-56">
      <p className="text-xs uppercase tracking-[0.25em] text-bronze">404</p>
      <h1 className="h-display mt-4 text-5xl md:text-7xl">This page isn&apos;t here</h1>
      <p className="mx-auto mt-5 max-w-md text-charcoal/70">
        The link may be old, or the style may have moved. Let&apos;s get you back to the collection.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/collections" className="bg-charcoal px-8 py-3 text-sm text-ivory transition-colors hover:bg-bronze">Shop blinds</Link>
        <Link href="/" className="border border-charcoal px-8 py-3 text-sm transition-colors hover:bg-charcoal hover:text-ivory">Home</Link>
      </div>
    </div>
  );
}
