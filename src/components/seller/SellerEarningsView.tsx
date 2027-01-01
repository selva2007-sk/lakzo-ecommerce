"use client";

import Link from "next/link";
import { useSeller } from "@/context/SellerContext";
import { formatINR } from "@/lib/format";
import { calculateSellerEarnings } from "@/lib/sellerValidation";

export function SellerEarningsView() {
  const { subOrders, payouts, commissionConfig, updateCommissionConfig } =
    useSeller();

  const summary = calculateSellerEarnings(
    subOrders,
    payouts,
    commissionConfig
  );

  const metricCards = [
    { label: "Gross Sales", value: formatINR(summary.grossSalesInr) },
    {
      label: "Marketplace Commission (Demo)",
      value: `-${formatINR(summary.marketplaceCommissionInr)}`,
    },
    {
      label: "Refund Deductions",
      value: `-${formatINR(summary.refundDeductionsInr)}`,
    },
    { label: "Net Earnings", value: formatINR(summary.netEarningsInr) },
    { label: "Available Balance", value: formatINR(summary.availableBalanceInr) },
    { label: "Pending Balance", value: formatINR(summary.pendingPayoutsInr) },
    { label: "Total Paid", value: formatINR(summary.totalPaidInr) },
  ];

  return (
    <div className="space-y-8">
      <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs leading-relaxed text-[#666666]">
        <strong className="text-[#000000]">
          Configurable Demo Commission Schedule:
        </strong>{" "}
        {commissionConfig.policyLabel}. Commercial terms are finalized via signed
        marketplace agreements in production.
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metricCards.map((card) => (
          <div
            key={card.label}
            className="border border-[#E5E5E5] bg-[#FFFFFF] p-5"
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#666666]">
              {card.label}
            </p>
            <p className="mt-2 text-xl font-bold text-[#000000]">
              {card.value}
            </p>
          </div>
        ))}
        <Link
          href="/seller/payouts"
          className="flex flex-col justify-between border border-[#000000] bg-[#000000] p-5 text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
        >
          <span className="text-[10px] uppercase tracking-[0.18em]">
            Settlements
          </span>
          <span className="mt-2 text-xs font-semibold uppercase tracking-[0.16em]">
            View Payout History &rarr;
          </span>
        </Link>
      </div>

      {/* Configurable Demo Commission Simulator */}
      <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6">
        <h2 className="border-b border-[#E5E5E5] pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
          Sample Commission Rate Configuration (Demo Preview)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="comm-fashion"
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
            >
              Fashion Demo Rate (%)
            </label>
            <input
              id="comm-fashion"
              type="number"
              min={0}
              max={40}
              value={commissionConfig.fashionRatePercent}
              onChange={(e) =>
                updateCommissionConfig({
                  ...commissionConfig,
                  fashionRatePercent: Number(e.target.value) || 0,
                })
              }
              className="w-36 border border-[#D4D4D4] px-3 py-2 text-xs text-[#000000]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="comm-beauty"
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
            >
              Beauty Demo Rate (%)
            </label>
            <input
              id="comm-beauty"
              type="number"
              min={0}
              max={40}
              value={commissionConfig.beautyRatePercent}
              onChange={(e) =>
                updateCommissionConfig({
                  ...commissionConfig,
                  beautyRatePercent: Number(e.target.value) || 0,
                })
              }
              className="w-36 border border-[#D4D4D4] px-3 py-2 text-xs text-[#000000]"
            />
          </div>
        </div>
      </section>

      {/* Sub-Order Earnings Breakdown */}
      <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6">
        <h2 className="border-b border-[#E5E5E5] pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
          Sub-Order Earnings Ledger (Demo)
        </h2>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E5E5] text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                <th className="py-2.5 pr-3">Sub-Order</th>
                <th className="py-2.5 pr-3">Category</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 pr-3">Gross Sales</th>
                <th className="py-2.5 pr-3">Commission / Refund</th>
                <th className="py-2.5 text-right">Net Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5]">
              {subOrders.map((order) => {
                const isCancelled = order.orderStatus === "Cancelled";
                const isReturned =
                  order.orderStatus === "Returned" ||
                  order.paymentStatus === "Refunded (Demo)";
                const rate =
                  order.category === "beauty"
                    ? commissionConfig.beautyRatePercent
                    : commissionConfig.fashionRatePercent;
                const commission =
                  isCancelled || isReturned
                    ? 0
                    : Math.round((order.grossTotalInr * rate) / 100);
                const net = isCancelled
                  ? 0
                  : isReturned
                    ? 0
                    : order.grossTotalInr - commission;

                return (
                  <tr key={order.subOrderId}>
                    <td className="py-3 pr-3 font-medium text-[#000000]">
                      <div>{order.subOrderId}</div>
                      <div className="text-[10px] text-[#666666]">
                        {order.orderDate}
                      </div>
                    </td>
                    <td className="py-3 pr-3 uppercase text-[#666666]">
                      {order.category} ({rate}%)
                    </td>
                    <td className="py-3 pr-3 text-[#000000]">
                      {order.orderStatus}
                    </td>
                    <td className="py-3 pr-3 text-[#000000]">
                      {isCancelled ? formatINR(0) : formatINR(order.grossTotalInr)}
                    </td>
                    <td className="py-3 pr-3 text-[#666666]">
                      {isCancelled
                        ? "Excluded (Cancelled)"
                        : isReturned
                          ? `-${formatINR(order.grossTotalInr)} (Refund)`
                          : `-${formatINR(commission)}`}
                    </td>
                    <td className="py-3 text-right font-semibold text-[#000000]">
                      {formatINR(net)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
