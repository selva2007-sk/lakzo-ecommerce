"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useStorefront } from "@/context/StorefrontContext";
import { getMaxAvailableStock } from "@/hooks/useStorefrontState";
import { evaluateDemoCoupon } from "@/lib/cartTotals";
import { formatINR } from "@/lib/format";

export function CartPageView() {
  const {
    cartItems,
    savedForLaterItems,
    totalCartCount,
    cartTotals,
    updateCartQuantity,
    removeFromCart,
    saveForLater,
    restoreSavedItem,
    removeSavedItem,
    moveCartItemToWishlist,
    applyDemoCoupon,
  } = useStorefront();

  const [couponInput, setCouponInput] = useState(cartTotals.couponCode ?? "");
  const [couponError, setCouponError] = useState<string | null>(null);

  const handleApplyCoupon = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = couponInput.trim();
    if (!trimmed) {
      applyDemoCoupon(null);
      setCouponError(null);
      return;
    }
    const evaluation = evaluateDemoCoupon(
      trimmed,
      cartTotals.sellingSubtotalInr
    );
    if (!evaluation.valid) {
      setCouponError(
        evaluation.message ?? "Demo coupon code is not eligible."
      );
      return;
    }
    setCouponError(null);
    applyDemoCoupon(trimmed);
  };

  return (
    <section className="w-full bg-[#FFFFFF] text-[#000000]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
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
            <li className="font-medium text-[#000000]">Shopping Cart</li>
          </ol>
        </nav>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E5] pb-6">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
              LAKZO Bag
            </p>
            <h1 className="mt-2 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-3xl">
              Shopping Cart
            </h1>
          </div>

          <p className="text-[11px] uppercase tracking-[0.18em] text-[#666666]">
            {totalCartCount} {totalCartCount === 1 ? "Item" : "Items"}
          </p>
        </div>

        {/* Cart Content or Empty State */}
        {cartItems.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] px-6 py-16 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#000000]">
              Your cart is waiting for something special.
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#666666]">
              Explore curated Indian fashion silhouettes and clean beauty
              essentials to add pieces to your bag.
            </p>
            <Link
              href="/fashion"
              className="mt-6 border border-[#000000] bg-[#000000] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Cart Line Items */}
            <div className="lg:col-span-8">
              <ul className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] bg-[#FFFFFF]">
                {cartItems.map((item) => {
                  const { product, quantity, selectedVariant, selectedColor } =
                    item;
                  const maxStock = getMaxAvailableStock(
                    product,
                    selectedVariant
                  );
                  const variantMeta = [selectedColor, selectedVariant]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <li
                      key={item.id}
                      className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:gap-6 sm:p-6"
                    >
                      <Link
                        href={`/products/${product.slug}`}
                        className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden border border-[#E5E5E5] bg-[#F5F5F5] sm:w-28"
                      >
                        <Image
                          src={product.imageSrc}
                          alt={product.imageAlt}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#666666]">
                                {product.sellerName}
                              </p>
                              <Link
                                href={`/products/${product.slug}`}
                                className="mt-1 block text-sm font-semibold text-[#000000] hover:underline"
                              >
                                {product.name}
                              </Link>
                            </div>

                            <div className="text-right">
                              <p className="text-sm font-semibold text-[#000000]">
                                {formatINR(product.priceInr * quantity)}
                              </p>
                              {product.originalPriceInr &&
                              product.originalPriceInr > product.priceInr ? (
                                <p className="text-xs text-[#666666] line-through">
                                  {formatINR(
                                    product.originalPriceInr * quantity
                                  )}
                                </p>
                              ) : null}
                            </div>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#666666]">
                            <span>
                              Option: {variantMeta || "Standard"}
                            </span>
                            <span>Unit: {formatINR(product.priceInr)}</span>
                            <span className="text-[#000000]">
                              {maxStock <= 3
                                ? `Low Stock (${maxStock} left)`
                                : `In Stock (${maxStock} available)`}
                            </span>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#F0F0F0] pt-4">
                          <div className="inline-flex items-center border border-[#000000]">
                            <button
                              type="button"
                              suppressHydrationWarning
                              onClick={() => updateCartQuantity(item.id, -1)}
                              disabled={quantity <= 1}
                              aria-label={`Decrease quantity of ${product.name}`}
                              className="h-8 w-8 cursor-pointer text-xs text-[#000000] hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:text-[#999999]"
                            >
                              -
                            </button>
                            <span
                              aria-label={`Quantity of ${product.name}`}
                              className="min-w-9 text-center text-xs font-medium"
                            >
                              {quantity}
                            </span>
                            <button
                              type="button"
                              suppressHydrationWarning
                              onClick={() => updateCartQuantity(item.id, 1)}
                              disabled={quantity >= maxStock}
                              aria-label={`Increase quantity of ${product.name}`}
                              className="h-8 w-8 cursor-pointer text-xs text-[#000000] hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:text-[#999999]"
                            >
                              +
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium uppercase tracking-[0.14em]">
                            <button
                              type="button"
                              onClick={() => saveForLater(item.id)}
                              className="cursor-pointer text-[#000000] underline underline-offset-4 hover:opacity-70"
                            >
                              Save for Later
                            </button>
                            <button
                              type="button"
                              onClick={() => moveCartItemToWishlist(item.id)}
                              className="cursor-pointer text-[#000000] underline underline-offset-4 hover:opacity-70"
                            >
                              Move to Wishlist
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              className="cursor-pointer text-[#666666] underline underline-offset-4 hover:text-[#000000]"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Order Summary */}
            <aside
              aria-label="Order Summary"
              className="border border-[#000000] bg-[#FFFFFF] p-6 lg:sticky lg:top-24 lg:col-span-4"
            >
              <h2 className="border-b border-[#E5E5E5] pb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#000000]">
                Order Summary
              </h2>

              <dl className="mt-5 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-[#666666]">Subtotal (MRP)</dt>
                  <dd className="font-medium text-[#000000]">
                    {formatINR(cartTotals.mrpTotalInr)}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-[#666666]">Product Discount</dt>
                  <dd className="font-medium text-[#000000]">
                    {cartTotals.productDiscountInr > 0
                      ? `-${formatINR(cartTotals.productDiscountInr)}`
                      : formatINR(0)}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-[#666666]">
                    Coupon Discount (Demo Placeholder)
                  </dt>
                  <dd className="font-medium text-[#000000]">
                    {cartTotals.couponDiscountInr > 0
                      ? `-${formatINR(cartTotals.couponDiscountInr)}`
                      : formatINR(0)}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-[#666666]">Delivery Fee (Placeholder)</dt>
                  <dd className="text-[11px] text-[#666666]">
                    Calculated at checkout
                  </dd>
                </div>

                <div className="flex items-center justify-between border-t border-[#E5E5E5] pt-4 text-sm font-bold text-[#000000]">
                  <dt className="uppercase tracking-[0.14em]">
                    Estimated Total
                  </dt>
                  <dd>{formatINR(cartTotals.estimatedTotalInr)}</dd>
                </div>
              </dl>

              {/* Demo Coupon Placeholder Form */}
              <form onSubmit={handleApplyCoupon} className="mt-6 space-y-2">
                <label
                  htmlFor="cart-coupon"
                  className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[#666666]"
                >
                  Promo Code (Demo Placeholder)
                </label>
                <div className="flex gap-2">
                  <input
                    id="cart-coupon"
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value);
                      if (couponError) setCouponError(null);
                    }}
                    placeholder="Try LAKZO10"
                    className="min-w-0 flex-1 border border-[#D4D4D4] px-3 py-2 text-xs uppercase focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
                  >
                    Apply
                  </button>
                </div>
                {couponError ? (
                  <p role="alert" className="text-[11px] text-[#000000]">
                    {couponError}
                  </p>
                ) : null}
                {cartTotals.couponCode ? (
                  <div className="flex items-center justify-between text-[11px] text-[#000000]">
                    <span>Applied: {cartTotals.couponCode} (10% demo)</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCouponInput("");
                        applyDemoCoupon(null);
                      }}
                      className="cursor-pointer underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </form>

              <p className="mt-5 border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-[11px] leading-relaxed text-[#666666]">
                Demo order calculations — real shipping charges, taxes, and
                payment processing will be connected at checkout integration.
              </p>

              <Link
                href="/checkout"
                className="mt-4 block w-full border border-[#000000] bg-[#000000] py-3.5 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Proceed to Checkout
              </Link>
              <Link
                href="/fashion"
                className="mt-2.5 block w-full border border-[#000000] bg-[#FFFFFF] py-3 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#000000] transition-colors hover:bg-[#F5F5F5]"
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}

        {/* Saved for Later Section */}
        {savedForLaterItems.length > 0 ? (
          <div className="mt-14 border-t border-[#E5E5E5] pt-10">
            <h2 className="text-lg font-bold uppercase tracking-[0.14em] text-[#000000]">
              Saved for Later ({savedForLaterItems.length})
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {savedForLaterItems.map((item) => (
                <article
                  key={`saved-${item.id}`}
                  className="flex flex-col justify-between border border-[#E5E5E5] bg-[#FFFFFF] p-4"
                >
                  <div className="flex items-start gap-4">
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="relative aspect-[3/4] w-16 shrink-0 border border-[#E5E5E5] bg-[#F5F5F5]"
                    >
                      <Image
                        src={item.product.imageSrc}
                        alt={item.product.imageAlt}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                        {item.product.sellerName}
                      </p>
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="mt-1 block truncate text-xs font-medium text-[#000000] hover:underline"
                      >
                        {item.product.name}
                      </Link>
                      <p className="mt-1 text-xs font-semibold text-[#000000]">
                        {formatINR(item.product.priceInr)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-3 border-t border-[#F0F0F0] pt-3">
                    <button
                      type="button"
                      onClick={() => restoreSavedItem(item.id)}
                      className="flex-1 cursor-pointer border border-[#000000] bg-[#000000] py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
                    >
                      Restore to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSavedItem(item.id)}
                      className="cursor-pointer text-[11px] text-[#666666] underline underline-offset-2 hover:text-[#000000]"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
