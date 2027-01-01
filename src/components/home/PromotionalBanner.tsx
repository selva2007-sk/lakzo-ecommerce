"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";

export function PromotionalBanner() {
  return (
    <section
      aria-label="Campaign spotlight"
      className="w-full border-b border-[#E5E5E5] bg-[#000000] text-[#FFFFFF]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-16">
        <div className="lg:col-span-7">
          <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#A3A3A3]">
            LAKZO Campaign 2026
          </p>
          <h2 className="mt-3 text-3xl font-bold uppercase leading-tight tracking-[0.14em] text-[#FFFFFF] sm:text-4xl">
            THE MONOCHROME EDIT.
          </h2>
          <p className="mt-4 max-w-xl text-xs leading-relaxed text-[#D4D4D4] sm:text-sm">
            Thoughtfully crafted silhouettes and clean beauty essentials from
            verified Indian sellers—curated for effortless everyday dressing.
          </p>
          <Link
            href="/fashion"
            className="mt-7 inline-flex items-center gap-2.5 border border-[#FFFFFF] bg-[#FFFFFF] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#000000] transition-colors duration-200 hover:bg-[#000000] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF]"
          >
            <span>Explore the Edit</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#262626] bg-[#141414]">
            <Image
              src="/images/promo-campaign.jpg"
              alt="Minimalist monochrome fashion campaign spotlight"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
