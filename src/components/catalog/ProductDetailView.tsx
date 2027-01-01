"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/home/ProductCard";
import { HeartIcon, ShieldCheckIcon, StoreIcon } from "@/components/ui/Icons";
import { useStorefront } from "@/context/StorefrontContext";
import { CATEGORIES } from "@/data/homepage";
import { calculateDiscountPercent, formatINR } from "@/lib/format";
import {
  resolveGalleryImages,
  resolveSellerInfo,
  resolveVariantOptions,
} from "@/lib/pdpHelpers";
import type { ProductItem } from "@/types/catalog";
import { DeliveryChecker } from "./DeliveryChecker";
import { ProductImageGallery } from "./ProductImageGallery";
import { ProductInfoTabs } from "./ProductInfoTabs";

export interface ProductDetailViewProps {
  product: ProductItem;
  relatedProducts: readonly ProductItem[];
}

export function ProductDetailView({
  product,
  relatedProducts,
}: ProductDetailViewProps) {
  const { wishlistIds, toggleWishlist, addToCart, setActiveDrawer } =
    useStorefront();

  const galleryImages = useMemo(() => resolveGalleryImages(product), [product]);
  const variantOptions = useMemo(
    () => resolveVariantOptions(product),
    [product]
  );
  const sellerInfo = useMemo(() => resolveSellerInfo(product), [product]);

  const firstAvailableVariant =
    variantOptions.find((v) => v.stock > 0)?.label ?? "";

  const [selectedVariant, setSelectedVariant] = useState<string>(
    firstAvailableVariant
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    product.colors?.[0] ?? ""
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const isBeauty = product.category === "beauty";
  const isWishlisted = wishlistIds.includes(product.id);
  const discountPercent = calculateDiscountPercent(
    product.priceInr,
    product.originalPriceInr
  );

  const activeVariantObj = variantOptions.find(
    (v) => v.label === selectedVariant
  );
  const availableStock = activeVariantObj
    ? activeVariantObj.stock
    : product.inStock
      ? (product.stockCount ?? 8)
      : 0;
  const activeSku =
    activeVariantObj?.sku ??
    product.sku ??
    `LKZ-${product.id.replace("prod-", "").toUpperCase()}`;

  const hasVariants = variantOptions.length > 0;
  const isProductAvailable =
    product.inStock && variantOptions.some((v) => v.stock > 0);
  const isSelectionValid =
    isProductAvailable &&
    (!hasVariants || Boolean(activeVariantObj && activeVariantObj.stock > 0));

  const clampedQuantity =
    availableStock > 0 ? Math.min(quantity, availableStock) : 1;

  const validateAndAdd = (openCartAfter: boolean) => {
    if (!isProductAvailable) {
      setSelectionError("This item is currently out of stock.");
      return;
    }

    if (hasVariants && (!activeVariantObj || activeVariantObj.stock <= 0)) {
      setSelectionError(
        isBeauty
          ? "Please select an available variant before adding to cart."
          : "Please select an available size before adding to cart."
      );
      return;
    }

    setSelectionError(null);
    addToCart(product, {
      quantity: clampedQuantity,
      selectedVariant: activeVariantObj?.label,
      selectedColor: selectedColor || undefined,
      sku: activeSku,
    });

    if (openCartAfter) {
      setActiveDrawer("cart");
    } else {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1200);
    }
  };

  const handleSelectVariant = (label: string, stock: number) => {
    if (stock <= 0) return;
    setSelectionError(null);
    if (selectedVariant === label) {
      // Allow deselecting when multiple options exist so validation can be tested/triggered
      if (variantOptions.length > 1) {
        setSelectedVariant("");
      }
      return;
    }
    setSelectedVariant(label);
    setQuantity((prev) => Math.min(Math.max(1, prev), stock));
  };

  const stockLabel = !isProductAvailable
    ? "Currently Unavailable"
    : !selectedVariant && hasVariants
      ? "Select an option to view stock"
      : availableStock <= 3
        ? `Low Stock (${availableStock} left)`
        : `In Stock (${availableStock} available)`;

  return (
    <section className="w-full bg-[#FFFFFF] text-[#000000]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-[11px] uppercase tracking-[0.18em] text-[#666666]"
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="transition-colors hover:text-[#000000]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/${product.category}`}
                className="transition-colors hover:text-[#000000]"
              >
                {product.category}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-[#000000]">{product.name}</li>
          </ol>
        </nav>

        {/* Main 2-Column Product Detail Grid */}
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <ProductImageGallery
              images={galleryImages}
              productName={product.name}
              discountPercent={discountPercent}
            />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-6">
            {/* Brand, Category, Title, Price, Stock */}
            <div className="border-b border-[#E5E5E5] pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#666666]">
                  {product.sellerName}
                </p>
                <span className="border border-[#E5E5E5] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                  {product.category} · {product.subCategory}
                </span>
              </div>

              <h1 className="mt-2.5 text-2xl font-bold uppercase tracking-[0.1em] text-[#000000] sm:text-3xl">
                {product.name}
              </h1>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="text-xl font-semibold text-[#000000] sm:text-2xl">
                  {formatINR(product.priceInr)}
                </span>
                {product.originalPriceInr &&
                product.originalPriceInr > product.priceInr ? (
                  <span className="text-sm text-[#666666] line-through">
                    {formatINR(product.originalPriceInr)}
                  </span>
                ) : null}
                {discountPercent ? (
                  <span className="bg-[#000000] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
                    {discountPercent}% OFF
                  </span>
                ) : null}
              </div>

              <p className="mt-1.5 text-[11px] text-[#666666]">
                Inclusive of all taxes
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                <span
                  className={`font-medium uppercase tracking-[0.14em] ${
                    isProductAvailable ? "text-[#000000]" : "text-[#666666]"
                  }`}
                >
                  {stockLabel}
                </span>
                <span className="text-[11px] text-[#666666]">
                  SKU: {activeSku}
                </span>
              </div>

              {product.description ? (
                <p className="mt-4 text-sm leading-relaxed text-[#666666]">
                  {product.description}
                </p>
              ) : null}
            </div>

            {/* Colour Selector (Fashion / Multi-colour items) */}
            {product.colors && product.colors.length > 0 ? (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
                  Colour:{" "}
                  <span className="font-normal text-[#666666]">
                    {selectedColor}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        suppressHydrationWarning
                        onClick={() => setSelectedColor(color)}
                        aria-pressed={active}
                        className={`cursor-pointer border px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors focus-visible:outline-2 focus-visible:outline-[#000000] ${
                          active
                            ? "border-[#000000] bg-[#000000] font-medium text-[#FFFFFF]"
                            : "border-[#D4D4D4] bg-[#FFFFFF] text-[#000000] hover:border-[#000000]"
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Size / Shade / Volume Variant Selector */}
            {hasVariants ? (
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
                    {isBeauty ? "Select Variant / Volume" : "Select Size"}
                  </p>
                  {selectedVariant ? (
                    <span className="text-[11px] text-[#666666]">
                      Selected: {selectedVariant}
                    </span>
                  ) : null}
                </div>

                <div
                  role="group"
                  aria-label={isBeauty ? "Product variants" : "Product sizes"}
                  className="mt-3 flex flex-wrap gap-2"
                >
                  {variantOptions.map((variant) => {
                    const active = selectedVariant === variant.label;
                    const unavailable = variant.stock <= 0;
                    return (
                      <button
                        key={variant.sku}
                        type="button"
                        suppressHydrationWarning
                        disabled={unavailable}
                        onClick={() =>
                          handleSelectVariant(variant.label, variant.stock)
                        }
                        aria-pressed={active}
                        aria-label={
                          unavailable
                            ? `${variant.label} (Out of stock)`
                            : variant.label
                        }
                        className={`min-w-12 border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-[#000000] ${
                          unavailable
                            ? "cursor-not-allowed border-[#E5E5E5] bg-[#F5F5F5] text-[#999999] line-through"
                            : active
                              ? "cursor-pointer border-[#000000] bg-[#000000] text-[#FFFFFF]"
                              : "cursor-pointer border-[#D4D4D4] bg-[#FFFFFF] text-[#000000] hover:border-[#000000]"
                        }`}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Quantity Selector */}
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
                Quantity
              </span>
              <div className="inline-flex items-center border border-[#000000]">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={clampedQuantity <= 1 || !isProductAvailable}
                  aria-label="Decrease quantity"
                  className="h-10 w-10 cursor-pointer text-sm text-[#000000] transition-colors hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:text-[#999999]"
                >
                  -
                </button>
                <span
                  aria-live="polite"
                  aria-label="Selected quantity"
                  className="min-w-10 text-center text-xs font-medium text-[#000000]"
                >
                  {clampedQuantity}
                </span>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    setQuantity((prev) =>
                      availableStock > 0 ? Math.min(availableStock, prev + 1) : 1
                    )
                  }
                  disabled={
                    !isProductAvailable ||
                    availableStock <= 0 ||
                    clampedQuantity >= availableStock
                  }
                  aria-label="Increase quantity"
                  className="h-10 w-10 cursor-pointer text-sm text-[#000000] transition-colors hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:text-[#999999]"
                >
                  +
                </button>
              </div>
              {isProductAvailable && availableStock > 0 ? (
                <span className="text-[11px] text-[#666666]">
                  Max {availableStock} per order
                </span>
              ) : null}
            </div>

            {selectionError ? (
              <p
                role="alert"
                className="border border-[#000000] bg-[#FAFAFA] px-3.5 py-2.5 text-xs text-[#000000]"
              >
                {selectionError}
              </p>
            ) : null}

            {/* Shopping Actions */}
            <div className="flex flex-col gap-3 pt-1">
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => validateAndAdd(false)}
                  disabled={!isProductAvailable}
                  className={`flex-1 cursor-pointer border py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] disabled:cursor-not-allowed disabled:border-[#D4D4D4] disabled:bg-[#F5F5F5] disabled:text-[#666666] ${
                    justAdded
                      ? "border-[#000000] bg-[#FFFFFF] text-[#000000]"
                      : "border-[#000000] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
                  }`}
                >
                  {!isProductAvailable
                    ? "Unavailable"
                    : justAdded
                      ? "Added to Bag"
                      : "Add to Cart"}
                </button>

                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => validateAndAdd(true)}
                  disabled={!isProductAvailable}
                  className="flex-1 cursor-pointer border border-[#000000] bg-[#FFFFFF] py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#000000] transition-colors duration-200 hover:bg-[#000000] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] disabled:cursor-not-allowed disabled:border-[#D4D4D4] disabled:bg-[#F5F5F5] disabled:text-[#666666]"
                >
                  Buy Now
                </button>
              </div>

              <button
                type="button"
                suppressHydrationWarning
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={isWishlisted}
                aria-label={
                  isWishlisted
                    ? `Remove ${product.name} from wishlist`
                    : `Add ${product.name} to wishlist`
                }
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[#D4D4D4] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-colors hover:border-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000]"
              >
                <HeartIcon filled={isWishlisted} className="h-4 w-4" />
                <span>
                  {isWishlisted ? "Saved in Wishlist" : "Add to Wishlist"}
                </span>
              </button>

              {!isSelectionValid && isProductAvailable ? (
                <p className="text-[11px] text-[#666666]">
                  Select a valid option above before adding to cart.
                </p>
              ) : null}
            </div>

            {/* Indian PIN Code Delivery Checker */}
            <DeliveryChecker />

            {/* Seller Information */}
            <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StoreIcon className="h-4 w-4 text-[#000000]" />
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
                    Sold by {sellerInfo.name}
                  </h2>
                </div>

                {sellerInfo.isVerified ? (
                  <span className="inline-flex items-center gap-1 border border-[#000000] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-[#000000]">
                    <ShieldCheckIcon className="h-3 w-3" />
                    <span>Verified Seller</span>
                  </span>
                ) : null}
              </div>

              <p className="mt-2 text-xs text-[#666666]">
                Origin: {sellerInfo.city} · {sellerInfo.dispatchWindow}
              </p>

              {sellerInfo.isSampleData ? (
                <p className="mt-1.5 text-[10px] text-[#666666]">
                  Sample seller profile shown pending marketplace backend
                  integration.
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {/* Product Information Tabs */}
        <ProductInfoTabs product={product} activeSku={activeSku} />

        {/* Related Products + Related Categories */}
        {relatedProducts.length > 0 ? (
          <div className="mt-14 border-t border-[#E5E5E5] pt-12">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
                  Explore Similar Pieces
                </p>
                <h2 className="mt-2 text-xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-2xl">
                  Related Products
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.filter((c) => product.tags.includes(c.slug)).map(
                  (cat) => (
                    <Link
                      key={cat.id}
                      href={cat.href}
                      className="border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:border-[#000000]"
                    >
                      More in {cat.name}
                    </Link>
                  )
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  isWishlisted={wishlistIds.includes(item.id)}
                  onToggleWishlist={toggleWishlist}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
