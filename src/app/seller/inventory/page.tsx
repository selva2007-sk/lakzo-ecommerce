import type { Metadata } from "next";
import { SellerInventoryView } from "@/components/seller/SellerInventoryView";

export const metadata: Metadata = {
  title: "Inventory Management — LAKZO Seller Central",
  description: "Monitor variant stock levels and update inventory.",
};

export default function SellerInventoryPage() {
  return <SellerInventoryView />;
}
