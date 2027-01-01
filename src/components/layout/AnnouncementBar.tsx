"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/Icons";
import type { AnnouncementItem, CategorySlug } from "@/types/catalog";

export interface AnnouncementBarProps {
  announcements: readonly AnnouncementItem[];
  onSelectCategory?: (category: CategorySlug) => void;
}

export function AnnouncementBar({
  announcements,
  onSelectCategory,
}: AnnouncementBarProps) {
  const [index, setIndex] = useState(0);

  if (announcements.length === 0) {
    return null;
  }

  const current = announcements[index % announcements.length];

  const handlePrev = () => {
    setIndex(
      (prev) => (prev - 1 + announcements.length) % announcements.length
    );
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % announcements.length);
  };

  return (
    <div
      role="region"
      aria-label="Promotional announcements"
      className="w-full border-b border-[#222222] bg-[#000000] text-[#FFFFFF]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-10">
        <button
          type="button"
          suppressHydrationWarning
          onClick={handlePrev}
          aria-label="Previous announcement"
          className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center text-[#FFFFFF]/70 transition-colors hover:text-[#FFFFFF] focus-visible:outline-1 focus-visible:outline-[#FFFFFF]"
        >
          <ChevronLeftIcon />
        </button>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-center">
          <p className="truncate text-[10px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] sm:text-[11px]">
            {current.text}
          </p>
          {current.ctaLabel && current.targetCategory && onSelectCategory ? (
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => onSelectCategory(current.targetCategory!)}
              className="hidden shrink-0 cursor-pointer border-b border-[#FFFFFF] text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-opacity hover:opacity-75 focus-visible:outline-1 focus-visible:outline-[#FFFFFF] sm:inline-block"
            >
              {current.ctaLabel}
            </button>
          ) : null}
        </div>

        <button
          type="button"
          suppressHydrationWarning
          onClick={handleNext}
          aria-label="Next announcement"
          className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center text-[#FFFFFF]/70 transition-colors hover:text-[#FFFFFF] focus-visible:outline-1 focus-visible:outline-[#FFFFFF]"
        >
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
}
