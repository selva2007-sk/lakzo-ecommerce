"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { useAccount } from "@/context/AccountContext";
import { useStorefront } from "@/context/StorefrontContext";
import { formatINR } from "@/lib/format";

export function AccountDashboardView() {
  const { profile, addresses, orders } = useAccount();
  const { wishlistIds, totalCartCount, setActiveDrawer } = useStorefront();

  const defaultAddress =
    addresses.find((addr) => addr.isDefault) ?? addresses[0];
  const recentOrders = orders.slice(0, 3);

  return (
    <div className="space-y-10">
      {/* Welcome Banner */}
      <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#666666]">
          Welcome Back
        </p>
        <h2 className="mt-2 text-xl font-bold uppercase tracking-[0.1em] text-[#000000] sm:text-2xl">
          Hello, {profile.fullName}
        </h2>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#666666]">
          Manage your personal details, saved delivery addresses, recent sample
          orders, and security preferences from your LAKZO account overview.
        </p>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-5">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#666666]">
              Profile Summary
            </p>
            <p className="mt-2 truncate text-sm font-semibold text-[#000000]">
              {profile.fullName}
            </p>
            <p className="mt-1 truncate text-xs text-[#666666]">
              {profile.email}
            </p>
            <p className="mt-0.5 text-xs text-[#666666]">+91 {profile.mobile}</p>
          </div>
          <Link
            href="/account/profile"
            className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] underline underline-offset-4 hover:opacity-70"
          >
            <span>Edit Profile</span>
            <ArrowRightIcon className="h-3 w-3" />
          </Link>
        </div>

        <div className="flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-5">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#666666]">
              Saved Addresses
            </p>
            <p className="mt-2 text-2xl font-bold text-[#000000]">
              {addresses.length}
            </p>
            <p className="mt-1 truncate text-xs text-[#666666]">
              {defaultAddress
                ? `Default: ${defaultAddress.city} ${defaultAddress.pinCode}`
                : "No saved address"}
            </p>
          </div>
          <Link
            href="/account/addresses"
            className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] underline underline-offset-4 hover:opacity-70"
          >
            <span>Manage Addresses</span>
            <ArrowRightIcon className="h-3 w-3" />
          </Link>
        </div>

        <div className="flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-5">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#666666]">
              Wishlist Items
            </p>
            <p className="mt-2 text-2xl font-bold text-[#000000]">
              {wishlistIds.length}
            </p>
            <p className="mt-1 text-xs text-[#666666]">
              {totalCartCount} {totalCartCount === 1 ? "item" : "items"} in bag
            </p>
          </div>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setActiveDrawer("wishlist")}
            className="mt-4 inline-flex w-fit cursor-pointer items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] underline underline-offset-4 hover:opacity-70"
          >
            <span>Open Wishlist</span>
            <ArrowRightIcon className="h-3 w-3" />
          </button>
        </div>

        <div className="flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-5">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#666666]">
              Recent Orders (Demo)
            </p>
            <p className="mt-2 text-2xl font-bold text-[#000000]">
              {orders.length}
            </p>
            <p className="mt-1 text-xs text-[#666666]">
              {orders[0] ? `Latest: ${orders[0].status}` : "No orders"}
            </p>
          </div>
          <Link
            href="/account/orders"
            className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] underline underline-offset-4 hover:opacity-70"
          >
            <span>View All Orders</span>
            <ArrowRightIcon className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Recent Orders Preview */}
      <div className="border border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] px-5 py-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
              Recent Orders (Sample Demo Data)
            </h3>
          </div>
          <Link
            href="/account/orders"
            className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000] underline underline-offset-4 hover:opacity-75"
          >
            View All
          </Link>
        </div>

        <div className="divide-y divide-[#E5E5E5]">
          {recentOrders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#000000]">
                    {order.id}
                  </span>
                  <span className="border border-[#000000] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-[#000000]">
                    {order.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#666666]">
                  {order.orderDate} · {order.items.length}{" "}
                  {order.items.length === 1 ? "item" : "items"} ·{" "}
                  {formatINR(order.totalInr)}
                </p>
              </div>

              <Link
                href={`/account/orders/${order.id}`}
                className="w-fit border border-[#000000] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
              >
                Order Details
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Navigation Links */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/account/settings"
          className="flex items-center justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-5 transition-colors hover:border-[#000000]"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#000000]">
              Notification Preferences
            </p>
            <p className="mt-1 text-xs text-[#666666]">
              Order updates and restock alerts
            </p>
          </div>
          <ArrowRightIcon className="h-4 w-4 shrink-0 text-[#000000]" />
        </Link>

        <Link
          href="/account/security"
          className="flex items-center justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-5 transition-colors hover:border-[#000000]"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#000000]">
              Password &amp; Security
            </p>
            <p className="mt-1 text-xs text-[#666666]">
              Update password &amp; security checks
            </p>
          </div>
          <ArrowRightIcon className="h-4 w-4 shrink-0 text-[#000000]" />
        </Link>

        <Link
          href="/fashion"
          className="flex items-center justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-5 transition-colors hover:border-[#000000]"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#000000]">
              Explore New Arrivals
            </p>
            <p className="mt-1 text-xs text-[#666666]">
              Return to LAKZO catalog
            </p>
          </div>
          <ArrowRightIcon className="h-4 w-4 shrink-0 text-[#000000]" />
        </Link>
      </div>
    </div>
  );
}
