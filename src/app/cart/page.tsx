import type { Metadata } from "next";
import { CartPageView } from "@/components/cart/CartPageView";

export const metadata: Metadata = {
  title: "Shopping Cart — LAKZO",
  description: "Review your LAKZO shopping bag and saved items.",
};

export default function CartPage() {
  return <CartPageView />;
}
