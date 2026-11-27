import type { Metadata } from "next";
import CollectionsClient from "@/components/shop/CollectionsClient";
export const metadata: Metadata = {
  title: "Shop blinds | Heritage Window Solutions",
  description: "Browse every blind style, choose your colour and size, and order made-to-measure blinds online.",
};
export default function CollectionsPage() { return <CollectionsClient />; }
