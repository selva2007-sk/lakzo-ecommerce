"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer
      id="footer"
      className="w-full border-t border-[#E5E5E5] bg-[#FFFFFF] text-[#000000]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand Summary */}
          <div className="lg:col-span-2">
            <p className="text-base font-bold uppercase tracking-[0.3em] text-[#000000]">
              LAKZO
            </p>
            <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.32em] text-[#666666]">
              STYLE YOUR WORLD.
            </p>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#666666]">
              An Indian multi-vendor fashion and beauty marketplace bringing
              together independent labels, contemporary apparel, and clean
              personal care.
            </p>
          </div>

          {/* About LAKZO */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
              About LAKZO
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-xs text-[#666666]">
              <li>
                <Link
                  href="/#why-lakzo"
                  className="transition-colors hover:text-[#000000]"
                >
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  href="/fashion"
                  className="transition-colors hover:text-[#000000]"
                >
                  Fashion Edit
                </Link>
              </li>
              <li>
                <Link
                  href="/beauty"
                  className="transition-colors hover:text-[#000000]"
                >
                  Beauty Studio
                </Link>
              </li>
              <li>
                <Link
                  href="/seller/register"
                  className="transition-colors hover:text-[#000000]"
                >
                  Seller Registration
                </Link>
              </li>
              <li>
                <Link
                  href="/seller/dashboard"
                  className="transition-colors hover:text-[#000000]"
                >
                  Seller Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
              Customer Service
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-xs text-[#666666]">
              <li>
                <Link
                  href="/#why-lakzo"
                  className="transition-colors hover:text-[#000000]"
                >
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link
                  href="/#why-lakzo"
                  className="transition-colors hover:text-[#000000]"
                >
                  Returns &amp; Exchanges
                </Link>
              </li>
              <li>
                <Link
                  href="/#why-lakzo"
                  className="transition-colors hover:text-[#000000]"
                >
                  Secure Payments
                </Link>
              </li>
              <li>
                <Link
                  href="/#newsletter"
                  className="transition-colors hover:text-[#000000]"
                >
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Social */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
              Policies &amp; Social
            </h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-xs text-[#666666]">
              <li>
                <a
                  href="#privacy-policy"
                  className="transition-colors hover:text-[#000000]"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="#terms-and-conditions"
                  className="transition-colors hover:text-[#000000]"
                >
                  Terms &amp; Conditions
                </a>
              </li>
              <li className="pt-2">
                <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-[0.14em] text-[#000000]">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LAKZO on Instagram"
                    className="transition-opacity hover:opacity-65"
                  >
                    IG
                  </a>
                  <a
                    href="https://x.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LAKZO on X"
                    className="transition-opacity hover:opacity-65"
                  >
                    X
                  </a>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LAKZO on YouTube"
                    className="transition-opacity hover:opacity-65"
                  >
                    YT
                  </a>
                  <a
                    href="https://pinterest.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LAKZO on Pinterest"
                    className="transition-opacity hover:opacity-65"
                  >
                    PIN
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E5E5E5] pt-6 text-[11px] text-[#666666] sm:flex-row sm:items-center">
          <p>© 2026 LAKZO. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <span id="seller-registration">Multi-Vendor Marketplace India</span>
            <span id="privacy-policy">Privacy Policy</span>
            <span id="terms-and-conditions">Terms &amp; Conditions</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
