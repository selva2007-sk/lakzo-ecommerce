"use client";

import { useMemo, useState } from "react";
import { useSeller } from "@/context/SellerContext";
import { formatINR } from "@/lib/format";
import type { SellerOrderStatus } from "@/types/seller";

const ORDER_FILTERS: readonly ("All" | SellerOrderStatus)[] = [
  "All",
  "Pending Acceptance",
  "Accepted",
  "Processing",
  "Ready for Shipment",
  "Shipped",
  "Delivered",
  "Cancellation Requested",
  "Cancelled",
  "Return Requested",
  "Returned",
];

export function SellerOrdersView() {
  const { subOrders, updateSubOrderStatus } = useSeller();
  const [statusFilter, setStatusFilter] = useState<"All" | SellerOrderStatus>(
    "All"
  );
  const [search, setSearch] = useState("");
  const [trackingInputs, setTrackingInputs] = useState<
    Record<string, { carrier: string; number: string }>
  >({});
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [trackingError, setTrackingError] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subOrders.filter((order) => {
      if (statusFilter !== "All" && order.orderStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        order.subOrderId.toLowerCase().includes(q) ||
        order.parentOrderId.toLowerCase().includes(q) ||
        order.productName.toLowerCase().includes(q) ||
        order.sku.toLowerCase().includes(q)
      );
    });
  }, [subOrders, statusFilter, search]);

  const handleTransition = (
    subOrderId: string,
    nextStatus: SellerOrderStatus,
    message: string
  ) => {
    setTrackingError(null);
    updateSubOrderStatus(subOrderId, nextStatus);
    setActionMessage(message);
  };

  const handleShipWithTracking = (subOrderId: string) => {
    const current = trackingInputs[subOrderId] ?? {
      carrier: "LAKZO Express Logistics (Demo)",
      number: "",
    };
    if (!current.number.trim() || current.number.trim().length < 5) {
      setTrackingError(
        `Enter a valid shipment tracking reference (min 5 characters) for ${subOrderId}.`
      );
      return;
    }
    setTrackingError(null);
    updateSubOrderStatus(subOrderId, "Shipped", {
      carrier: current.carrier.trim() || "LAKZO Express Logistics (Demo)",
      number: current.number.trim().toUpperCase(),
    });
    setActionMessage(
      `Sub-order ${subOrderId} marked Shipped with demo tracking ${current.number.trim().toUpperCase()}.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 text-xs leading-relaxed text-[#666666]">
        <strong className="text-[#000000]">Multi-Vendor Sub-Order View:</strong>{" "}
        Customer orders spanning multiple brands automatically split into
        seller-specific sub-orders. Delivery recipient names and addresses are
        masked for customer privacy in this frontend demo.
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col justify-between gap-4 border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center">
        <input
          type="search"
          aria-label="Search seller sub-orders"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Sub-Order ID, Parent Order ID, or SKU..."
          className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] sm:max-w-sm"
        />

        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "All" | SellerOrderStatus)
          }
          className="border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000]"
        >
          {ORDER_FILTERS.map((status) => (
            <option key={status} value={status}>
              {status === "All" ? "All Sub-Orders" : status}
            </option>
          ))}
        </select>
      </div>

      {trackingError ? (
        <p
          role="alert"
          className="border border-[#000000] bg-[#FAFAFA] px-4 py-3 text-xs text-[#000000]"
        >
          {trackingError}
        </p>
      ) : null}

      {actionMessage ? (
        <div
          role="status"
          className="border border-[#000000] bg-[#FAFAFA] px-4 py-3 text-xs text-[#000000]"
        >
          {actionMessage}
        </div>
      ) : null}

      {filteredOrders.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-8 text-center text-xs text-[#666666]">
          No seller sub-orders match your current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const draftTracking = trackingInputs[order.subOrderId] ?? {
              carrier: "LAKZO Express Logistics (Demo)",
              number: "",
            };

            return (
              <article
                key={order.subOrderId}
                className="border border-[#E5E5E5] bg-[#FFFFFF] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#000000]">
                        {order.subOrderId}
                      </h2>
                      <span className="text-[11px] text-[#666666]">
                        Parent: {order.parentOrderId}
                      </span>
                      {order.isMultiSellerOrder ? (
                        <span className="border border-[#E5E5E5] bg-[#FAFAFA] px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#000000]">
                          Multi-Seller Order (+{order.otherSellersCount} other vendor)
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-[11px] text-[#666666]">
                      Ordered {order.orderDate} · {order.paymentMethodLabel} ·{" "}
                      {order.paymentStatus}
                    </p>
                  </div>

                  <span className="border border-[#000000] bg-[#FFFFFF] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#000000]">
                    {order.orderStatus}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 text-xs md:grid-cols-12">
                  <div className="md:col-span-5">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                      Product &amp; Variant
                    </p>
                    <p className="mt-1 font-semibold text-[#000000]">
                      {order.productName}
                    </p>
                    <p className="mt-0.5 text-[#666666]">
                      {order.variantSummary} · SKU: {order.sku} · Qty:{" "}
                      {order.quantity}
                    </p>
                    <p className="mt-1 font-semibold text-[#000000]">
                      Subtotal: {formatINR(order.grossTotalInr)}
                    </p>
                  </div>

                  <div className="md:col-span-4">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                      Protected Customer Delivery Info (Demo)
                    </p>
                    <p className="mt-1 font-medium text-[#000000]">
                      Recipient: {order.maskedRecipientName}
                    </p>
                    <p className="mt-0.5 text-[#666666]">
                      {order.deliveryAreaLabel}
                    </p>
                    {order.trackingNumber ? (
                      <p className="mt-1 text-[11px] font-medium text-[#000000]">
                        Tracking: {order.trackingCarrier} ·{" "}
                        {order.trackingNumber}
                      </p>
                    ) : null}
                    {order.customerRequestReason ? (
                      <p className="mt-1 border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[11px] text-[#000000]">
                        Note: {order.customerRequestReason}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col items-start justify-end gap-2 md:col-span-3 md:items-end">
                    {order.orderStatus === "Pending Acceptance" ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleTransition(
                            order.subOrderId,
                            "Accepted",
                            `Accepted sub-order ${order.subOrderId}.`
                          )
                        }
                        className="cursor-pointer border border-[#000000] bg-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
                      >
                        Accept Order
                      </button>
                    ) : null}

                    {order.orderStatus === "Accepted" ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleTransition(
                            order.subOrderId,
                            "Processing",
                            `Moved ${order.subOrderId} to Processing.`
                          )
                        }
                        className="cursor-pointer border border-[#000000] bg-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
                      >
                        Mark Processing
                      </button>
                    ) : null}

                    {order.orderStatus === "Processing" ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleTransition(
                            order.subOrderId,
                            "Ready for Shipment",
                            `Marked ${order.subOrderId} Ready for Shipment.`
                          )
                        }
                        className="cursor-pointer border border-[#000000] bg-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
                      >
                        Ready for Shipment
                      </button>
                    ) : null}

                    {order.orderStatus === "Shipped" ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleTransition(
                            order.subOrderId,
                            "Delivered",
                            `Marked ${order.subOrderId} as Delivered (Demo).`
                          )
                        }
                        className="cursor-pointer border border-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                      >
                        Mark Delivered (Demo)
                      </button>
                    ) : null}

                    {order.orderStatus === "Cancellation Requested" ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleTransition(
                              order.subOrderId,
                              "Cancelled",
                              `Approved cancellation request for ${order.subOrderId}.`
                            )
                          }
                          className="cursor-pointer border border-[#000000] bg-[#000000] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
                        >
                          Approve Cancellation
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleTransition(
                              order.subOrderId,
                              "Processing",
                              `Retained ${order.subOrderId} in Processing.`
                            )
                          }
                          className="cursor-pointer border border-[#E5E5E5] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                        >
                          Keep Processing
                        </button>
                      </div>
                    ) : null}

                    {order.orderStatus === "Return Requested" ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleTransition(
                              order.subOrderId,
                              "Returned",
                              `Approved return for ${order.subOrderId} (demo refund updated).`
                            )
                          }
                          className="cursor-pointer border border-[#000000] bg-[#000000] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]"
                        >
                          Approve Return
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleTransition(
                              order.subOrderId,
                              "Delivered",
                              `Marked return inquiry resolved on ${order.subOrderId}.`
                            )
                          }
                          className="cursor-pointer border border-[#E5E5E5] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                        >
                          Close Request
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>

                {order.orderStatus === "Ready for Shipment" ? (
                  <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-[#E5E5E5] pt-4">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`carrier-${order.subOrderId}`}
                        className="text-[10px] uppercase tracking-[0.14em] text-[#666666]"
                      >
                        Courier Partner
                      </label>
                      <input
                        id={`carrier-${order.subOrderId}`}
                        type="text"
                        value={draftTracking.carrier}
                        onChange={(e) =>
                          setTrackingInputs((prev) => ({
                            ...prev,
                            [order.subOrderId]: {
                              ...draftTracking,
                              carrier: e.target.value,
                            },
                          }))
                        }
                        className="border border-[#D4D4D4] px-3 py-2 text-xs text-[#000000]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`trk-${order.subOrderId}`}
                        className="text-[10px] uppercase tracking-[0.14em] text-[#666666]"
                      >
                        Tracking ID
                      </label>
                      <input
                        id={`trk-${order.subOrderId}`}
                        type="text"
                        value={draftTracking.number}
                        onChange={(e) =>
                          setTrackingInputs((prev) => ({
                            ...prev,
                            [order.subOrderId]: {
                              ...draftTracking,
                              number: e.target.value,
                            },
                          }))
                        }
                        placeholder="LKZTRK99201"
                        className="border border-[#D4D4D4] px-3 py-2 text-xs uppercase text-[#000000]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleShipWithTracking(order.subOrderId)}
                      className="cursor-pointer border border-[#000000] bg-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
                    >
                      Add Tracking &amp; Ship
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
