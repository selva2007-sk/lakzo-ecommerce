import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Delivery Address | Checkout — LAKZO",
  description: "Select or add a delivery address for LAKZO checkout.",
};

export default function CheckoutAddressPage() {
  return <CheckoutView initialStep={1} />;
}
