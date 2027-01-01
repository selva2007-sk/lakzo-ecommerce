"use client";

import Link from "next/link";
import { ProductCard } from "@/components/home/ProductCard";
import { useStorefront } from "@/context/StorefrontContext";

export function WishlistPageView() {
  const { wishlistProducts, wishlistIds, toggleWishlist, addToCart } =
    useStorefront();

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
            <li className="font-medium text-[#000000]">Wishlist</li>
          </ol>
        </nav>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E5] pb-6">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
              Saved Pieces
            </p>
            <h1 className="mt-2 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-3xl">
              Wishlist
            </h1>
          </div>

          <p className="text-[11px] uppercase tracking-[0.18em] text-[#666666]">
            {wishlistProducts.length}{" "}
            {wishlistProducts.length === 1 ? "Item" : "Items"}
          </p>
        </div>

        {wishlistProducts.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA] px-6 py-16 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#000000]">
              Your wishlist is empty.
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#666666]">
              Save your favourite fashion pieces and beauty essentials while
              exploring LAKZO.
            </p>
            <Link
              href="/fashion"
              className="mt-6 border border-[#000000] bg-[#000000] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              Explore Collections
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {wishlistProducts.map((product) => (
              <div key={product.id} className="flex flex-col">
                <ProductCard
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={toggleWishlist}
                  onAddToCart={addToCart}
                />
                <div className="flex items-center justify-between border border-t-0 border-[#E5E5E5] bg-[#FAFAFA] px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em]">
                  <Link
                    href={`/products/${product.slug}`}
                    className="text-[#000000] underline underline-offset-4 hover:opacity-75"
                  >
                    View Product
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    className="cursor-pointer text-[#666666] underline underline-offset-4 hover:text-[#000000]"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
