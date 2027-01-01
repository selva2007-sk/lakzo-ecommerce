"use client";

import Link from "next/link";
import { useSeller } from "@/context/SellerContext";
import { SAMPLE_SALES_OVERVIEW } from "@/data/seller";
import { formatINR } from "@/lib/format";
import { calculateSellerEarnings } from "@/lib/sellerValidation";

export function SellerDashboardView() {
  const {
    products,
    subOrders,
    payouts,
    notifications,
    commissionConfig,
    settings,
    verificationStatus,
    markNotificationRead,
  } = useSeller();

  const earnings = calculateSellerEarnings(subOrders, payouts, commissionConfig);

  const pendingOrdersCount = subOrders.filter((o) =>
    [
      "Pending Acceptance",
      "Accepted",
      "Processing",
      "Ready for Shipment",
    ].includes(o.orderStatus)
  ).length;

  const availableStockTotal = products.reduce(
    (sum, p) => sum + Math.max(0, p.stockQuantity),
    0
  );

  const topSellingProducts = [...products]
    .sort((a, b) => b.unitsSoldDemo - a.unitsSoldDemo)
    .slice(0, 4);

  const lowStockProducts = products.filter(
    (p) => p.stockQuantity <= settings.lowStockThreshold
  );

  const maxChartSales = Math.max(
    ...SAMPLE_SALES_OVERVIEW.map((d) => d.salesInr),
    1
  );

  const summaryCards = [
    {
      label: "Total Products",
      value: String(products.length),
      hint: `${products.filter((p) => p.approvalStatus === "Approved").length} approved`,
      href: "/seller/products",
    },
    {
      label: "Total Orders",
      value: String(subOrders.length),
      hint: "Seller sub-orders (demo)",
      href: "/seller/orders",
    },
    {
      label: "Total Sales",
      value: formatINR(earnings.grossSalesInr),
      hint: "Gross demo sales",
      href: "/seller/earnings",
    },
    {
      label: "Pending Orders",
      value: String(pendingOrdersCount),
      hint: "Requires seller action",
      href: "/seller/orders",
    },
    {
      label: "Available Stock",
      value: `${availableStockTotal} units`,
      hint: `${lowStockProducts.length} low-stock alerts`,
      href: "/seller/inventory",
    },
    {
      label: "Pending Payouts",
      value: formatINR(earnings.pendingPayoutsInr),
      hint: `KYC: ${verificationStatus}`,
      href: "/seller/payouts",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Sample Data Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 text-xs text-[#666666]">
        <p>
          Showing <strong className="text-[#000000]">clearly labelled sample seller metrics</strong>{" "}
          for layout and workflow verification until connected to live marketplace APIs.
        </p>
        <Link
          href="/seller/onboarding"
          className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#000000] underline underline-offset-4"
        >
          Manage KYC Onboarding
        </Link>
      </div>

      {/* 6 Summary Cards */}
      <section aria-label="Seller summary metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summaryCards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className="group border border-[#E5E5E5] bg-[#FFFFFF] p-5 transition-colors hover:border-[#000000]"
            >
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#666666]">
                {card.label}
              </p>
              <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#000000]">
                {card.value}
              </p>
              <p className="mt-1.5 text-[11px] text-[#666666] group-hover:text-[#000000]">
                {card.hint}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Sales Overview Chart + Recent Notifications */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-label="Sales overview chart"
          className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
                Sales Overview (Sample Weekly Trend)
              </h2>
              <p className="mt-1 text-[11px] text-[#666666]">
                Monochrome performance snapshot across the last 6 demo cycles.
              </p>
            </div>
            <span className="border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#666666]">
              Demo Data
            </span>
          </div>

          <div className="mt-6 grid grid-cols-6 items-end gap-2 sm:gap-4">
            {SAMPLE_SALES_OVERVIEW.map((point) => {
              const heightPercent = Math.max(
                14,
                Math.round((point.salesInr / maxChartSales) * 100)
              );
              return (
                <div
                  key={point.period}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="text-[10px] font-medium text-[#000000]">
                    {formatINR(point.salesInr)}
                  </span>
                  <div className="flex h-36 w-full items-end border border-[#E5E5E5] bg-[#FAFAFA] p-1">
                    <div
                      className="w-full bg-[#000000] transition-all"
                      style={{ height: `${heightPercent}%` }}
                      title={`${point.period}: ${formatINR(point.salesInr)} (${point.ordersCount} orders)`}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#000000]">
                      {point.period}
                    </p>
                    <p className="text-[10px] text-[#666666]">
                      {point.ordersCount} ord
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section
          aria-label="Recent seller notifications"
          className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
              Recent Notifications
            </h2>
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
              {notifications.filter((n) => !n.read).length} unread
            </span>
          </div>

          <ul className="mt-4 divide-y divide-[#E5E5E5]">
            {notifications.map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="border border-[#E5E5E5] bg-[#FAFAFA] px-1.5 py-0.5 text-[9px] uppercase tracking-[0.14em] text-[#000000]">
                        {item.category}
                      </span>
                      <span className="text-[10px] text-[#666666]">
                        {item.timestamp}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-xs ${
                        item.read
                          ? "font-medium text-[#666666]"
                          : "font-semibold text-[#000000]"
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#666666]">
                      {item.detail}
                    </p>
                  </div>
                  {!item.read ? (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(item.id)}
                      className="shrink-0 cursor-pointer text-[10px] uppercase tracking-[0.14em] text-[#000000] underline underline-offset-4"
                    >
                      Mark Read
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recent Orders + Top Selling & Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-label="Recent seller sub-orders"
          className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
              Recent Sub-Orders
            </h2>
            <Link
              href="/seller/orders"
              className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] underline underline-offset-4"
            >
              View All Orders
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E5E5] text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                  <th className="py-2.5 pr-3">Sub-Order</th>
                  <th className="py-2.5 pr-3">Product</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {subOrders.slice(0, 5).map((order) => (
                  <tr key={order.subOrderId}>
                    <td className="py-3 pr-3 font-medium text-[#000000]">
                      <div>{order.subOrderId}</div>
                      <div className="text-[10px] text-[#666666]">
                        {order.orderDate}
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-medium text-[#000000]">
                        {order.productName}
                      </div>
                      <div className="text-[11px] text-[#666666]">
                        Qty {order.quantity} · {order.variantSummary}
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-semibold text-[#000000]">
                      {formatINR(order.grossTotalInr)}
                    </td>
                    <td className="py-3">
                      <span className="inline-block border border-[#E5E5E5] bg-[#FAFAFA] px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#000000]">
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-6 lg:col-span-5">
          <section
            aria-label="Top selling products"
            className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
                Top-Selling Products (Demo)
              </h2>
              <Link
                href="/seller/products"
                className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] underline underline-offset-4"
              >
                All Products
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-[#E5E5E5]">
              {topSellingProducts.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#000000]">
                      {product.name}
                    </p>
                    <p className="text-[11px] text-[#666666]">
                      {product.unitsSoldDemo} demo units · {formatINR(product.sellingPriceInr)}
                    </p>
                  </div>
                  <Link
                    href={`/seller/products/${product.id}/edit`}
                    className="shrink-0 text-[10px] uppercase tracking-[0.14em] text-[#000000] underline underline-offset-4"
                  >
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-label="Low stock alerts"
            className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
                Low-Stock Products (&le; {settings.lowStockThreshold})
              </h2>
              <Link
                href="/seller/inventory"
                className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] underline underline-offset-4"
              >
                Update Stock
              </Link>
            </div>

            {lowStockProducts.length === 0 ? (
              <p className="mt-4 text-xs text-[#666666]">
                All listed products are above your low-stock threshold.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E5E5E5]">
                {lowStockProducts.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#000000]">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-[#666666]">
                        SKU: {product.sku}
                      </p>
                    </div>
                    <span className="shrink-0 border border-[#000000] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#000000]">
                      {product.stockQuantity} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
