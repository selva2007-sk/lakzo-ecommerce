"use client";

import Image from "next/image";
import { CloseIcon } from "@/components/ui/Icons";
import { calculateDiscountPercent, formatINR } from "@/lib/format";
import type { SellerProductRecord } from "@/types/seller";

export function SellerProductPreviewModal({
  product,
  onClose,
}: {
  product: Omit<SellerProductRecord, "id" | "updatedAt" | "unitsSoldDemo"> & {
    id?: string;
  };
  onClose: () => void;
}) {
  const discount = calculateDiscountPercent(
    product.sellingPriceInr,
    product.originalPriceInr
  );
  const coverSrc = product.images[0] || "/images/cat-fashion.jpg";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Product preview: ${product.name}`}
    >
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto border border-[#000000] bg-[#FFFFFF] p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E5] pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#666666]">
              Marketplace Preview · {product.approvalStatus}
            </p>
            <h2 className="mt-1 text-base font-bold uppercase tracking-[0.12em] text-[#000000] sm:text-lg">
              {product.name || "Untitled Product"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#E5E5E5] text-[#000000] hover:border-[#000000]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-12">
          <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#E5E5E5] bg-[#F5F5F5] sm:col-span-5">
            <Image
              src={coverSrc}
              alt={product.name || "Product preview image"}
              fill
              sizes="260px"
              className="object-cover"
            />
          </div>

          <div className="space-y-4 sm:col-span-7">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#666666]">
                {product.brand} · {product.category.toUpperCase()} /{" "}
                {product.subCategory} · {product.gender}
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                <span className="text-lg font-bold text-[#000000]">
                  {formatINR(product.sellingPriceInr || 0)}
                </span>
                {product.originalPriceInr &&
                product.originalPriceInr > product.sellingPriceInr ? (
                  <span className="text-xs text-[#666666] line-through">
                    {formatINR(product.originalPriceInr)}
                  </span>
                ) : null}
                {discount ? (
                  <span className="border border-[#000000] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#000000]">
                    {discount}% OFF
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-[11px] text-[#666666]">
                SKU: {product.sku || "—"} · Total Stock: {product.stockQuantity} units
              </p>
            </div>

            <p className="text-xs leading-relaxed text-[#666666]">
              {product.description}
            </p>

            {product.variants.length > 0 ? (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#000000]">
                  Variants ({product.variants.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <span
                      key={variant.id}
                      className="border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[11px] text-[#000000]"
                    >
                      {product.category === "fashion"
                        ? `${variant.size} / ${variant.color}`
                        : [variant.shade, variant.volume, variant.variantLabel]
                            .filter(Boolean)
                            .join(" · ")}{" "}
                      ({variant.stock})
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {product.specifications.length > 0 ? (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#000000]">
                  Specifications
                </p>
                <dl className="mt-2 divide-y divide-[#E5E5E5] border border-[#E5E5E5] text-xs">
                  {product.specifications.map((spec, idx) => (
                    <div
                      key={`${spec.label}-${idx}`}
                      className="flex justify-between gap-4 px-3 py-2"
                    >
                      <dt className="text-[#666666]">{spec.label}</dt>
                      <dd className="font-medium text-[#000000]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
