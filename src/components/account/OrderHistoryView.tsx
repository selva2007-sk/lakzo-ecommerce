"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useAccount } from "@/context/AccountContext";
import { formatINR } from "@/lib/format";
import type { OrderStatus } from "@/types/account";

const ORDER_STATUS_FILTERS: readonly ("All" | OrderStatus)[] = [
  "All",
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
  "Return Requested",
  "Returned",
];

function statusBadgeStyle(status: OrderStatus): string {
  switch (status) {
    case "Delivered":
    case "Confirmed":
      return "border-[#000000] bg-[#000000] text-[#FFFFFF]";
    case "Cancelled":
    case "Return Requested":
    case "Returned":
      return "border-[#D4D4D4] bg-[#F5F5F5] text-[#666666]";
    default:
      return "border-[#000000] bg-[#FFFFFF] text-[#000000]";
  }
}

export function OrderHistoryView() {
  const { orders } = useAccount();
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");

  const filteredOrders = useMemo(() => {
    if (statusFilter === "All") {
      return orders;
    }
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold uppercase tracking-[0.16em] text-[#000000]">
              Order History
            </h2>
            <p className="mt-1 text-xs text-[#666666]">
              Sample customer order records demonstrating all marketplace order
              statuses.
            </p>
          </div>
          <span className="border border-[#D4D4D4] bg-[#FAFAFA] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#666666]">
            Demo Order Data
          </span>
        </div>

        {/* Status Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter orders by status"
          className="mt-5 flex flex-wrap gap-2"
        >
          {ORDER_STATUS_FILTERS.map((status) => {
            const selected = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={selected}
                suppressHydrationWarning
                onClick={() => setStatusFilter(status)}
                className={`cursor-pointer border px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  selected
                    ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                    : "border-[#E5E5E5] bg-[#FFFFFF] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
            No orders match status &ldquo;{statusFilter}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setStatusFilter("All")}
            className="mt-4 cursor-pointer border border-[#000000] bg-[#FFFFFF] px-5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000]"
          >
            Show All Orders
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const totalUnits = order.items.reduce(
              (sum, item) => sum + item.quantity,
              0
            );
            return (
              <article
                key={order.id}
                className="border border-[#E5E5E5] bg-[#FFFFFF]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] bg-[#FAFAFA] px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                        Order ID
                      </span>
                      <span className="font-semibold text-[#000000]">
                        {order.id}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                        Order Date
                      </span>
                      <span className="text-[#000000]">{order.orderDate}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                        Payment ({order.paymentStatus})
                      </span>
                      <span className="text-[#000000]">
                        {order.paymentMethod}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                        Total ({totalUnits}{" "}
                        {totalUnits === 1 ? "qty" : "qty"})
                      </span>
                      <span className="font-semibold text-[#000000]">
                        {formatINR(order.totalInr)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] ${statusBadgeStyle(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="divide-y divide-[#E5E5E5] px-5">
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}-${item.productId}`}
                      className="flex items-center gap-4 py-4"
                    >
                      <div className="relative h-16 w-14 shrink-0 border border-[#E5E5E5] bg-[#F5F5F5]">
                        <Image
                          src={item.imageSrc}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                          {item.sellerName}
                        </p>
                        <Link
                          href={`/products/${item.slug}`}
                          className="mt-0.5 block truncate text-xs font-medium text-[#000000] hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-[11px] text-[#666666]">
                          Qty: {item.quantity}
                          {item.selectedVariant
                            ? ` · ${item.selectedVariant}`
                            : ""}
                          {item.selectedColor ? ` · ${item.selectedColor}` : ""}
                        </p>
                      </div>
                      <p className="text-xs font-semibold text-[#000000]">
                        {formatINR(item.priceInr * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E5] px-5 py-3.5">
                  <p className="text-[11px] text-[#666666]">
                    Ship to: {order.shippingRecipient} — {order.shippingSummary}
                  </p>
                  <Link
                    href={`/account/orders/${order.id}`}
                    className="border border-[#000000] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
                  >
                    View Order Details
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
