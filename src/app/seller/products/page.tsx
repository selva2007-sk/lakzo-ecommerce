import type { Metadata } from "next";
import { SellerProductsListView } from "@/components/seller/SellerProductsListView";

export const metadata: Metadata = {
  title: "Products — LAKZO Seller Central",
  description: "Manage Fashion and Beauty catalog listings on LAKZO.",
};

export default function SellerProductsPage() {
  return <SellerProductsListView />;
}
