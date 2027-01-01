"use client";

import { useEffect } from "react";
import { CloseIcon } from "@/components/ui/Icons";
import type { AvailableFilterFacets } from "@/lib/catalogFilters";
import type {
  CategorySlug,
  ProductFilterState,
  ProductGender,
} from "@/types/catalog";
import { FilterSidebarContent } from "./FilterSidebarContent";

export interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  resultCount: number;
  category: Exclude<CategorySlug, "all">;
  facets: AvailableFilterFacets;
  filters: ProductFilterState;
  activeFilterCount: number;
  onToggleArrayValue: (
    key:
      | "subCategories"
      | "sizes"
      | "colors"
      | "brands"
      | "skinTypes"
      | "productTypes",
    value: string
  ) => void;
  onToggleGender: (gender: ProductGender) => void;
  onSelectPriceRange: (rangeId: string | null) => void;
  onSelectMinDiscount: (discount: number | null) => void;
  onClearAll: () => void;
}

export function MobileFilterDrawer({
  isOpen,
  onClose,
  resultCount,
  category,
  facets,
  filters,
  activeFilterCount,
  onToggleArrayValue,
  onToggleGender,
  onSelectPriceRange,
  onSelectMinDiscount,
  onClearAll,
}: MobileFilterDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Filter products"
    >
      <div
        className="fixed inset-0 bg-[#000000]/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-sm flex-col bg-[#FFFFFF] text-[#000000]">
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-6 py-4">
          <span className="text-xs font-semibold uppercase tracking-[0.22em]">
            Filter Products
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filter drawer"
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#000000] focus-visible:outline-2 focus-visible:outline-[#000000]"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <FilterSidebarContent
            category={category}
            facets={facets}
            filters={filters}
            activeFilterCount={activeFilterCount}
            onToggleArrayValue={onToggleArrayValue}
            onToggleGender={onToggleGender}
            onSelectPriceRange={onSelectPriceRange}
            onSelectMinDiscount={onSelectMinDiscount}
            onClearAll={onClearAll}
          />
        </div>

        <div className="flex items-center gap-3 border-t border-[#E5E5E5] bg-[#FFFFFF] px-6 py-4">
          <button
            type="button"
            onClick={onClearAll}
            className="flex-1 cursor-pointer border border-[#000000] bg-[#FFFFFF] py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#F5F5F5]"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 cursor-pointer border border-[#000000] bg-[#000000] py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
          >
            Show {resultCount} {resultCount === 1 ? "Item" : "Items"}
          </button>
        </div>
      </aside>
    </div>
  );
}
