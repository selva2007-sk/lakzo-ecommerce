"use client";

import Image from "next/image";
import Link from "next/link";
import { formatINR } from "@/lib/format";
import type { CustomerOrder } from "@/types/account";
import { OrderProgressTracker } from "./OrderProgressTracker";

export function OrderDetailView({ order }: { order: CustomerOrder }) {
  const totalQuantity = order.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E5E5] bg-[#FFFFFF] p-6">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#666666]">
            Demo Order Summary
          </p>
          <h2 className="mt-1 text-xl font-bold uppercase tracking-[0.12em] text-[#000000]">
            Order {order.id}
          </h2>
          <p className="mt-1 text-xs text-[#666666]">
            Placed on {order.orderDate} · {totalQuantity}{" "}
            {totalQuantity === 1 ? "item" : "items"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="border border-[#000000] bg-[#000000] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF]">
            {order.status}
          </span>
          <Link
            href="/account/orders"
            className="border border-[#000000] bg-[#FFFFFF] px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] transition-colors hover:bg-[#F5F5F5]"
          >
            Back to Orders
          </Link>
        </div>
      </div>

      {/* Visual Order Progress Tracker */}
      <OrderProgressTracker status={order.status} />

      {/* Items */}
      <div className="border border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="border-b border-[#E5E5E5] px-6 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
            Items in This Order
          </h3>
        </div>
        <div className="divide-y divide-[#E5E5E5] px-6">
          {order.items.map((item) => (
            <div
              key={`${order.id}-${item.productId}-${item.selectedVariant ?? ""}`}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-16 shrink-0 border border-[#E5E5E5] bg-[#F5F5F5]">
                  <Image
                    src={item.imageSrc}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                    {item.sellerName}
                  </p>
                  <Link
                    href={`/products/${item.slug}`}
                    className="mt-1 block text-xs font-semibold text-[#000000] hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-xs text-[#666666]">
                    Quantity: {item.quantity}
                    {item.selectedVariant ? ` · ${item.selectedVariant}` : ""}
                    {item.selectedColor ? ` · ${item.selectedColor}` : ""}
                  </p>
                </div>
              </div>
              <p className="text-xs font-semibold text-[#000000]">
                {formatINR(item.priceInr * item.quantity)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Shipping & Payment Breakdown */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
            Delivery Details (Demo)
          </h3>
          <p className="mt-3 text-xs font-medium text-[#000000]">
            {order.shippingRecipient}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#666666]">
            {order.shippingSummary}
          </p>
          {order.deliveryOptionLabel ? (
            <p className="mt-2 text-[11px] text-[#666666]">
              {order.deliveryOptionLabel}
            </p>
          ) : null}
        </div>

        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
            Payment Summary (Demo)
          </h3>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between text-[#666666]">
              <span>Payment Method</span>
              <span className="text-[#000000]">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-[#666666]">
              <span>Payment Status</span>
              <span className="text-[#000000]">{order.paymentStatus}</span>
            </div>
            {order.couponCode ? (
              <div className="flex justify-between text-[#666666]">
                <span>Demo Coupon ({order.couponCode})</span>
                <span className="text-[#000000]">
                  -{formatINR(order.couponDiscountInr ?? 0)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-[#E5E5E5] pt-2 font-semibold text-[#000000]">
              <span>Order Total</span>
              <span>{formatINR(order.totalInr)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
