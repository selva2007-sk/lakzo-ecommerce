import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/components/catalog/ProductDetailView";
import { CATALOG_PRODUCTS } from "@/data/homepage";

export function generateStaticParams() {
  return CATALOG_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = CATALOG_PRODUCTS.find((item) => item.slug === slug);

  if (!product) {
    return {
      title: "Product Not Found — LAKZO",
    };
  }

  return {
    title: `${product.name} — LAKZO`,
    description:
      product.description ??
      `${product.name} by ${product.sellerName} on LAKZO.`,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = CATALOG_PRODUCTS.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = CATALOG_PRODUCTS.filter(
    (item) =>
      item.id !== product.id &&
      (item.category === product.category ||
        item.tags.some((tag) => product.tags.includes(tag)))
  ).slice(0, 4);

  return (
    <ProductDetailView product={product} relatedProducts={relatedProducts} />
  );
}
