import Hero from "@/components/sections/Hero";
import Introduction from "@/components/sections/Introduction";
import ProductShowcase from "@/components/sections/ProductShowcase";
import WindowConfigurator from "@/components/sections/WindowConfigurator";
import BeforeAfter from "@/components/sections/BeforeAfter";
import Enquiry from "@/components/sections/Enquiry";
export default function Home() {
  return (
    <>
      <Hero />
      <Introduction />
      <ProductShowcase />
      {/* <Enquiry /> */}
    </>
  );
}
