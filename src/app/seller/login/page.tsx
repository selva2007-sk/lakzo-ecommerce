import type { Metadata } from "next";
import { SellerLoginView } from "@/components/seller/SellerLoginView";

export const metadata: Metadata = {
  title: "Seller Login — LAKZO Seller Central",
  description: "Sign in to manage your LAKZO multi-vendor store.",
};

export default function SellerLoginPage() {
  return <SellerLoginView />;
}
