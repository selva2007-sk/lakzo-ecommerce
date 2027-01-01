import type { Metadata } from "next";
import { SellerDashboardView } from "@/components/seller/SellerDashboardView";

export const metadata: Metadata = {
  title: "Seller Dashboard — LAKZO Seller Central",
  description: "Monitor sales, sub-orders, inventory alerts, and payouts.",
};

export default function SellerDashboardPage() {
  return <SellerDashboardView />;
}
