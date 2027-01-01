import type { Metadata } from "next";
import { SellerReviewsView } from "@/components/seller/SellerReviewsView";

export const metadata: Metadata = {
  title: "Product Reviews (Demo) — LAKZO Seller Central",
  description: "Demo customer review moderation and seller reply interface.",
};

export default function SellerReviewsPage() {
  return <SellerReviewsView />;
}
