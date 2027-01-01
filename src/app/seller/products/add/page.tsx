import type { Metadata } from "next";
import { SellerProductForm } from "@/components/seller/SellerProductForm";

export const metadata: Metadata = {
  title: "Add Product — LAKZO Seller Central",
  description: "Create a new Fashion or Beauty listing with variants.",
};

export default function SellerAddProductPage() {
  return <SellerProductForm />;
}
