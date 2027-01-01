"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";

export function HeroBanner() {
  return (
    <section
      id="top"
      aria-label="Hero campaign"
      className="w-full border-b border-[#E5E5E5] bg-[#FFFFFF]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-16">
        {/* Editorial Copy */}
        <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#666666] sm:text-[11px]">
            Curated Fashion &amp; Beauty Marketplace
          </p>

          <h1 className="mt-4 text-4xl font-bold uppercase leading-[1.04] tracking-[0.14em] text-[#000000] sm:text-5xl lg:text-6xl">
            STYLE YOUR WORLD.
          </h1>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-[#666666] sm:text-base">
            Discover fashion and beauty that match your style.
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              href="/fashion"
              className="inline-flex items-center justify-center gap-2.5 border border-[#000000] bg-[#000000] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#FFFFFF] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000]"
            >
              <span>Shop Fashion</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>

            <Link
              href="/beauty"
              className="inline-flex items-center justify-center gap-2.5 border border-[#000000] bg-[#FFFFFF] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#000000] transition-colors duration-200 hover:bg-[#000000] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000]"
            >
              <span>Explore Beauty</span>
            </Link>
          </div>

          <dl className="mt-10 grid w-full max-w-md grid-cols-3 gap-4 border-t border-[#E5E5E5] pt-6">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                Categories
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#000000]">
                Fashion &amp; Beauty
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                Marketplace
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#000000]">
                Verified Sellers
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                Delivery
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#000000]">
                Pan-India
              </dd>
            </div>
          </dl>
        </div>

        {/* Campaign Visual */}
        <div className="order-1 lg:order-2 lg:col-span-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#E5E5E5] bg-[#F5F5F5]">
            <Image
              src="/images/hero-campaign.jpg"
              alt="LAKZO minimalist monochrome fashion and beauty editorial campaign"
              fill
              preload
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
