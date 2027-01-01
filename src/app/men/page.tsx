import type { Metadata } from "next";
import { CategoryCollectionView } from "@/components/catalog/CategoryCollectionView";

export const metadata: Metadata = {
  title: "Men — LAKZO",
  description:
    "Discover tailored menswear, relaxed linen overshirts, and contemporary essentials on LAKZO.",
};

export default function MenPage() {
  return (
    <CategoryCollectionView
      category="men"
      title="Men"
      description="Structured overshirts, pleated trousers, and relaxed menswear tailored for clean everyday dressing."
    />
  );
}
