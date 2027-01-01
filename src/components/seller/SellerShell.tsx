"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CloseIcon, MenuIcon, StoreIcon } from "@/components/ui/Icons";
import { useSeller } from "@/context/SellerContext";

export const SELLER_NAV_ITEMS = [
  { href: "/seller/dashboard", label: "Dashboard", exact: true },
  { href: "/seller/onboarding", label: "Onboarding & KYC", exact: true },
  { href: "/seller/profile", label: "Store Profile", exact: true },
  { href: "/seller/products", label: "Products", exact: false },
  { href: "/seller/inventory", label: "Inventory", exact: true },
  { href: "/seller/orders", label: "Orders", exact: false },
  { href: "/seller/earnings", label: "Earnings", exact: true },
  { href: "/seller/payouts", label: "Payouts", exact: true },
  { href: "/seller/reviews", label: "Reviews", exact: true },
  { href: "/seller/settings", label: "Settings", exact: true },
] as const;

function isNavActive(pathname: string, href: string, exact: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function resolveSellerTitle(pathname: string): string {
  if (pathname === "/seller/onboarding") return "Seller Onboarding & KYC";
  if (pathname === "/seller/profile") return "Store Profile";
  if (pathname === "/seller/products/add") return "Add Product";
  if (pathname.startsWith("/seller/products/") && pathname.endsWith("/edit")) {
    return "Edit Product";
  }
  if (pathname === "/seller/products") return "Product Catalog";
  if (pathname === "/seller/inventory") return "Inventory Management";
  if (pathname === "/seller/orders") return "Seller Order Management";
  if (pathname === "/seller/earnings") return "Earnings Overview";
  if (pathname === "/seller/payouts") return "Payout History";
  if (pathname === "/seller/reviews") return "Customer Reviews (Demo)";
  if (pathname === "/seller/settings") return "Seller Settings";
  return "Seller Dashboard";
}

export function SellerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/seller/dashboard";
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { storeProfile, verificationStatus, notifications } = useSeller();

  const isAuthPage =
    pathname === "/seller/login" || pathname === "/seller/register";

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (isAuthPage) {
    return (
      <div className="flex min-h-dvh w-full flex-col bg-[#FFFFFF] text-[#000000]">
        <header className="border-b border-[#E5E5E5] bg-[#FFFFFF]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
            <Link
              href="/seller/dashboard"
              className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000]"
            >
              <span className="text-lg font-bold uppercase tracking-[0.28em] text-[#000000]">
                LAKZO
              </span>
              <span className="border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#666666]">
                Seller Portal
              </span>
            </Link>

            <nav
              aria-label="Seller auth links"
              className="flex flex-wrap items-center gap-4 text-[11px] font-medium uppercase tracking-[0.16em]"
            >
              <Link
                href="/seller/login"
                className={`transition-colors ${
                  pathname === "/seller/login"
                    ? "text-[#000000] underline underline-offset-4"
                    : "text-[#666666] hover:text-[#000000]"
                }`}
              >
                Seller Login
              </Link>
              <Link
                href="/seller/register"
                className={`transition-colors ${
                  pathname === "/seller/register"
                    ? "text-[#000000] underline underline-offset-4"
                    : "text-[#666666] hover:text-[#000000]"
                }`}
              >
                Register Store
              </Link>
              <Link
                href="/seller/dashboard"
                className="border border-[#000000] px-3 py-1.5 text-[10px] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
              >
                Seller Preview
              </Link>
              <Link
                href="/"
                className="text-[#666666] transition-colors hover:text-[#000000]"
              >
                Storefront
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-[#E5E5E5] bg-[#FFFFFF] px-4 py-6 text-center text-[11px] text-[#666666] sm:px-6 lg:px-10">
          LAKZO Seller Central · Frontend Portal Preview · Indian Multi-Vendor
          Marketplace
        </footer>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#FFFFFF] text-[#000000]">
      {/* Top Seller Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open seller navigation menu"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] transition-colors hover:border-[#000000] lg:hidden"
            >
              <MenuIcon className="h-4 w-4" />
            </button>

            <Link
              href="/seller/dashboard"
              className="flex min-w-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000]"
            >
              <span className="text-base font-bold uppercase tracking-[0.26em] text-[#000000] sm:text-lg">
                LAKZO
              </span>
              <span className="hidden border border-[#E5E5E5] bg-[#FAFAFA] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#666666] sm:inline-block">
                Seller Central
              </span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <span className="hidden border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#666666] md:inline-block">
              KYC: <strong className="text-[#000000]">{verificationStatus}</strong>
            </span>

            <Link
              href="/seller/products/add"
              className="border border-[#000000] bg-[#000000] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              + Add Product
            </Link>

            <Link
              href="/"
              className="hidden border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] transition-colors hover:border-[#000000] sm:inline-block"
            >
              Storefront
            </Link>

            <Link
              href="/seller/login"
              className="border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#666666] transition-colors hover:border-[#000000] hover:text-[#000000]"
            >
              Sign Out
            </Link>
          </div>
        </div>
      </header>

      {/* Main Workspace: Desktop Sidebar + Main Content */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Seller sidebar navigation"
          className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#E5E5E5] bg-[#FFFFFF] lg:flex"
        >
          <div>
            {/* Store Summary Tile */}
            <div className="border-b border-[#E5E5E5] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#000000] bg-[#000000] text-xs font-bold uppercase tracking-[0.14em] text-[#FFFFFF]">
                  {storeProfile.logoText}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold uppercase tracking-[0.12em] text-[#000000]">
                    {storeProfile.storeName}
                  </p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                    {storeProfile.sellerId} · {storeProfile.status}
                  </p>
                </div>
              </div>
            </div>

            <nav aria-label="Seller sections" className="flex flex-col py-2">
              {SELLER_NAV_ITEMS.map((item) => {
                const active = isNavActive(pathname, item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between border-l-2 px-5 py-3 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      active
                        ? "border-l-[#000000] bg-[#FAFAFA] font-semibold text-[#000000]"
                        : "border-l-transparent text-[#666666] hover:bg-[#FAFAFA] hover:text-[#000000]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.href === "/seller/dashboard" && unreadCount > 0 ? (
                      <span className="border border-[#E5E5E5] bg-[#FFFFFF] px-1.5 py-0.5 text-[9px] text-[#000000]">
                        {unreadCount}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-[#E5E5E5] bg-[#FAFAFA] p-5">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#000000]">
              <StoreIcon className="h-4 w-4 shrink-0" />
              <span>Frontend Portal Demo</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[#666666]">
              Sample seller data only. Sensitive tax, identity, and bank
              details are never stored in browser storage.
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 bg-[#FFFFFF]">
          {/* Section Title Strip */}
          <div className="border-b border-[#E5E5E5] bg-[#FAFAFA] px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#666666]">
                  LAKZO Marketplace · {storeProfile.storeName}
                </p>
                <h1 className="mt-1 truncate text-lg font-bold uppercase tracking-[0.12em] text-[#000000] sm:text-xl">
                  {resolveSellerTitle(pathname)}
                </h1>
              </div>

              <span className="border border-[#E5E5E5] bg-[#FFFFFF] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                Demo Seller Workspace
              </span>
            </div>
          </div>

          <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Seller navigation drawer"
        >
          <button
            type="button"
            aria-label="Close seller navigation drawer"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#000000]/45"
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-[#E5E5E5] bg-[#FFFFFF] p-5">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#000000]">
                  LAKZO SELLER
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  {storeProfile.storeName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#E5E5E5] text-[#000000]"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Seller mobile links" className="mt-4 flex flex-col gap-1">
              {SELLER_NAV_ITEMS.map((item) => {
                const active = isNavActive(pathname, item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`border px-3.5 py-2.5 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      active
                        ? "border-[#000000] bg-[#000000] font-semibold text-[#FFFFFF]"
                        : "border-transparent text-[#666666] hover:border-[#E5E5E5] hover:text-[#000000]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-[#E5E5E5] pt-4 text-xs">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                KYC Status:{" "}
                <strong className="text-[#000000]">{verificationStatus}</strong>
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className="border border-[#E5E5E5] px-3 py-2 text-center text-[10px] uppercase tracking-[0.16em] text-[#000000]"
                >
                  Customer Storefront
                </Link>
                <Link
                  href="/seller/login"
                  onClick={() => setDrawerOpen(false)}
                  className="border border-[#000000] px-3 py-2 text-center text-[10px] uppercase tracking-[0.16em] text-[#000000]"
                >
                  Seller Login / Sign Out
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
