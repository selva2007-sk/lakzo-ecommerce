import type { Metadata } from "next";
import { CategoryCollectionView } from "@/components/catalog/CategoryCollectionView";

export const metadata: Metadata = {
  title: "Kids — LAKZO",
  description:
    "Shop breathable organic cotton kidswear and timeless everyday co-ords on LAKZO.",
};

export default function KidsPage() {
  return (
    <CategoryCollectionView
      category="kids"
      title="Kids"
      description="Soft organic cotton co-ord sets and minimal everyday essentials crafted for comfort and durability."
    />
  );
}
