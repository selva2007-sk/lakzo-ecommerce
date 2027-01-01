"use client";

import { useMemo, useState } from "react";
import { useSeller } from "@/context/SellerContext";
import { formatINR } from "@/lib/format";
import { calculateSellerEarnings } from "@/lib/sellerValidation";
import type { SellerPayoutStatus } from "@/types/seller";

const PAYOUT_STATUS_FILTERS: readonly ("All" | SellerPayoutStatus)[] = [
  "All",
  "Pending",
  "Processing",
  "Paid",
  "Failed",
];

export function SellerPayoutsView() {
  const { subOrders, payouts, commissionConfig } = useSeller();
  const [statusFilter, setStatusFilter] = useState<"All" | SellerPayoutStatus>(
    "All"
  );

  const earnings = calculateSellerEarnings(
    subOrders,
    payouts,
    commissionConfig
  );

  const visiblePayouts = useMemo(() => {
    if (statusFilter === "All") return payouts;
    return payouts.filter((p) => p.status === statusFilter);
  }, [payouts, statusFilter]);

  return (
    <div className="space-y-8">
      <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs leading-relaxed text-[#666666]">
        <strong className="text-[#000000]">
          Bank Security &amp; Settlement Notice:
        </strong>{" "}
        Real bank account numbers, IFSC credentials, and live transfer triggers
        are intentionally omitted in this frontend phase and are not stored in
        localStorage.
      </div>

      {/* Balance Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
            Available Balance (Demo)
          </p>
          <p className="mt-2 text-xl font-bold text-[#000000]">
            {formatINR(earnings.availableBalanceInr)}
          </p>
        </div>
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
            Pending / Processing
          </p>
          <p className="mt-2 text-xl font-bold text-[#000000]">
            {formatINR(earnings.pendingPayoutsInr)}
          </p>
        </div>
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
            Total Paid (Demo)
          </p>
          <p className="mt-2 text-xl font-bold text-[#000000]">
            {formatINR(earnings.totalPaidInr)}
          </p>
        </div>
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
            Settlement Destination
          </p>
          <p className="mt-2 text-xs font-semibold text-[#000000]">
            Demo Bank Account •••• 4092
          </p>
          <p className="mt-1 text-[10px] text-[#666666]">
            Managed via verified backend KYC
          </p>
        </div>
      </div>

      {/* Payout History Table */}
      <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
            Payout History (Sample Data)
          </h2>

          <select
            aria-label="Filter payouts by status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "All" | SellerPayoutStatus)
            }
            className="border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-xs text-[#000000]"
          >
            {PAYOUT_STATUS_FILTERS.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All Statuses" : status}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E5E5] text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                <th className="py-2.5 pr-3">Payout ID</th>
                <th className="py-2.5 pr-3">Cycle</th>
                <th className="py-2.5 pr-3">Date</th>
                <th className="py-2.5 pr-3">Amount</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5">Payment Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5]">
              {visiblePayouts.map((payout) => (
                <tr key={payout.id}>
                  <td className="py-3.5 pr-3 font-semibold text-[#000000]">
                    {payout.id}
                  </td>
                  <td className="py-3.5 pr-3 text-[#666666]">
                    {payout.cycleLabel}
                  </td>
                  <td className="py-3.5 pr-3 text-[#000000]">{payout.date}</td>
                  <td className="py-3.5 pr-3 font-semibold text-[#000000]">
                    {formatINR(payout.amountInr)}
                  </td>
                  <td className="py-3.5 pr-3">
                    <span
                      className={`inline-block border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                        payout.status === "Paid"
                          ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                          : payout.status === "Failed"
                            ? "border-[#000000] bg-[#FFFFFF] text-[#000000]"
                            : "border-[#E5E5E5] bg-[#FAFAFA] text-[#000000]"
                      }`}
                    >
                      {payout.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-[#666666]">
                    {payout.paymentReference ?? "Awaiting settlement run"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
