import type { Metadata } from "next";
import { WishlistPageView } from "@/components/wishlist/WishlistPageView";

export const metadata: Metadata = {
  title: "Wishlist — LAKZO",
  description: "View your saved fashion and beauty pieces on LAKZO.",
};

export default function WishlistPage() {
  return <WishlistPageView />;
}
