"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { CloseIcon } from "@/components/ui/Icons";
import { formatINR } from "@/lib/format";
import type { ActiveDrawer } from "@/hooks/useStorefrontState";
import type { CartItem, ProductItem } from "@/types/catalog";

export interface StorefrontDrawersProps {
  activeDrawer: ActiveDrawer;
  onClose: () => void;
  cartItems: readonly CartItem[];
  cartSubtotalInr: number;
  onUpdateCartQuantity: (productId: string, delta: number) => void;
  onRemoveFromCart: (productId: string) => void;
  wishlistProducts: readonly ProductItem[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: ProductItem) => void;
}

export function StorefrontDrawers({
  activeDrawer,
  onClose,
  cartItems,
  cartSubtotalInr,
  onUpdateCartQuantity,
  onRemoveFromCart,
  wishlistProducts,
  onToggleWishlist,
  onAddToCart,
}: StorefrontDrawersProps) {
  useEffect(() => {
    if (!activeDrawer) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeDrawer, onClose]);

  if (!activeDrawer) {
    return null;
  }

  const title =
    activeDrawer === "cart"
      ? "Shopping Bag"
      : activeDrawer === "wishlist"
        ? "Wishlist"
        : "LAKZO Account";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-[#000000]/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col justify-between bg-[#FFFFFF] px-6 py-6 text-[#000000]">
        <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.24em]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#000000] focus-visible:outline-2 focus-visible:outline-[#000000]"
          >
            <CloseIcon />
          </button>
        </div>

        {activeDrawer === "cart" ? (
          <>
            <div className="flex-1 overflow-y-auto py-6">
              {cartItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#000000]">
                    Your bag is empty
                  </p>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#666666]">
                    Explore our curated fashion and beauty pieces to add items to
                    your bag.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#E5E5E5]">
                  {cartItems.map((item) => {
                    const { product, quantity, selectedVariant, selectedColor } =
                      item;
                    const variantMeta = [selectedColor, selectedVariant]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                    <li
                      key={item.id}
                      className="flex items-start gap-4 py-4 first:pt-0"
                    >
                      <div className="relative h-20 w-16 shrink-0 border border-[#E5E5E5] bg-[#F5F5F5]">
                        <Image
                          src={product.imageSrc}
                          alt={product.imageAlt}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                          {product.sellerName}
                        </p>
                        <p className="mt-1 truncate text-xs font-medium text-[#000000]">
                          {product.name}
                        </p>
                        {variantMeta ? (
                          <p className="mt-0.5 text-[11px] text-[#666666]">
                            {variantMeta}
                          </p>
                        ) : null}
                        <p className="mt-1 text-xs font-medium text-[#000000]">
                          {formatINR(product.priceInr)}
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#D4D4D4]">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCartQuantity(item.id, -1)
                              }
                              aria-label={`Decrease quantity of ${product.name}`}
                              className="h-7 w-7 cursor-pointer text-xs text-[#000000] hover:bg-[#F5F5F5]"
                            >
                              -
                            </button>
                            <span className="px-2.5 text-xs">{quantity}</span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCartQuantity(item.id, 1)
                              }
                              aria-label={`Increase quantity of ${product.name}`}
                              className="h-7 w-7 cursor-pointer text-xs text-[#000000] hover:bg-[#F5F5F5]"
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveFromCart(item.id)}
                            className="cursor-pointer text-[11px] text-[#666666] underline underline-offset-2 hover:text-[#000000]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="border-t border-[#E5E5E5] pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.16em] text-[#666666]">
                  Subtotal
                </span>
                <span className="text-sm font-semibold text-[#000000]">
                  {formatINR(cartSubtotalInr)}
                </span>
              </div>
              <p className="mt-2 text-[11px] text-[#666666]">
                Demo checkout flow available; live payment processing will be
                enabled in the next stage.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                {cartItems.length > 0 ? (
                  <Link
                    href="/checkout"
                    onClick={onClose}
                    className="block w-full border border-[#000000] bg-[#000000] px-5 py-3 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    Proceed to Checkout
                  </Link>
                ) : null}
                <Link
                  href="/cart"
                  onClick={onClose}
                  className="block w-full border border-[#000000] bg-[#FFFFFF] px-5 py-3 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
                >
                  View Full Bag
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full cursor-pointer border border-[#D4D4D4] bg-[#FFFFFF] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#000000] transition-colors hover:border-[#000000]"
                >
                  Continue Exploring
                </button>
              </div>
            </div>
          </>
        ) : null}

        {activeDrawer === "wishlist" ? (
          <div className="flex-1 overflow-y-auto py-6">
            {wishlistProducts.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="text-xs uppercase tracking-[0.2em] text-[#000000]">
                  No saved items yet
                </p>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#666666]">
                  Tap the heart icon on any product to save pieces to your
                  wishlist.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E5E5E5]">
                {wishlistProducts.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-start gap-4 py-4 first:pt-0"
                  >
                    <div className="relative h-20 w-16 shrink-0 border border-[#E5E5E5] bg-[#F5F5F5]">
                      <Image
                        src={product.imageSrc}
                        alt={product.imageAlt}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                        {product.sellerName}
                      </p>
                      <p className="mt-1 truncate text-xs font-medium text-[#000000]">
                        {product.name}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#000000]">
                        {formatINR(product.priceInr)}
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onAddToCart(product)}
                          className="cursor-pointer border border-[#000000] bg-[#000000] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
                        >
                          Add to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          className="cursor-pointer text-[11px] text-[#666666] underline underline-offset-2 hover:text-[#000000]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 border-t border-[#E5E5E5] pt-4">
              <Link
                href="/wishlist"
                onClick={onClose}
                className="block w-full border border-[#000000] bg-[#000000] px-5 py-3 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                View Full Wishlist
              </Link>
            </div>
          </div>
        ) : null}

        {activeDrawer === "account" ? (
          <div className="flex flex-1 flex-col justify-center py-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#000000]">
              LAKZO Member Access
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#666666]">
              Sign in or create an account to explore the customer
              authentication flow (frontend demo). Your bag and wishlist stay
              active for this session.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                href="/account"
                onClick={onClose}
                className="border border-[#000000] bg-[#000000] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Account Dashboard
              </Link>
              <Link
                href="/login"
                onClick={onClose}
                className="border border-[#000000] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={onClose}
                className="border border-[#D4D4D4] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-colors hover:border-[#000000]"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
