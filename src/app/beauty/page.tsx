import type { Metadata } from "next";
import { CategoryCollectionView } from "@/components/catalog/CategoryCollectionView";

export const metadata: Metadata = {
  title: "Beauty & Personal Care — LAKZO",
  description:
    "Shop clean skincare, weightless makeup, and daily personal care essentials on LAKZO.",
};

export default function BeautyPage() {
  return (
    <CategoryCollectionView
      category="beauty"
      title="Beauty & Personal Care"
      description="Thoughtful skincare serums, velvet matte compacts, and everyday botanical personal care curated for Indian climates."
    />
  );
}
