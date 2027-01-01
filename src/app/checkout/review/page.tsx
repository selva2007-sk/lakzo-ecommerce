import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Order Review | Checkout — LAKZO",
  description: "Review your LAKZO demo order before confirmation.",
};

export default function CheckoutReviewPage() {
  return <CheckoutView initialStep={4} />;
}
