import type { Metadata } from "next";
import { CategoryCollectionView } from "@/components/catalog/CategoryCollectionView";

export const metadata: Metadata = {
  title: "Women — LAKZO",
  description:
    "Explore contemporary womenswear, structured blazer dresses, and minimalist accessories on LAKZO.",
};

export default function WomenPage() {
  return (
    <CategoryCollectionView
      category="women"
      title="Women"
      description="Architectural tailoring, effortless poplin essentials, and modern accessories curated from Indian fashion studios."
    />
  );
}
