"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HeartIcon } from "@/components/ui/Icons";
import { calculateDiscountPercent, formatINR } from "@/lib/format";
import type { ProductItem } from "@/types/catalog";

export interface ProductCardProps {
  product: ProductItem;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: ProductItem) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const discountPercent = calculateDiscountPercent(
    product.priceInr,
    product.originalPriceInr
  );

  const handleAdd = () => {
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const productHref = `/products/${product.slug}`;

  return (
    <article className="group flex flex-col border border-[#E5E5E5] bg-[#FFFFFF] transition-colors duration-200 hover:border-[#000000]">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F5F5]">
        <Link
          href={productHref}
          aria-label={`View ${product.name}`}
          className="block h-full w-full focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#000000]"
        >
          <Image
            src={product.imageSrc}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </Link>

        {discountPercent ? (
          <span className="pointer-events-none absolute top-3 left-3 bg-[#000000] px-2 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
            {discountPercent}% OFF
          </span>
        ) : null}

        <button
          type="button"
          suppressHydrationWarning
          onClick={() => onToggleWishlist(product.id)}
          aria-pressed={isWishlisted}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className="absolute top-2.5 right-2.5 flex h-8 w-8 cursor-pointer items-center justify-center border border-[#E5E5E5] bg-[#FFFFFF]/95 text-[#000000] transition-colors hover:border-[#000000] focus-visible:outline-2 focus-visible:outline-[#000000]"
        >
          <HeartIcon filled={isWishlisted} className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#666666]">
            {product.sellerName}
          </p>
          <h3 className="mt-1.5 text-sm font-medium leading-snug text-[#000000]">
            <Link
              href={productHref}
              className="transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-[#000000]"
            >
              {product.name}
            </Link>
          </h3>

          <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
            <span className="text-sm font-semibold text-[#000000]">
              {formatINR(product.priceInr)}
            </span>
            {product.originalPriceInr &&
            product.originalPriceInr > product.priceInr ? (
              <span className="text-xs text-[#666666] line-through">
                {formatINR(product.originalPriceInr)}
              </span>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          suppressHydrationWarning
          onClick={handleAdd}
          disabled={!product.inStock}
          className={`mt-4 w-full cursor-pointer border py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] disabled:cursor-not-allowed disabled:border-[#D4D4D4] disabled:bg-[#F5F5F5] disabled:text-[#666666] ${
            justAdded
              ? "border-[#000000] bg-[#FFFFFF] text-[#000000]"
              : "border-[#000000] bg-[#000000] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
          }`}
        >
          {!product.inStock
            ? "Out of Stock"
            : justAdded
              ? "Added to Bag"
              : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}
