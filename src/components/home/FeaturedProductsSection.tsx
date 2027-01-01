"use client";

import type { CategorySlug, ProductItem } from "@/types/catalog";
import { ProductCard } from "./ProductCard";
import { ProductGridSkeleton } from "./ProductGridSkeleton";

export interface FeaturedProductsSectionProps {
  products: readonly ProductItem[];
  activeCategory: CategorySlug;
  searchQuery: string;
  wishlistIds: readonly string[];
  isLoading: boolean;
  error: string | null;
  onSelectCategory: (category: CategorySlug) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: ProductItem) => void;
  onResetFilters: () => void;
  onRetry: () => void;
}

const FILTER_TABS: readonly { label: string; slug: CategorySlug }[] = [
  { label: "All", slug: "all" },
  { label: "Fashion", slug: "fashion" },
  { label: "Beauty", slug: "beauty" },
  { label: "Women", slug: "women" },
  { label: "Men", slug: "men" },
  { label: "Kids", slug: "kids" },
];

export function FeaturedProductsSection({
  products,
  activeCategory,
  searchQuery,
  wishlistIds,
  isLoading,
  error,
  onSelectCategory,
  onToggleWishlist,
  onAddToCart,
  onResetFilters,
  onRetry,
}: FeaturedProductsSectionProps) {
  return (
    <section
      id="featured-products"
      aria-labelledby="featured-products-heading"
      className="w-full border-b border-[#E5E5E5] bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
              Curated Selection
            </p>
            <h2
              id="featured-products-heading"
              className="mt-2 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-3xl"
            >
              Featured Products
            </h2>
            {searchQuery.trim() ? (
              <p className="mt-2 text-xs text-[#666666]">
                Showing results for{" "}
                <span className="font-medium text-[#000000]">
                  &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              </p>
            ) : null}
          </div>

          <div
            role="tablist"
            aria-label="Filter featured products by category"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_TABS.map((tab) => {
              const isSelected = activeCategory === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  suppressHydrationWarning
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCategory(tab.slug)}
                  className={`cursor-pointer border px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] transition-colors focus-visible:outline-2 focus-visible:outline-[#000000] ${
                    isSelected
                      ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                      : "border-[#E5E5E5] bg-[#FFFFFF] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          {error ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] px-6 py-14 text-center"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#000000]">
                Unable to load products
              </p>
              <p className="mt-2 max-w-md text-xs text-[#666666]">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-6 cursor-pointer border border-[#000000] bg-[#000000] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Try Again
              </button>
            </div>
          ) : isLoading ? (
            <ProductGridSkeleton count={4} />
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] px-6 py-14 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#000000]">
                No matching pieces found
              </p>
              <p className="mt-2 max-w-md text-xs text-[#666666]">
                Try clearing your search or switching back to all categories.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-6 cursor-pointer border border-[#000000] bg-[#FFFFFF] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
