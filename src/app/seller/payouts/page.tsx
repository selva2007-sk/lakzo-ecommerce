import type { Metadata } from "next";
import { SellerPayoutsView } from "@/components/seller/SellerPayoutsView";

export const metadata: Metadata = {
  title: "Payout History — LAKZO Seller Central",
  description: "Review settlement batches and demo payout references.",
};

export default function SellerPayoutsPage() {
  return <SellerPayoutsView />;
}
