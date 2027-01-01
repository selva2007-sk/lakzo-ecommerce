"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useSeller } from "@/context/SellerContext";
import {
  BEAUTY_SUBCATEGORIES,
  FASHION_SUBCATEGORIES,
  SAMPLE_PRODUCT_IMAGE_PRESETS,
} from "@/data/seller";
import { calculateDiscountPercent } from "@/lib/format";
import {
  computeProductTotalStock,
  validateSellerProduct,
  type SellerProductInput,
} from "@/lib/sellerValidation";
import type {
  SellerGenderTarget,
  SellerProductApprovalStatus,
  SellerProductDomain,
  SellerProductRecord,
  SellerProductSpecification,
  SellerProductVariant,
} from "@/types/seller";
import { SellerProductPreviewModal } from "./SellerProductPreviewModal";

const EMPTY_FORM = (defaultBrand: string): SellerProductInput => ({
  name: "",
  description: "",
  category: "fashion",
  subCategory: FASHION_SUBCATEGORIES[1],
  brand: defaultBrand,
  gender: "Women",
  sellingPriceInr: 1999,
  originalPriceInr: 2499,
  sku: "",
  images: [SAMPLE_PRODUCT_IMAGE_PRESETS[0].src],
  variants: [
    {
      id: "var-initial-1",
      domain: "fashion",
      size: "M",
      color: "Black",
      sku: "",
      priceInr: 1999,
      stock: 10,
    },
  ],
  specifications: [{ label: "Material / Formula", value: "" }],
  stockQuantity: 10,
  approvalStatus: "Draft",
});

export function SellerProductForm({
  productId,
}: {
  productId?: string;
}) {
  const router = useRouter();
  const { products, storeProfile, addProduct, updateProduct } = useSeller();

  const existing: SellerProductRecord | undefined = productId
    ? products.find((p) => p.id === productId)
    : undefined;

  const [form, setForm] = useState<SellerProductInput>(() => {
    if (existing) {
      return {
        name: existing.name,
        description: existing.description,
        category: existing.category,
        subCategory: existing.subCategory,
        brand: existing.brand,
        gender: existing.gender,
        sellingPriceInr: existing.sellingPriceInr,
        originalPriceInr: existing.originalPriceInr,
        sku: existing.sku,
        images: [...existing.images],
        variants: existing.variants.map((v) => ({ ...v })),
        specifications: existing.specifications.map((s) => ({ ...s })),
        stockQuantity: existing.stockQuantity,
        approvalStatus: existing.approvalStatus,
      };
    }
    return EMPTY_FORM(storeProfile.storeName);
  });

  const [imageUrlInput, setImageUrlInput] = useState("");
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [showPreview, setShowPreview] = useState(false);

  if (productId && !existing) {
    return (
      <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-8 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#000000]">
          Product Record Not Found
        </p>
        <p className="mt-2 text-xs text-[#666666]">
          The requested SKU ({productId}) does not exist in your local demo
          catalog.
        </p>
        <Link
          href="/seller/products"
          className="mt-5 inline-block border border-[#000000] bg-[#000000] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF]"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const subCategories =
    form.category === "fashion" ? FASHION_SUBCATEGORIES : BEAUTY_SUBCATEGORIES;

  const totalComputedStock = computeProductTotalStock(
    form.variants,
    form.stockQuantity
  );
  const discountPercent = calculateDiscountPercent(
    form.sellingPriceInr,
    form.originalPriceInr
  );

  const handleCategoryChange = (nextCategory: SellerProductDomain) => {
    const defaultSub =
      nextCategory === "fashion"
        ? FASHION_SUBCATEGORIES[0]
        : BEAUTY_SUBCATEGORIES[0];
    setForm((prev) => ({
      ...prev,
      category: nextCategory,
      subCategory: defaultSub,
      variants: prev.variants.map((v) => ({
        ...v,
        domain: nextCategory,
        size: nextCategory === "fashion" ? v.size || "M" : undefined,
        color: nextCategory === "fashion" ? v.color || "Black" : undefined,
        shade: nextCategory === "beauty" ? v.shade || "Universal" : undefined,
        volume: nextCategory === "beauty" ? v.volume || "30 ml" : undefined,
      })),
    }));
  };

  const addVariantRow = () => {
    const newVariant: SellerProductVariant =
      form.category === "fashion"
        ? {
            id: `var-${Date.now().toString(36)}-${form.variants.length}`,
            domain: "fashion",
            size: "L",
            color: "Ivory",
            sku: form.sku ? `${form.sku}-V${form.variants.length + 1}` : "",
            priceInr: form.sellingPriceInr || 999,
            stock: 5,
          }
        : {
            id: `var-${Date.now().toString(36)}-${form.variants.length}`,
            domain: "beauty",
            shade: "01 Natural",
            volume: "50 ml",
            variantLabel: "Standard Pack",
            sku: form.sku ? `${form.sku}-V${form.variants.length + 1}` : "",
            priceInr: form.sellingPriceInr || 999,
            stock: 5,
          };
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, newVariant],
    }));
  };

  const updateVariant = (
    variantId: string,
    patch: Partial<SellerProductVariant>
  ) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v) =>
        v.id === variantId ? { ...v, ...patch } : v
      ),
    }));
  };

  const removeVariant = (variantId: string) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((v) => v.id !== variantId),
    }));
  };

  const addSpecRow = () => {
    setForm((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { label: "", value: "" }],
    }));
  };

  const updateSpecRow = (
    idx: number,
    patch: Partial<SellerProductSpecification>
  ) => {
    setForm((prev) => ({
      ...prev,
      specifications: prev.specifications.map((s, i) =>
        i === idx ? { ...s, ...patch } : s
      ),
    }));
  };

  const removeSpecRow = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== idx),
    }));
  };

  const submitWithApproval = (targetStatus: SellerProductApprovalStatus) => {
    const cleanedSpecs = form.specifications.filter(
      (s) => s.label.trim() && s.value.trim()
    );
    const payload: SellerProductInput = {
      ...form,
      specifications: cleanedSpecs,
      stockQuantity: totalComputedStock,
      approvalStatus: targetStatus,
    };

    const validation = validateSellerProduct(payload);
    if (!validation.isValid) {
      setErrors(validation.fieldErrors);
      return;
    }

    setErrors({});
    if (existing) {
      updateProduct(existing.id, payload);
    } else {
      addProduct(payload);
    }
    router.push("/seller/products");
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitWithApproval(existing ? form.approvalStatus : "Pending Approval");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/seller/products"
          className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#666666] hover:text-[#000000]"
        >
          &larr; Back to Product Catalog
        </Link>

        <button
          type="button"
          onClick={() => setShowPreview(true)}
          className="cursor-pointer border border-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
        >
          Preview Listing
        </button>
      </div>

      <form onSubmit={handleFormSubmit} noValidate className="space-y-8">
        {/* Core Information */}
        <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6">
          <h2 className="border-b border-[#E5E5E5] pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
            Product Details
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label
                htmlFor="prod-name"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Product Name
              </label>
              <input
                id="prod-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Tailored Raw Linen Jacket"
                className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000]"
              />
              {errors.name ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label
                htmlFor="prod-desc"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Product Description
              </label>
              <textarea
                id="prod-desc"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Describe silhouette, fabric/formulation, finish, and care..."
                className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000]"
              />
              {errors.description ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {errors.description}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-category"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Category
              </label>
              <select
                id="prod-category"
                value={form.category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as SellerProductDomain)
                }
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000]"
              >
                <option value="fashion">Fashion</option>
                <option value="beauty">Beauty</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-subcategory"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Subcategory
              </label>
              <select
                id="prod-subcategory"
                value={form.subCategory}
                onChange={(e) =>
                  setForm((p) => ({ ...p, subCategory: e.target.value }))
                }
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000]"
              >
                {subCategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-brand"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Brand
              </label>
              <input
                id="prod-brand"
                type="text"
                value={form.brand}
                onChange={(e) =>
                  setForm((p) => ({ ...p, brand: e.target.value }))
                }
                className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000]"
              />
              {errors.brand ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {errors.brand}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-gender"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Gender / Audience
              </label>
              <select
                id="prod-gender"
                value={form.gender}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    gender: e.target.value as SellerGenderTarget,
                  }))
                }
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000]"
              >
                <option value="Women">Women</option>
                <option value="Men">Men</option>
                <option value="Kids">Kids</option>
                <option value="Unisex">Unisex</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:col-span-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="prod-selling-price"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  Selling Price (INR)
                </label>
                <input
                  id="prod-selling-price"
                  type="number"
                  min={1}
                  value={form.sellingPriceInr}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      sellingPriceInr: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000]"
                />
                {errors.sellingPriceInr ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {errors.sellingPriceInr}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="prod-original-price"
                  className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                >
                  Original MRP (INR)
                </label>
                <input
                  id="prod-original-price"
                  type="number"
                  min={0}
                  value={form.originalPriceInr ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      originalPriceInr: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    }))
                  }
                  className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000]"
                />
                {errors.originalPriceInr ? (
                  <p role="alert" className="text-xs text-[#000000]">
                    {errors.originalPriceInr}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col justify-end border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-2.5">
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                  Calculated Discount
                </span>
                <span className="mt-1 text-xs font-semibold text-[#000000]">
                  {discountPercent ? `${discountPercent}% OFF` : "No discount"}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-sku"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Base SKU
              </label>
              <input
                id="prod-sku"
                type="text"
                value={form.sku}
                onChange={(e) =>
                  setForm((p) => ({ ...p, sku: e.target.value.toUpperCase() }))
                }
                placeholder="AUR-LJK-09"
                className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs uppercase text-[#000000]"
              />
              {errors.sku ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {errors.sku}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="prod-base-stock"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Total Stock Quantity{" "}
                {form.variants.length > 0 ? "(Auto from Variants)" : ""}
              </label>
              <input
                id="prod-base-stock"
                type="number"
                min={0}
                disabled={form.variants.length > 0}
                value={totalComputedStock}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    stockQuantity: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] disabled:bg-[#FAFAFA]"
              />
            </div>
          </div>
        </section>

        {/* Product Images */}
        <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6">
          <h2 className="border-b border-[#E5E5E5] pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
            Product Images
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <select
              aria-label="Choose local sample image"
              value=""
              onChange={(e) => {
                if (!e.target.value) return;
                setForm((p) => ({
                  ...p,
                  images: p.images.includes(e.target.value)
                    ? p.images
                    : [...p.images, e.target.value],
                }));
              }}
              className="border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2 text-xs text-[#000000]"
            >
              <option value="">+ Add Preset Local Image</option>
              {SAMPLE_PRODUCT_IMAGE_PRESETS.map((preset) => (
                <option key={preset.src} value={preset.src}>
                  {preset.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              aria-label="Custom image path"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="/images/custom-product.jpg"
              className="min-w-[200px] flex-1 border border-[#D4D4D4] px-3 py-2 text-xs text-[#000000]"
            />
            <button
              type="button"
              onClick={() => {
                const trimmed = imageUrlInput.trim();
                if (!trimmed) return;
                setForm((p) => ({ ...p, images: [...p.images, trimmed] }));
                setImageUrlInput("");
              }}
              className="cursor-pointer border border-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000]"
            >
              Add Image Path
            </button>
          </div>
          {errors.images ? (
            <p role="alert" className="mt-2 text-xs text-[#000000]">
              {errors.images}
            </p>
          ) : null}

          <ul className="mt-4 flex flex-wrap gap-3">
            {form.images.map((src, index) => (
              <li
                key={`${src}-${index}`}
                className="flex items-center gap-2 border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-2 text-xs"
              >
                <span className="max-w-[180px] truncate text-[#000000]">
                  {src}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      images: p.images.filter((_, i) => i !== index),
                    }))
                  }
                  className="cursor-pointer text-[10px] uppercase tracking-[0.12em] text-[#666666] underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Product Variants Builder */}
        <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
                Product Variants ({form.category === "fashion" ? "Fashion: Size & Colour" : "Beauty: Shade, Volume & Variant"})
              </h2>
              <p className="mt-1 text-[11px] text-[#666666]">
                Add one or more SKUs with independent pricing and non-negative
                stock counts.
              </p>
            </div>
            <button
              type="button"
              onClick={addVariantRow}
              className="cursor-pointer border border-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
            >
              + Add Variant
            </button>
          </div>

          {errors.variants ? (
            <p role="alert" className="mt-3 text-xs text-[#000000]">
              {errors.variants}
            </p>
          ) : null}

          <div className="mt-4 space-y-3">
            {form.variants.map((variant, idx) => (
              <div
                key={variant.id}
                className="grid grid-cols-1 gap-3 border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 sm:grid-cols-6 sm:items-end"
              >
                {form.category === "fashion" ? (
                  <>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        Size #{idx + 1}
                      </label>
                      <input
                        type="text"
                        aria-label={`Variant ${idx + 1} size`}
                        value={variant.size ?? ""}
                        onChange={(e) =>
                          updateVariant(variant.id, { size: e.target.value })
                        }
                        placeholder="M / UK 8"
                        className="border border-[#D4D4D4] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#000000]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        Colour
                      </label>
                      <input
                        type="text"
                        aria-label={`Variant ${idx + 1} colour`}
                        value={variant.color ?? ""}
                        onChange={(e) =>
                          updateVariant(variant.id, { color: e.target.value })
                        }
                        placeholder="Black / Ivory"
                        className="border border-[#D4D4D4] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#000000]"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        Shade #{idx + 1}
                      </label>
                      <input
                        type="text"
                        aria-label={`Variant ${idx + 1} shade`}
                        value={variant.shade ?? ""}
                        onChange={(e) =>
                          updateVariant(variant.id, { shade: e.target.value })
                        }
                        placeholder="02 Sienna"
                        className="border border-[#D4D4D4] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#000000]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                        Volume / Variant
                      </label>
                      <input
                        type="text"
                        aria-label={`Variant ${idx + 1} volume`}
                        value={variant.volume ?? ""}
                        onChange={(e) =>
                          updateVariant(variant.id, {
                            volume: e.target.value,
                            variantLabel: e.target.value,
                          })
                        }
                        placeholder="30 ml"
                        className="border border-[#D4D4D4] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#000000]"
                      />
                    </div>
                  </>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                    Variant SKU
                  </label>
                  <input
                    type="text"
                    aria-label={`Variant ${idx + 1} SKU`}
                    value={variant.sku}
                    onChange={(e) =>
                      updateVariant(variant.id, {
                        sku: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="SKU-VAR-01"
                    className="border border-[#D4D4D4] bg-[#FFFFFF] px-2.5 py-2 text-xs uppercase text-[#000000]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    min={1}
                    aria-label={`Variant ${idx + 1} price`}
                    value={variant.priceInr}
                    onChange={(e) =>
                      updateVariant(variant.id, {
                        priceInr: Number(e.target.value) || 0,
                      })
                    }
                    className="border border-[#D4D4D4] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#000000]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                    Stock
                  </label>
                  <input
                    type="number"
                    min={0}
                    aria-label={`Variant ${idx + 1} stock`}
                    value={variant.stock}
                    onChange={(e) =>
                      updateVariant(variant.id, {
                        stock: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="border border-[#D4D4D4] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[#000000]"
                  />
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => removeVariant(variant.id)}
                    className="w-full cursor-pointer border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Specifications */}
        <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
              Product Specifications
            </h2>
            <button
              type="button"
              onClick={addSpecRow}
              className="cursor-pointer border border-[#E5E5E5] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] hover:border-[#000000]"
            >
              + Add Spec Row
            </button>
          </div>
          <div className="mt-4 space-y-2.5">
            {form.specifications.map((spec, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                <input
                  type="text"
                  aria-label={`Specification ${idx + 1} attribute`}
                  value={spec.label}
                  onChange={(e) =>
                    updateSpecRow(idx, { label: e.target.value })
                  }
                  placeholder="Attribute (e.g. Fabric)"
                  className="border border-[#D4D4D4] px-3 py-2 text-xs text-[#000000] sm:col-span-2"
                />
                <input
                  type="text"
                  aria-label={`Specification ${idx + 1} value`}
                  value={spec.value}
                  onChange={(e) =>
                    updateSpecRow(idx, { value: e.target.value })
                  }
                  placeholder="Value (e.g. 100% Organic Cotton)"
                  className="border border-[#D4D4D4] px-3 py-2 text-xs text-[#000000] sm:col-span-2"
                />
                <button
                  type="button"
                  onClick={() => removeSpecRow(idx)}
                  className="cursor-pointer border border-[#E5E5E5] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E5] pt-5">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => submitWithApproval("Draft")}
              className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-5 py-3 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] hover:bg-[#FAFAFA]"
            >
              Save as Draft
            </button>
            <button
              type="submit"
              className="cursor-pointer border border-[#000000] bg-[#000000] px-6 py-3 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              {existing ? "Save Changes" : "Submit for Approval"}
            </button>
          </div>

          <Link
            href="/seller/products"
            className="text-xs text-[#666666] underline underline-offset-4 hover:text-[#000000]"
          >
            Cancel
          </Link>
        </div>
      </form>

      {showPreview ? (
        <SellerProductPreviewModal
          product={{ ...form, stockQuantity: totalComputedStock }}
          onClose={() => setShowPreview(false)}
        />
      ) : null}
    </div>
  );
}
