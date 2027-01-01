import type { Metadata } from "next";
import { SellerDashboardView } from "@/components/seller/SellerDashboardView";

export const metadata: Metadata = {
  title: "Seller Portal — LAKZO",
  description: "LAKZO multi-vendor seller dashboard and operations workspace.",
};

export default function SellerIndexPage() {
  return <SellerDashboardView />;
}
