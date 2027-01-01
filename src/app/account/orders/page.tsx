import type { Metadata } from "next";
import { OrderHistoryView } from "@/components/account/OrderHistoryView";

export const metadata: Metadata = {
  title: "Order History — LAKZO",
  description: "View your LAKZO sample order history and order statuses.",
};

export default function AccountOrdersPage() {
  return <OrderHistoryView />;
}
