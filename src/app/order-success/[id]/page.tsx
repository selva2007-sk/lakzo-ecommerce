import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderSuccessView } from "@/components/checkout/OrderSuccessView";
import { SAMPLE_CUSTOMER_ORDERS } from "@/data/account";

export function generateStaticParams() {
  return SAMPLE_CUSTOMER_ORDERS.map((order) => ({
    id: order.id,
  }));
}

export const metadata: Metadata = {
  title: "Order Confirmation — LAKZO",
  description: "Demo order confirmation summary on LAKZO.",
};

async function OrderSuccessLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderSuccessView orderId={id} />;
}

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <OrderSuccessLoader params={params} />
    </Suspense>
  );
}
