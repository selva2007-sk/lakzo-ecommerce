import type { Metadata } from "next";
import { SellerRegisterView } from "@/components/seller/SellerRegisterView";

export const metadata: Metadata = {
  title: "Seller Registration — LAKZO Seller Central",
  description: "Register as a fashion or beauty vendor on LAKZO.",
};

export default function SellerRegisterPage() {
  return <SellerRegisterView />;
}
