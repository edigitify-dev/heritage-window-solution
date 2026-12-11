import { notFound } from "next/navigation";
import { products } from "@/data/products";
import { shopProducts } from "@/data/shop";
import ProductDetail from "@/components/shop/ProductDetail";

export function generateStaticParams() { return products.map((p) => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  return {
    title: p ? `${p.name} | Heritage Window Solutions` : "Product",
    description: p ? (p.verified ? p.description : `Made-to-measure ${p.name.toLowerCase()}. ${p.tagline}`) : undefined,
  };
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = shopProducts.find((x) => x.slug === slug);
  if (!product) notFound();
  const related = shopProducts.filter((x) => x.slug !== slug).slice(0, 4);
  return <ProductDetail product={product} related={related} />;
}
