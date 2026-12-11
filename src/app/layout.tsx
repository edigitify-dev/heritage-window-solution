import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/animations/SmoothScroll";
import Navbar from "@/components/layout/Navbar";
import Loader from "@/components/animations/Loader";
import Footer from "@/components/layout/Footer";
import { CartProvider } from "@/lib/cart";
import CartDrawer from "@/components/shop/CartDrawer";
const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
export const metadata: Metadata = {
  title: "Heritage Window Solutions | Custom window blinds",
  description:
    "Custom-made window blinds for residential and commercial spaces.",
  openGraph: {
    title: "Heritage Window Solutions | Custom window blinds",
    description:
      "Made-to-measure blinds for homes and workspaces. Choose a style, enter your window size and order online.",
    type: "website",
    siteName: "Heritage Window Solutions",
  },
};
export const viewport: Viewport = { themeColor: "#F5F2EC" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:bg-ivory focus:px-4 focus:py-2 focus:text-sm focus:text-charcoal"
        >
          Skip to content
        </a>
        <CartProvider>
          <Loader />
          <SmoothScroll />
          <Navbar />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
