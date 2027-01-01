"use client";

import Link from "next/link";
import { useAccount } from "@/context/AccountContext";
import { OrderDetailView } from "./OrderDetailView";

export function AccountOrderDetailClient({ orderId }: { orderId: string }) {
  const { orders } = useAccount();
  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return (
      <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
          Order Not Found
        </p>
        <p className="mt-2 text-xs text-[#666666]">
          Order <span className="font-medium text-[#000000]">{orderId}</span>{" "}
          could not be located in this session.
        </p>
        <Link
          href="/account/orders"
          className="mt-5 inline-block border border-[#000000] bg-[#000000] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF]"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  return <OrderDetailView order={order} />;
}
