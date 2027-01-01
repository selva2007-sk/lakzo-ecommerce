import type { Metadata } from "next";
import { Suspense } from "react";
import { SellerProductForm } from "@/components/seller/SellerProductForm";
import { SAMPLE_SELLER_PRODUCTS } from "@/data/seller";

export function generateStaticParams() {
  return SAMPLE_SELLER_PRODUCTS.map((product) => ({
    id: product.id,
  }));
}

export const metadata: Metadata = {
  title: "Edit Product — LAKZO Seller Central",
  description: "Edit existing LAKZO seller product details and variants.",
};

async function SellerEditProductLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SellerProductForm productId={id} />;
}

export default function SellerEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <SellerEditProductLoader params={params} />
    </Suspense>
  );
}
