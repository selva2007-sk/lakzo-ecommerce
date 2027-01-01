"use client";

import Image from "next/image";
import Link from "next/link";
import { useAccount } from "@/context/AccountContext";
import { formatINR } from "@/lib/format";
import { CheckoutProgress } from "./CheckoutProgress";

export function OrderSuccessView({ orderId }: { orderId: string }) {
  const { orders } = useAccount();
  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return (
      <section className="w-full bg-[#FFFFFF] text-[#000000]">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
            Demo Order Lookup
          </p>
          <h1 className="mt-2 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000]">
            Order Record Not Found
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-[#666666]">
            We could not locate demo order <span className="font-medium text-[#000000]">{orderId}</span> in this browser session.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/account/orders"
              className="border border-[#000000] bg-[#000000] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF]"
            >
              View Order History
            </Link>
            <Link
              href="/fashion"
              className="border border-[#000000] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full bg-[#FFFFFF] text-[#000000]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
        <CheckoutProgress currentStep={5} />

        <div className="mt-8 border border-[#000000] bg-[#FAFAFA] p-6 sm:p-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#666666]">
            Demo Order Confirmation · Not a Real Purchase
          </p>
          <h1 className="mt-2 text-2xl font-bold uppercase tracking-[0.12em] text-[#000000] sm:text-3xl">
            Thank You — Demo Order Recorded
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#666666] sm:text-sm">
            Your frontend demo order{" "}
            <span className="font-semibold text-[#000000]">{order.id}</span> has
            been saved locally. No real payment or shipment was initiated.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/account/orders/${order.id}`}
              className="border border-[#000000] bg-[#000000] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              View Order
            </Link>
            <Link
              href="/fashion"
              className="border border-[#000000] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Delivery Address & Payment Method */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 text-xs">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
              Delivery Address
            </h2>
            <p className="mt-3 font-medium text-[#000000]">
              {order.shippingRecipient}
            </p>
            <p className="mt-1 leading-relaxed text-[#666666]">
              {order.shippingSummary}
            </p>
            {order.deliveryAddress?.mobile ? (
              <p className="mt-1 text-[#666666]">
                Mobile: +91 {order.deliveryAddress.mobile}
              </p>
            ) : null}
          </div>

          <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 text-xs">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
              Payment &amp; Status (Demo)
            </h2>
            <p className="mt-3 font-medium text-[#000000]">
              {order.paymentMethod}
            </p>
            <p className="mt-1 text-[#666666]">
              Payment Status: {order.paymentStatus}
            </p>
            <p className="mt-1 text-[#666666]">Order Status: {order.status}</p>
          </div>
        </div>

        {/* Order Summary */}
        <div className="mt-6 border border-[#E5E5E5] bg-[#FFFFFF]">
          <div className="border-b border-[#E5E5E5] px-6 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
              Order Summary
            </h2>
          </div>

          <ul className="divide-y divide-[#E5E5E5] px-6">
            {order.items.map((item) => (
              <li
                key={`${order.id}-${item.productId}-${item.selectedVariant ?? ""}`}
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
                <div className="min-w-0 flex-1 text-xs">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                    {item.sellerName}
                  </p>
                  <p className="mt-0.5 font-medium text-[#000000]">
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-[#666666]">
                    Qty: {item.quantity}
                    {item.selectedVariant ? ` · ${item.selectedVariant}` : ""}
                    {item.selectedColor ? ` · ${item.selectedColor}` : ""}
                  </p>
                </div>
                <p className="text-xs font-semibold text-[#000000]">
                  {formatINR(item.priceInr * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="border-t border-[#E5E5E5] bg-[#FAFAFA] px-6 py-4 text-xs">
            <div className="flex justify-between font-bold text-[#000000]">
              <span className="uppercase tracking-[0.14em]">
                Total (Demo)
              </span>
              <span>{formatINR(order.totalInr)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
