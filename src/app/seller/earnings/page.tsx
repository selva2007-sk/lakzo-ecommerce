import type { Metadata } from "next";
import { SellerEarningsView } from "@/components/seller/SellerEarningsView";

export const metadata: Metadata = {
  title: "Earnings Overview — LAKZO Seller Central",
  description: "Track gross sales, configurable demo commission, and net earnings.",
};

export default function SellerEarningsPage() {
  return <SellerEarningsView />;
}
