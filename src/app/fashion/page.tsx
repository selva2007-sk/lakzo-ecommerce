import type { Metadata } from "next";
import { CategoryCollectionView } from "@/components/catalog/CategoryCollectionView";

export const metadata: Metadata = {
  title: "Fashion Collection — LAKZO",
  description:
    "Explore curated contemporary tailoring, linen weaves, and wardrobe capsules on LAKZO.",
};

export default function FashionPage() {
  return (
    <CategoryCollectionView
      category="fashion"
      title="Fashion"
      description="Tailored monochrome silhouettes, breathable Indian weaves, and studio capsules from verified independent labels."
    />
  );
}
