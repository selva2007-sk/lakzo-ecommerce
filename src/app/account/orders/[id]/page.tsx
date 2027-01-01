import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountOrderDetailClient } from "@/components/account/AccountOrderDetailClient";
import { SAMPLE_CUSTOMER_ORDERS } from "@/data/account";

export function generateStaticParams() {
  return SAMPLE_CUSTOMER_ORDERS.map((order) => ({
    id: order.id,
  }));
}

export const metadata: Metadata = {
  title: "Order Details — LAKZO",
  description: "Demo order status, delivery details, and summary on LAKZO.",
};

async function AccountOrderDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AccountOrderDetailClient orderId={id} />;
}

export default function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <AccountOrderDetailLoader params={params} />
    </Suspense>
  );
}
