"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { ProductCard } from "@/components/home/ProductCard";
import { ProductGridSkeleton } from "@/components/home/ProductGridSkeleton";
import { SlidersIcon } from "@/components/ui/Icons";
import { useStorefront } from "@/context/StorefrontContext";
import { CATEGORIES } from "@/data/homepage";
import { CATALOG_PRODUCTS } from "@/data/products";
import {
  countActiveFilters,
  filterDepartmentProducts,
  getAvailableFilterFacets,
  getDepartmentProducts,
  INITIAL_FILTER_STATE,
  SORT_OPTIONS,
  sortProducts,
} from "@/lib/catalogFilters";
import type {
  CategorySlug,
  ProductFilterState,
  ProductGender,
  ProductSortOption,
} from "@/types/catalog";
import { ActiveFilterChips } from "./ActiveFilterChips";
import { FilterSidebarContent } from "./FilterSidebarContent";
import { MobileFilterDrawer } from "./MobileFilterDrawer";

export interface CategoryCollectionViewProps {
  category: Exclude<CategorySlug, "all">;
  title: string;
  description: string;
}

type ArrayFilterKey =
  | "subCategories"
  | "sizes"
  | "colors"
  | "brands"
  | "skinTypes"
  | "productTypes";

export function CategoryCollectionView({
  category,
  title,
  description,
}: CategoryCollectionViewProps) {
  const [sortBy, setSortBy] = useState<ProductSortOption>("recommended");
  const [filters, setFilters] = useState<ProductFilterState>(
    INITIAL_FILTER_STATE
  );
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const {
    searchQuery,
    setSearchQuery,
    wishlistIds,
    toggleWishlist,
    addToCart,
    isCatalogLoading,
    catalogError,
    retryCatalog,
  } = useStorefront();

  const departmentProducts = useMemo(
    () => getDepartmentProducts(CATALOG_PRODUCTS, category),
    [category]
  );

  const facets = useMemo(
    () => getAvailableFilterFacets(departmentProducts, category),
    [departmentProducts, category]
  );

  const filteredItems = useMemo(
    () =>
      filterDepartmentProducts(
        departmentProducts,
        category,
        filters,
        searchQuery
      ),
    [departmentProducts, category, filters, searchQuery]
  );

  const sortedItems = useMemo(
    () => sortProducts(filteredItems, sortBy),
    [filteredItems, sortBy]
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters]
  );

  const handleToggleArrayValue = useCallback(
    (key: ArrayFilterKey, value: string) => {
      setFilters((prev) => {
        const current = prev[key];
        const next = current.includes(value)
          ? current.filter((item) => item !== value)
          : [...current, value];
        return { ...prev, [key]: next };
      });
    },
    []
  );

  const handleToggleGender = useCallback((gender: ProductGender) => {
    setFilters((prev) => {
      const next = prev.genders.includes(gender)
        ? prev.genders.filter((g) => g !== gender)
        : [...prev.genders, gender];
      return { ...prev, genders: next };
    });
  }, []);

  const handleSelectPriceRange = useCallback((rangeId: string | null) => {
    setFilters((prev) => ({ ...prev, priceRangeId: rangeId }));
  }, []);

  const handleSelectMinDiscount = useCallback((discount: number | null) => {
    setFilters((prev) => ({ ...prev, minDiscountPercent: discount }));
  }, []);

  const handleClearAllFilters = useCallback(() => {
    setFilters(INITIAL_FILTER_STATE);
  }, []);

  const handleResetAll = useCallback(() => {
    setFilters(INITIAL_FILTER_STATE);
    setSearchQuery("");
  }, [setSearchQuery]);

  return (
    <section
      aria-labelledby="collection-page-heading"
      className="w-full bg-[#FFFFFF] text-[#000000]"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-[11px] uppercase tracking-[0.18em] text-[#666666]"
        >
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="transition-colors hover:text-[#000000]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-[#000000]">{title}</li>
          </ol>
        </nav>

        {/* Page Title & Description */}
        <div className="mt-6 border-b border-[#E5E5E5] pb-8">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
            LAKZO Collection
          </p>
          <h1
            id="collection-page-heading"
            className="mt-2 text-3xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-4xl"
          >
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-[#666666] sm:text-sm">
            {description}
          </p>

          {/* Department Category Navigation */}
          <nav
            aria-label="Category navigation"
            className="mt-6 flex flex-wrap items-center gap-2"
          >
            <Link
              href="/"
              className="border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#666666] transition-colors hover:border-[#000000] hover:text-[#000000]"
            >
              All Departments
            </Link>
            {CATEGORIES.map((dept) => {
              const isCurrent = dept.slug === category;
              return (
                <Link
                  key={dept.id}
                  href={dept.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`border px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] transition-colors ${
                    isCurrent
                      ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                      : "border-[#E5E5E5] bg-[#FFFFFF] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                  }`}
                >
                  {dept.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Toolbar: Mobile Filter Trigger + Product Count + Sort Dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setIsMobileFilterOpen(true)}
              aria-label={`Open filters${activeFilterCount > 0 ? ` (${activeFilterCount} active)` : ""}`}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#000000] bg-[#FFFFFF] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-[#000000] lg:hidden"
            >
              <SlidersIcon className="h-3.5 w-3.5" />
              <span>
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </span>
            </button>

            <p className="text-[11px] uppercase tracking-[0.18em] text-[#666666]">
              {sortedItems.length === departmentProducts.length
                ? `${sortedItems.length} ${sortedItems.length === 1 ? "Piece" : "Pieces"}`
                : `Showing ${sortedItems.length} of ${departmentProducts.length} Pieces`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="collection-sort"
              className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[#666666] sm:inline"
            >
              Sort by
            </label>
            <select
              id="collection-sort"
              suppressHydrationWarning
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProductSortOption)}
              aria-label="Sort products"
              className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000] focus:outline-2 focus:outline-[#000000]"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Desktop Sidebar + Product Grid */}
        <div className="mt-8 flex flex-col gap-10 lg:flex-row lg:items-start">
          <aside
            aria-label={`${title} product filters`}
            className="hidden w-64 shrink-0 lg:sticky lg:top-24 lg:block"
          >
            <FilterSidebarContent
              category={category}
              facets={facets}
              filters={filters}
              activeFilterCount={activeFilterCount}
              onToggleArrayValue={handleToggleArrayValue}
              onToggleGender={handleToggleGender}
              onSelectPriceRange={handleSelectPriceRange}
              onSelectMinDiscount={handleSelectMinDiscount}
              onClearAll={handleClearAllFilters}
            />
          </aside>

          <div className="min-w-0 flex-1 space-y-6">
            <ActiveFilterChips
              category={category}
              filters={filters}
              onToggleArrayValue={handleToggleArrayValue}
              onToggleGender={handleToggleGender}
              onSelectPriceRange={handleSelectPriceRange}
              onSelectMinDiscount={handleSelectMinDiscount}
              onClearAll={handleClearAllFilters}
            />

            {searchQuery.trim() ? (
              <p className="text-xs text-[#666666]">
                Filtered by search:{" "}
                <span className="font-medium text-[#000000]">
                  &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              </p>
            ) : null}

            {catalogError ? (
              <div
                role="alert"
                className="flex flex-col items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] px-6 py-14 text-center"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#000000]">
                  Unable to load collection
                </p>
                <p className="mt-2 max-w-md text-xs text-[#666666]">
                  {catalogError}
                </p>
                <button
                  type="button"
                  onClick={retryCatalog}
                  className="mt-6 cursor-pointer border border-[#000000] bg-[#000000] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
                >
                  Try Again
                </button>
              </div>
            ) : isCatalogLoading ? (
              <ProductGridSkeleton count={6} />
            ) : sortedItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] px-6 py-14 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#000000]">
                  No matching pieces found in {title}
                </p>
                <p className="mt-2 max-w-md text-xs text-[#666666]">
                  Adjust or clear your active filters to explore the full{" "}
                  {title} collection.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {activeFilterCount > 0 || searchQuery.trim() ? (
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
                    >
                      Reset Filters
                    </button>
                  ) : null}
                  <Link
                    href="/"
                    className="border border-[#000000] bg-[#000000] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    Back to Home
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {sortedItems.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={toggleWishlist}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <MobileFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        resultCount={sortedItems.length}
        category={category}
        facets={facets}
        filters={filters}
        activeFilterCount={activeFilterCount}
        onToggleArrayValue={handleToggleArrayValue}
        onToggleGender={handleToggleGender}
        onSelectPriceRange={handleSelectPriceRange}
        onSelectMinDiscount={handleSelectMinDiscount}
        onClearAll={handleClearAllFilters}
      />
    </section>
  );
}
