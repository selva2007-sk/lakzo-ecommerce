"use client";

import type { OrderStatus } from "@/types/account";

const PROGRESS_TRACK: readonly OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

export function OrderProgressTracker({ status }: { status: OrderStatus }) {
  const isException =
    status === "Cancelled" ||
    status === "Return Requested" ||
    status === "Returned";

  const activeIndex = PROGRESS_TRACK.indexOf(status);

  return (
    <div
      aria-label="Order progress tracker"
      className="border border-[#E5E5E5] bg-[#FFFFFF] p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
          Order Progress
        </h3>
        <span className="border border-[#000000] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#000000]">
          {status}
        </span>
      </div>

      {isException ? (
        <div className="mt-4 border border-[#000000] bg-[#FAFAFA] p-4 text-xs text-[#000000]">
          <p className="font-semibold uppercase tracking-[0.14em]">
            Status: {status}
          </p>
          <p className="mt-1 text-[#666666]">
            {status === "Cancelled"
              ? "This demo order was cancelled prior to fulfillment."
              : status === "Return Requested"
                ? "A return pickup request is logged in this demo record."
                : "This demo order has completed the return lifecycle."}
          </p>
        </div>
      ) : null}

      <ol className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {PROGRESS_TRACK.map((stepStatus, idx) => {
          const isCompletedOrCurrent = !isException && activeIndex >= idx;
          const isCurrent = !isException && activeIndex === idx;

          return (
            <li
              key={stepStatus}
              aria-current={isCurrent ? "step" : undefined}
              className={`border px-3 py-2.5 text-[10px] uppercase tracking-[0.14em] ${
                isCurrent
                  ? "border-[#000000] bg-[#000000] font-semibold text-[#FFFFFF]"
                  : isCompletedOrCurrent
                    ? "border-[#000000] bg-[#FAFAFA] font-medium text-[#000000]"
                    : "border-[#E5E5E5] bg-[#FFFFFF] text-[#666666]"
              }`}
            >
              <span className="block text-[9px] opacity-75">
                {idx + 1}. {isCompletedOrCurrent ? "Reached" : "Pending"}
              </span>
              <span className="mt-0.5 block">{stepStatus}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
