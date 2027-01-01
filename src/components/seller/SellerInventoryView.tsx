"use client";

import { useMemo, useState } from "react";
import { useSeller } from "@/context/SellerContext";
import type { SellerProductDomain } from "@/types/seller";

export function SellerInventoryView() {
  const { products, settings, updateInventoryStock } = useSeller();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | SellerProductDomain
  >("all");
  const [stockStateFilter, setStockStateFilter] = useState<
    "all" | "low" | "out"
  >("all");
  const [stockNotice, setStockNotice] = useState<string | null>(null);

  const threshold = settings.lowStockThreshold;

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) {
        return false;
      }
      if (
        stockStateFilter === "out" &&
        p.stockQuantity !== 0 &&
        !p.variants.some((v) => v.stock === 0)
      ) {
        return false;
      }
      if (
        stockStateFilter === "low" &&
        p.stockQuantity > threshold &&
        !p.variants.some((v) => v.stock > 0 && v.stock <= threshold)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q))
      );
    });
  }, [products, search, categoryFilter, stockStateFilter, threshold]);

  const totalUnits = products.reduce((sum, p) => sum + p.stockQuantity, 0);
  const outOfStockVariants = products.reduce(
    (sum, p) =>
      sum +
      (p.variants.length > 0
        ? p.variants.filter((v) => v.stock === 0).length
        : p.stockQuantity === 0
          ? 1
          : 0),
    0
  );
  const lowStockVariants = products.reduce(
    (sum, p) =>
      sum +
      (p.variants.length > 0
        ? p.variants.filter((v) => v.stock > 0 && v.stock <= threshold).length
        : p.stockQuantity > 0 && p.stockQuantity <= threshold
          ? 1
          : 0),
    0
  );

  const handleAdjust = (
    productId: string,
    variantId: string | null,
    nextVal: number,
    label: string
  ) => {
    const safeVal = Math.max(0, Math.floor(Number(nextVal) || 0));
    updateInventoryStock(productId, variantId, safeVal);
    setStockNotice(`Updated stock for ${label} to ${safeVal} units.`);
  };

  return (
    <div className="space-y-6">
      {/* Stock KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-4">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
            Total Available Units
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#000000]">
            {totalUnits}
          </p>
        </div>
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-4">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
            Low-Stock SKUs (&le; {threshold})
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#000000]">
            {lowStockVariants}
          </p>
        </div>
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-4">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
            Out-of-Stock SKUs (0 units)
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#000000]">
            {outOfStockVariants}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 border border-[#E5E5E5] bg-[#FFFFFF] p-4">
        <input
          type="search"
          aria-label="Search inventory"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product or variant SKU..."
          className="w-full min-w-[200px] flex-1 border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] sm:max-w-xs"
        />

        <select
          aria-label="Inventory category filter"
          value={categoryFilter}
          onChange={(e) =>
            setCategoryFilter(e.target.value as "all" | SellerProductDomain)
          }
          className="border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2.5 text-xs text-[#000000]"
        >
          <option value="all">All Categories</option>
          <option value="fashion">Fashion</option>
          <option value="beauty">Beauty</option>
        </select>

        <select
          aria-label="Stock alert filter"
          value={stockStateFilter}
          onChange={(e) =>
            setStockStateFilter(e.target.value as "all" | "low" | "out")
          }
          className="border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2.5 text-xs text-[#000000]"
        >
          <option value="all">All Stock Levels</option>
          <option value="low">Low Stock Only</option>
          <option value="out">Out of Stock Only</option>
        </select>
      </div>

      {stockNotice ? (
        <div
          role="status"
          className="border border-[#000000] bg-[#FAFAFA] px-4 py-3 text-xs text-[#000000]"
        >
          {stockNotice}
        </div>
      ) : null}

      {filteredProducts.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-8 text-center text-xs text-[#666666]">
          No inventory SKUs match your search or stock filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProducts.map((product) => {
            const productBadge =
              product.stockQuantity === 0
                ? "Out of Stock"
                : product.stockQuantity <= threshold
                  ? "Low Stock"
                  : "In Stock";

            return (
              <section
                key={product.id}
                className="border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#000000]">
                      {product.name}
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[#666666]">
                      {product.category.toUpperCase()} / {product.subCategory} ·
                      Base SKU: {product.sku}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-[#000000]">
                      Total: {product.stockQuantity} units
                    </span>
                    <span
                      className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                        product.stockQuantity === 0
                          ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                          : product.stockQuantity <= threshold
                            ? "border-[#000000] bg-[#FFFFFF] text-[#000000]"
                            : "border-[#E5E5E5] bg-[#FAFAFA] text-[#666666]"
                      }`}
                    >
                      {productBadge}
                    </span>
                  </div>
                </div>

                {product.variants.length > 0 ? (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#E5E5E5] text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                          <th className="py-2 pr-3">Variant</th>
                          <th className="py-2 pr-3">SKU</th>
                          <th className="py-2 pr-3">Status</th>
                          <th className="py-2 text-right">Update Stock</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E5E5]">
                        {product.variants.map((variant) => {
                          const vLabel =
                            product.category === "fashion"
                              ? `${variant.size ?? ""} · ${variant.color ?? ""}`
                              : [
                                  variant.shade,
                                  variant.volume,
                                  variant.variantLabel,
                                ]
                                  .filter(Boolean)
                                  .join(" · ");
                          const vStatus =
                            variant.stock === 0
                              ? "Out of Stock"
                              : variant.stock <= threshold
                                ? "Low Stock"
                                : "Available";

                          return (
                            <tr key={variant.id}>
                              <td className="py-2.5 pr-3 font-medium text-[#000000]">
                                {vLabel}
                              </td>
                              <td className="py-2.5 pr-3 text-[#666666]">
                                {variant.sku}
                              </td>
                              <td className="py-2.5 pr-3">
                                <span
                                  className={`inline-block border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${
                                    variant.stock === 0
                                      ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                                      : variant.stock <= threshold
                                        ? "border-[#000000] text-[#000000]"
                                        : "border-[#E5E5E5] text-[#666666]"
                                  }`}
                                >
                                  {vStatus}
                                </span>
                              </td>
                              <td className="py-2.5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={variant.stock <= 0}
                                    aria-label={`Decrease stock for ${variant.sku}`}
                                    onClick={() =>
                                      handleAdjust(
                                        product.id,
                                        variant.id,
                                        variant.stock - 1,
                                        variant.sku
                                      )
                                    }
                                    className="h-7 w-7 cursor-pointer border border-[#D4D4D4] text-xs text-[#000000] hover:border-[#000000] disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    -
                                  </button>
                                  <input
                                    type="number"
                                    min={0}
                                    aria-label={`Stock quantity for ${variant.sku}`}
                                    value={variant.stock}
                                    onChange={(e) =>
                                      handleAdjust(
                                        product.id,
                                        variant.id,
                                        Number(e.target.value),
                                        variant.sku
                                      )
                                    }
                                    className="h-7 w-16 border border-[#D4D4D4] px-2 text-center text-xs text-[#000000]"
                                  />
                                  <button
                                    type="button"
                                    aria-label={`Increase stock for ${variant.sku}`}
                                    onClick={() =>
                                      handleAdjust(
                                        product.id,
                                        variant.id,
                                        variant.stock + 1,
                                        variant.sku
                                      )
                                    }
                                    className="h-7 w-7 cursor-pointer border border-[#D4D4D4] text-xs text-[#000000] hover:border-[#000000]"
                                  >
                                    +
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-[#666666]">
                      No sub-variants configured
                    </span>
                    <input
                      type="number"
                      min={0}
                      aria-label={`Stock quantity for ${product.sku}`}
                      value={product.stockQuantity}
                      onChange={(e) =>
                        handleAdjust(
                          product.id,
                          null,
                          Number(e.target.value),
                          product.sku
                        )
                      }
                      className="h-8 w-20 border border-[#D4D4D4] px-2 text-center text-xs text-[#000000]"
                    />
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
