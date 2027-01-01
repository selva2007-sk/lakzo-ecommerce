import type { Metadata } from "next";
import { SellerOrdersView } from "@/components/seller/SellerOrdersView";

export const metadata: Metadata = {
  title: "Seller Orders — LAKZO Seller Central",
  description: "Manage seller sub-orders, dispatch tracking, and returns.",
};

export default function SellerOrdersPage() {
  return <SellerOrdersView />;
}
