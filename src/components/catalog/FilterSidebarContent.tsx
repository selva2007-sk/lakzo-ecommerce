"use client";

import type { AvailableFilterFacets } from "@/lib/catalogFilters";
import type {
  CategorySlug,
  ProductFilterState,
  ProductGender,
} from "@/types/catalog";

export interface FilterSidebarContentProps {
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

const GENDER_LABELS: Record<ProductGender, string> = {
  women: "Women",
  men: "Men",
  unisex: "Unisex",
  kids: "Kids",
};

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="border-b border-[#E5E5E5] py-5 first:pt-0">
      <legend className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
        {title}
      </legend>
      <div className="mt-3 flex flex-col gap-2.5">{children}</div>
    </fieldset>
  );
}

function FilterCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#000000]">
      <input
        type="checkbox"
        suppressHydrationWarning
        checked={checked}
        onChange={onChange}
        className="h-3.5 w-3.5 cursor-pointer accent-[#000000]"
      />
      <span className={checked ? "font-medium text-[#000000]" : "text-[#666666]"}>
        {label}
      </span>
    </label>
  );
}

export function FilterSidebarContent({
  category,
  facets,
  filters,
  activeFilterCount,
  onToggleArrayValue,
  onToggleGender,
  onSelectPriceRange,
  onSelectMinDiscount,
  onClearAll,
}: FilterSidebarContentProps) {
  const categoryTitle =
    category === "men" || category === "women" || category === "kids"
      ? "Clothing Category"
      : "Category";

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
        <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#000000]">
          Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
        </h2>
        {activeFilterCount > 0 ? (
          <button
            type="button"
            suppressHydrationWarning
            onClick={onClearAll}
            className="cursor-pointer text-[10px] font-medium uppercase tracking-[0.16em] text-[#666666] underline underline-offset-2 transition-colors hover:text-[#000000]"
          >
            Clear All
          </button>
        ) : null}
      </div>

      {/* Category / Clothing Category */}
      {facets.subCategories.length > 0 ? (
        <FilterSection title={categoryTitle}>
          {facets.subCategories.map((subCategory) => (
            <FilterCheckbox
              key={subCategory}
              label={subCategory}
              checked={filters.subCategories.includes(subCategory)}
              onChange={() => onToggleArrayValue("subCategories", subCategory)}
            />
          ))}
        </FilterSection>
      ) : null}

      {/* Gender (Fashion page) */}
      {category === "fashion" && facets.genders.length > 0 ? (
        <FilterSection title="Gender">
          {facets.genders.map((gender) => (
            <FilterCheckbox
              key={gender}
              label={GENDER_LABELS[gender]}
              checked={filters.genders.includes(gender)}
              onChange={() => onToggleGender(gender)}
            />
          ))}
        </FilterSection>
      ) : null}

      {/* Beauty-specific facets */}
      {category === "beauty" && facets.productTypes.length > 0 ? (
        <FilterSection title="Product Type">
          {facets.productTypes.map((type) => (
            <FilterCheckbox
              key={type}
              label={type}
              checked={filters.productTypes.includes(type)}
              onChange={() => onToggleArrayValue("productTypes", type)}
            />
          ))}
        </FilterSection>
      ) : null}

      {category === "beauty" && facets.skinTypes.length > 0 ? (
        <FilterSection title="Skin Type">
          {facets.skinTypes.map((skin) => (
            <FilterCheckbox
              key={skin}
              label={skin}
              checked={filters.skinTypes.includes(skin)}
              onChange={() => onToggleArrayValue("skinTypes", skin)}
            />
          ))}
        </FilterSection>
      ) : null}

      {/* Size (Fashion, Men, Women, Kids) */}
      {category !== "beauty" && facets.sizes.length > 0 ? (
        <fieldset className="border-b border-[#E5E5E5] py-5">
          <legend className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
            Size
          </legend>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {facets.sizes.map((size) => {
              const selected = filters.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  suppressHydrationWarning
                  onClick={() => onToggleArrayValue("sizes", size)}
                  aria-pressed={selected}
                  className={`min-w-10 cursor-pointer border px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors ${
                    selected
                      ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                      : "border-[#D4D4D4] bg-[#FFFFFF] text-[#000000] hover:border-[#000000]"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {/* Colour (Fashion, Men, Women, Kids) */}
      {category !== "beauty" && facets.colors.length > 0 ? (
        <FilterSection title="Colour">
          {facets.colors.map((color) => (
            <FilterCheckbox
              key={color}
              label={color}
              checked={filters.colors.includes(color)}
              onChange={() => onToggleArrayValue("colors", color)}
            />
          ))}
        </FilterSection>
      ) : null}

      {/* Brand */}
      {facets.brands.length > 0 ? (
        <FilterSection title="Brand">
          {facets.brands.map((brand) => (
            <FilterCheckbox
              key={brand}
              label={brand}
              checked={filters.brands.includes(brand)}
              onChange={() => onToggleArrayValue("brands", brand)}
            />
          ))}
        </FilterSection>
      ) : null}

      {/* Price Range */}
      <FilterSection title="Price Range">
        {facets.priceRanges.map((bucket) => {
          const selected = filters.priceRangeId === bucket.id;
          return (
            <label
              key={bucket.id}
              className="flex cursor-pointer items-center gap-2.5 text-xs text-[#000000]"
            >
              <input
                type="radio"
                suppressHydrationWarning
                name={`price-range-${category}`}
                checked={selected}
                onChange={() => onSelectPriceRange(bucket.id)}
                onClick={() => {
                  if (selected) onSelectPriceRange(null);
                }}
                className="h-3.5 w-3.5 cursor-pointer accent-[#000000]"
              />
              <span
                className={
                  selected ? "font-medium text-[#000000]" : "text-[#666666]"
                }
              >
                {bucket.label}
              </span>
            </label>
          );
        })}
      </FilterSection>

      {/* Discount */}
      <FilterSection title="Discount">
        {facets.discounts.map((option) => {
          const selected = filters.minDiscountPercent === option.value;
          return (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2.5 text-xs text-[#000000]"
            >
              <input
                type="radio"
                suppressHydrationWarning
                name={`discount-${category}`}
                checked={selected}
                onChange={() => onSelectMinDiscount(option.value)}
                onClick={() => {
                  if (selected) onSelectMinDiscount(null);
                }}
                className="h-3.5 w-3.5 cursor-pointer accent-[#000000]"
              />
              <span
                className={
                  selected ? "font-medium text-[#000000]" : "text-[#666666]"
                }
              >
                {option.label}
              </span>
            </label>
          );
        })}
      </FilterSection>
    </div>
  );
}
