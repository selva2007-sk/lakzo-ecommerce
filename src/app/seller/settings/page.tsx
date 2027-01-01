import type { Metadata } from "next";
import { SellerSettingsView } from "@/components/seller/SellerSettingsView";

export const metadata: Metadata = {
  title: "Seller Settings — LAKZO Seller Central",
  description: "Configure store alerts, security preferences, and session controls.",
};

export default function SellerSettingsPage() {
  return <SellerSettingsView />;
}
