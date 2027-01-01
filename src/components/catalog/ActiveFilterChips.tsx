"use client";

import { CloseIcon } from "@/components/ui/Icons";
import { getPriceRangesForCategory } from "@/lib/catalogFilters";
import type {
  CategorySlug,
  ProductFilterState,
  ProductGender,
} from "@/types/catalog";

export interface ActiveFilterChipsProps {
  category: Exclude<CategorySlug, "all">;
  filters: ProductFilterState;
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

interface ChipItem {
  id: string;
  label: string;
  onRemove: () => void;
}

export function ActiveFilterChips({
  category,
  filters,
  onToggleArrayValue,
  onToggleGender,
  onSelectPriceRange,
  onSelectMinDiscount,
  onClearAll,
}: ActiveFilterChipsProps) {
  const chips: ChipItem[] = [];

  for (const val of filters.subCategories) {
    chips.push({
      id: `sub-${val}`,
      label: `Category: ${val}`,
      onRemove: () => onToggleArrayValue("subCategories", val),
    });
  }
  for (const g of filters.genders) {
    chips.push({
      id: `gender-${g}`,
      label: `Gender: ${g}`,
      onRemove: () => onToggleGender(g),
    });
  }
  for (const val of filters.productTypes) {
    chips.push({
      id: `type-${val}`,
      label: `Type: ${val}`,
      onRemove: () => onToggleArrayValue("productTypes", val),
    });
  }
  for (const val of filters.skinTypes) {
    chips.push({
      id: `skin-${val}`,
      label: `Skin: ${val}`,
      onRemove: () => onToggleArrayValue("skinTypes", val),
    });
  }
  for (const val of filters.sizes) {
    chips.push({
      id: `size-${val}`,
      label: `Size: ${val}`,
      onRemove: () => onToggleArrayValue("sizes", val),
    });
  }
  for (const val of filters.colors) {
    chips.push({
      id: `color-${val}`,
      label: `Colour: ${val}`,
      onRemove: () => onToggleArrayValue("colors", val),
    });
  }
  for (const val of filters.brands) {
    chips.push({
      id: `brand-${val}`,
      label: `Brand: ${val}`,
      onRemove: () => onToggleArrayValue("brands", val),
    });
  }
  if (filters.priceRangeId) {
    const bucket = getPriceRangesForCategory(category).find(
      (b) => b.id === filters.priceRangeId
    );
    chips.push({
      id: `price-${filters.priceRangeId}`,
      label: bucket ? bucket.label : "Price",
      onRemove: () => onSelectPriceRange(null),
    });
  }
  if (filters.minDiscountPercent !== null) {
    chips.push({
      id: `discount-${filters.minDiscountPercent}`,
      label: `${filters.minDiscountPercent}%+ OFF`,
      onRemove: () => onSelectMinDiscount(null),
    });
  }

  if (chips.length === 0) {
    return null;
  }

  return (
    <div
      aria-label="Active filters"
      className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-5"
    >
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={chip.onRemove}
          aria-label={`Remove filter ${chip.label}`}
          className="inline-flex cursor-pointer items-center gap-1.5 border border-[#000000] bg-[#FFFFFF] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
        >
          <span>{chip.label}</span>
          <CloseIcon className="h-3 w-3" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="cursor-pointer px-2 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#666666] underline underline-offset-2 hover:text-[#000000]"
      >
        Clear All
      </button>
    </div>
  );
}
