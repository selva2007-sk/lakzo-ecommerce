import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout — LAKZO",
  description: "Step-by-step LAKZO demo checkout experience.",
};

export default function CheckoutPage() {
  return <CheckoutView initialStep={1} />;
}
