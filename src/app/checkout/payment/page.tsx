import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Payment Method | Checkout — LAKZO",
  description: "Select a demo payment method for LAKZO checkout.",
};

export default function CheckoutPaymentPage() {
  return <CheckoutView initialStep={3} />;
}
