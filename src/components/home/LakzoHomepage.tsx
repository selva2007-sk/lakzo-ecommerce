"use client";

import {
  BEAUTY_CATEGORIES,
  CATEGORIES,
  FASHION_COLLECTIONS,
  WHY_LAKZO_PILLARS,
} from "@/data/homepage";
import { useStorefront } from "@/context/StorefrontContext";
import { BeautyCollectionSection } from "./BeautyCollectionSection";
import { CategorySection } from "./CategorySection";
import { FashionCollectionSection } from "./FashionCollectionSection";
import { FeaturedProductsSection } from "./FeaturedProductsSection";
import { HeroBanner } from "./HeroBanner";
import { NewsletterSection } from "./NewsletterSection";
import { PromotionalBanner } from "./PromotionalBanner";
import { WhyLakzoSection } from "./WhyLakzoSection";

export function LakzoHomepage() {
  const {
    activeCategory,
    setActiveCategory,
    searchQuery,
    filteredProducts,
    wishlistIds,
    toggleWishlist,
    addToCart,
    clearFilters,
    isCatalogLoading,
    catalogError,
    retryCatalog,
  } = useStorefront();

  const featuredSlice =
    activeCategory === "all" && !searchQuery.trim()
      ? filteredProducts.slice(0, 8)
      : filteredProducts;

  return (
    <>
      <HeroBanner />

      <CategorySection
        categories={CATEGORIES}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      <FeaturedProductsSection
        products={featuredSlice}
        activeCategory={activeCategory}
        searchQuery={searchQuery}
        wishlistIds={wishlistIds}
        isLoading={isCatalogLoading}
        error={catalogError}
        onSelectCategory={setActiveCategory}
        onToggleWishlist={toggleWishlist}
        onAddToCart={addToCart}
        onResetFilters={clearFilters}
        onRetry={retryCatalog}
      />

      <FashionCollectionSection collections={FASHION_COLLECTIONS} />

      <BeautyCollectionSection categories={BEAUTY_CATEGORIES} />

      <PromotionalBanner />

      <WhyLakzoSection pillars={WHY_LAKZO_PILLARS} />

      <NewsletterSection />
    </>
  );
}
