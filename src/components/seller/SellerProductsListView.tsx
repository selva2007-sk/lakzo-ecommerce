"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useSeller } from "@/context/SellerContext";
import { calculateDiscountPercent, formatINR } from "@/lib/format";
import type {
  SellerProductApprovalStatus,
  SellerProductDomain,
  SellerProductRecord,
} from "@/types/seller";
import { SellerProductPreviewModal } from "./SellerProductPreviewModal";

const APPROVAL_FILTERS: readonly ("All" | SellerProductApprovalStatus)[] = [
  "All",
  "Approved",
  "Pending Approval",
  "Draft",
  "Changes Requested",
  "Rejected",
];

export function SellerProductsListView() {
  const { products, deleteProduct, updateProductApprovalStatus } = useSeller();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | SellerProductDomain
  >("all");
  const [approvalFilter, setApprovalFilter] = useState<
    "All" | SellerProductApprovalStatus
  >("All");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [previewProduct, setPreviewProduct] =
    useState<SellerProductRecord | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (approvalFilter !== "All" && item.approvalStatus !== approvalFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.subCategory.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, approvalFilter]);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-4 border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <input
            type="search"
            aria-label="Search seller products"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product, SKU, or subcategory..."
            className="w-full min-w-[200px] flex-1 border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000] sm:max-w-xs"
          />

          <select
            aria-label="Filter by product domain"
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
            aria-label="Filter by approval status"
            value={approvalFilter}
            onChange={(e) =>
              setApprovalFilter(
                e.target.value as "All" | SellerProductApprovalStatus
              )
            }
            className="border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2.5 text-xs text-[#000000]"
          >
            {APPROVAL_FILTERS.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All Statuses" : status}
              </option>
            ))}
          </select>
        </div>

        <Link
          href="/seller/products/add"
          className="border border-[#000000] bg-[#000000] px-5 py-2.5 text-center text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
        >
          + Add New Product
        </Link>
      </div>

      {actionMsg ? (
        <div
          role="status"
          className="border border-[#000000] bg-[#FAFAFA] px-4 py-3 text-xs text-[#000000]"
        >
          {actionMsg}
        </div>
      ) : null}

      {filteredProducts.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#000000]">
            No seller products match your filters
          </p>
          <p className="mt-2 text-xs text-[#666666]">
            Clear your search or create a new Fashion or Beauty listing.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategoryFilter("all");
                setApprovalFilter("All");
              }}
              className="cursor-pointer border border-[#E5E5E5] px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-[#000000]"
            >
              Reset Filters
            </button>
            <Link
              href="/seller/products/add"
              className="border border-[#000000] bg-[#000000] px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-[#FFFFFF]"
            >
              Add Product
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#E5E5E5] bg-[#FFFFFF]">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-[10px] uppercase tracking-[0.16em] text-[#666666]">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Pricing</th>
                <th className="px-4 py-3">Variants &amp; Stock</th>
                <th className="px-4 py-3">Approval</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5]">
              {filteredProducts.map((product) => {
                const discount = calculateDiscountPercent(
                  product.sellingPriceInr,
                  product.originalPriceInr
                );
                const isConfirming = confirmDeleteId === product.id;

                return (
                  <tr key={product.id} className="align-top">
                    <td className="px-4 py-4">
                      <div className="flex items-start gap-3">
                        <div className="relative h-14 w-11 shrink-0 overflow-hidden border border-[#E5E5E5] bg-[#F5F5F5]">
                          <Image
                            src={product.images[0] || "/images/cat-fashion.jpg"}
                            alt={product.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#000000]">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#666666]">
                            {product.brand} · SKU: {product.sku}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium uppercase text-[#000000]">
                        {product.category}
                      </p>
                      <p className="text-[11px] text-[#666666]">
                        {product.subCategory} · {product.gender}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#000000]">
                        {formatINR(product.sellingPriceInr)}
                      </p>
                      {product.originalPriceInr &&
                      product.originalPriceInr > product.sellingPriceInr ? (
                        <p className="text-[11px] text-[#666666]">
                          <span className="line-through">
                            {formatINR(product.originalPriceInr)}
                          </span>
                          {discount ? ` · ${discount}% off` : ""}
                        </p>
                      ) : null}
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-[#000000]">
                        {product.stockQuantity} units
                      </p>
                      <p className="text-[11px] text-[#666666]">
                        {product.variants.length} variant(s)
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-block border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#000000]">
                        {product.approvalStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right">
                      {!isConfirming ? (
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewProduct(product)}
                            className="cursor-pointer border border-[#E5E5E5] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#000000] hover:border-[#000000]"
                          >
                            Preview
                          </button>
                          <Link
                            href={`/seller/products/${product.id}/edit`}
                            className="border border-[#000000] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                          >
                            Edit
                          </Link>
                          {product.approvalStatus === "Draft" ||
                          product.approvalStatus === "Changes Requested" ? (
                            <button
                              type="button"
                              onClick={() => {
                                updateProductApprovalStatus(
                                  product.id,
                                  "Pending Approval"
                                );
                                setActionMsg(
                                  `Submitted "${product.name}" for catalog approval review (demo status).`
                                );
                              }}
                              className="cursor-pointer border border-[#000000] bg-[#000000] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#FFFFFF]"
                            >
                              Submit Approval
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            className="cursor-pointer border border-[#E5E5E5] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                          >
                            Delete
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2 border border-[#000000] bg-[#FAFAFA] px-2.5 py-1.5">
                          <span className="text-[10px] text-[#000000]">
                            Delete listing?
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(product.id);
                              setConfirmDeleteId(null);
                              setActionMsg(
                                `Removed "${product.name}" from demo seller catalog.`
                              );
                            }}
                            className="cursor-pointer bg-[#000000] px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#FFFFFF]"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer text-[10px] uppercase tracking-[0.12em] text-[#666666]"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {previewProduct ? (
        <SellerProductPreviewModal
          product={previewProduct}
          onClose={() => setPreviewProduct(null)}
        />
      ) : null}
    </div>
  );
}
