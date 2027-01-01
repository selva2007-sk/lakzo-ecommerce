"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAccount } from "@/context/AccountContext";

const ACCOUNT_NAV_LINKS = [
  { href: "/account", label: "Dashboard", exact: true },
  { href: "/account/profile", label: "Profile", exact: true },
  { href: "/account/addresses", label: "Addresses", exact: true },
  { href: "/account/orders", label: "Orders", exact: false },
  { href: "/account/settings", label: "Settings", exact: true },
  { href: "/account/security", label: "Security", exact: true },
] as const;

function resolvePageLabel(pathname: string): string {
  if (pathname === "/account") return "Dashboard";
  if (pathname === "/account/profile") return "Profile";
  if (pathname === "/account/addresses") return "Addresses";
  if (pathname.startsWith("/account/orders/")) return "Order Details";
  if (pathname === "/account/orders") return "Orders";
  if (pathname === "/account/settings") return "Settings";
  if (pathname === "/account/security") return "Security";
  return "Account";
}

export function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/account";
  const { profile, deletionRequested } = useAccount();
  const currentLabel = resolvePageLabel(pathname);

  return (
    <section className="w-full bg-[#FFFFFF] text-[#000000]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Account breadcrumb"
          className="text-[11px] uppercase tracking-[0.18em] text-[#666666]"
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="transition-colors hover:text-[#000000]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/account"
                className="transition-colors hover:text-[#000000]"
              >
                Account
              </Link>
            </li>
            {currentLabel !== "Dashboard" ? (
              <>
                <li aria-hidden="true">/</li>
                <li className="font-medium text-[#000000]">{currentLabel}</li>
              </>
            ) : null}
          </ol>
        </nav>

        {/* Account Header Strip */}
        <div className="mt-6 flex flex-col justify-between gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
              LAKZO Customer Account
            </p>
            <h1 className="mt-2 text-2xl font-bold uppercase tracking-[0.12em] text-[#000000] sm:text-3xl">
              {profile.fullName}
            </h1>
          </div>

          <span className="w-fit border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#666666]">
            Frontend Account Demo · Non-sensitive Local Persistence
          </span>
        </div>

        {deletionRequested ? (
          <div
            role="status"
            className="mt-6 border border-[#000000] bg-[#FAFAFA] p-4 text-xs leading-relaxed text-[#000000]"
          >
            Account deletion request recorded (demo only). No customer data
            was deleted; you can cancel this request under Account Settings.
          </div>
        ) : null}

        {/* Mobile Wrapping Navigation */}
        <nav
          aria-label="Account sections mobile"
          className="mt-6 flex flex-wrap gap-2 lg:hidden"
        >
          {ACCOUNT_NAV_LINKS.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`border px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                    : "border-[#E5E5E5] bg-[#FFFFFF] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Sidebar + Main Account Content */}
        <div className="mt-8 flex flex-col gap-10 lg:flex-row lg:items-start">
          <aside
            aria-label="Account navigation"
            className="hidden w-60 shrink-0 lg:block"
          >
            <nav className="flex flex-col border border-[#E5E5E5] bg-[#FFFFFF]">
              {ACCOUNT_NAV_LINKS.map((item) => {
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`border-b border-[#E5E5E5] px-5 py-3.5 text-[11px] uppercase tracking-[0.18em] transition-colors last:border-b-0 ${
                      active
                        ? "bg-[#000000] font-semibold text-[#FFFFFF]"
                        : "bg-[#FFFFFF] text-[#666666] hover:bg-[#FAFAFA] hover:text-[#000000]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 border border-[#E5E5E5] bg-[#FAFAFA] p-4">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000]">
                Continue Shopping
              </p>
              <div className="mt-3 flex flex-col gap-2 text-xs text-[#666666]">
                <Link href="/fashion" className="hover:text-[#000000]">
                  Fashion Edit
                </Link>
                <Link href="/beauty" className="hover:text-[#000000]">
                  Beauty Studio
                </Link>
              </div>
            </div>
          </aside>

          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </section>
  );
}
