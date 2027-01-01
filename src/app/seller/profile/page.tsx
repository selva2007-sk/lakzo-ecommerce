import type { Metadata } from "next";
import { SellerProfileView } from "@/components/seller/SellerProfileView";

export const metadata: Metadata = {
  title: "Store Profile — LAKZO Seller Central",
  description: "Manage store branding, banner, category, and contact details.",
};

export default function SellerProfilePage() {
  return <SellerProfileView />;
}
