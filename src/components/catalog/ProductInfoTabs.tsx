"use client";

import { useState, type KeyboardEvent } from "react";
import { resolveSpecifications } from "@/lib/pdpHelpers";
import type { ProductItem } from "@/types/catalog";

export interface ProductInfoTabsProps {
  product: ProductItem;
  activeSku: string;
}

interface TabDef {
  id: string;
  label: string;
}

const FASHION_SIZE_ROWS = [
  { size: "XS", chest: "34 in / 86 cm", waist: "26 in / 66 cm", hip: "36 in / 91 cm" },
  { size: "S", chest: "36 in / 91 cm", waist: "28 in / 71 cm", hip: "38 in / 97 cm" },
  { size: "M", chest: "38 in / 97 cm", waist: "30 in / 76 cm", hip: "40 in / 102 cm" },
  { size: "L", chest: "40 in / 102 cm", waist: "32 in / 81 cm", hip: "42 in / 107 cm" },
  { size: "XL", chest: "42 in / 107 cm", waist: "34 in / 86 cm", hip: "44 in / 112 cm" },
];

export function ProductInfoTabs({ product, activeSku }: ProductInfoTabsProps) {
  const isBeauty = product.category === "beauty";
  const isFashion = !isBeauty;

  const tabs: TabDef[] = [
    { id: "description", label: "Description" },
    { id: "specifications", label: "Specifications" },
    ...(isFashion ? [{ id: "size-guide", label: "Size Guide" }] : []),
    ...(isBeauty
      ? [{ id: "ingredients-usage", label: "Ingredients & Usage" }]
      : []),
    { id: "shipping-returns", label: "Shipping & Returns" },
  ];

  const [activeTabId, setActiveTabId] = useState<string>(tabs[0].id);

  const specs = [
    ...resolveSpecifications(product),
    { label: "Active SKU", value: activeSku },
  ];

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key === "ArrowRight") {
      const next = (index + 1) % tabs.length;
      setActiveTabId(tabs[next].id);
    } else if (event.key === "ArrowLeft") {
      const prev = (index - 1 + tabs.length) % tabs.length;
      setActiveTabId(tabs[prev].id);
    }
  };

  return (
    <div className="mt-14 border-t border-[#E5E5E5] pt-10">
      <div
        role="tablist"
        aria-label="Product information sections"
        className="flex flex-wrap gap-2 border-b border-[#E5E5E5]"
      >
        {tabs.map((tab, idx) => {
          const isSelected = activeTabId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              suppressHydrationWarning
              onClick={() => setActiveTabId(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`cursor-pointer border-b-2 px-4 py-3 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors focus-visible:outline-2 focus-visible:outline-[#000000] ${
                isSelected
                  ? "border-[#000000] text-[#000000]"
                  : "border-transparent text-[#666666] hover:text-[#000000]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="py-6">
        {activeTabId === "description" ? (
          <div
            role="tabpanel"
            id="panel-description"
            aria-labelledby="tab-description"
            className="max-w-3xl space-y-4 text-sm leading-relaxed text-[#666666]"
          >
            <p className="text-[#000000]">
              {product.description ??
                `${product.name} curated by ${product.sellerName} for the LAKZO collection.`}
            </p>
            {product.details && product.details.length > 0 ? (
              <ul className="list-disc space-y-1.5 pl-5 text-xs text-[#666666]">
                {product.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {activeTabId === "specifications" ? (
          <div
            role="tabpanel"
            id="panel-specifications"
            aria-labelledby="tab-specifications"
            className="max-w-2xl"
          >
            <dl className="divide-y divide-[#E5E5E5] border border-[#E5E5E5]">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="grid grid-cols-1 gap-1 px-4 py-3 text-xs sm:grid-cols-3 sm:gap-4"
                >
                  <dt className="font-medium uppercase tracking-[0.14em] text-[#666666]">
                    {spec.label}
                  </dt>
                  <dd className="text-[#000000] sm:col-span-2">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}

        {activeTabId === "size-guide" && isFashion ? (
          <div
            role="tabpanel"
            id="panel-size-guide"
            aria-labelledby="tab-size-guide"
            className="max-w-3xl space-y-4"
          >
            <p className="text-xs text-[#666666]">
              Standard LAKZO garment body measurements (sample reference chart).
              If you fall between sizes, we recommend sizing up for a relaxed fit.
            </p>
            <div className="overflow-x-auto border border-[#E5E5E5]">
              <table className="w-full min-w-[420px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#000000]">
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Chest / Bust</th>
                    <th className="px-4 py-3">Waist</th>
                    <th className="px-4 py-3">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5] text-[#666666]">
                  {FASHION_SIZE_ROWS.map((row) => (
                    <tr key={row.size}>
                      <td className="px-4 py-2.5 font-medium text-[#000000]">
                        {row.size}
                      </td>
                      <td className="px-4 py-2.5">{row.chest}</td>
                      <td className="px-4 py-2.5">{row.waist}</td>
                      <td className="px-4 py-2.5">{row.hip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {activeTabId === "ingredients-usage" && isBeauty ? (
          <div
            role="tabpanel"
            id="panel-ingredients-usage"
            aria-labelledby="tab-ingredients-usage"
            className="max-w-3xl space-y-4 text-xs leading-relaxed text-[#666666]"
          >
            {product.ingredientsAndUsage ? (
              <>
                {product.ingredientsAndUsage.ingredients &&
                product.ingredientsAndUsage.ingredients.length > 0 ? (
                  <div>
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#000000]">
                      Key Ingredients (Supplied Sample Info)
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                      {product.ingredientsAndUsage.ingredients.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {product.ingredientsAndUsage.usageSteps &&
                product.ingredientsAndUsage.usageSteps.length > 0 ? (
                  <div>
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#000000]">
                      How to Use
                    </h3>
                    <ol className="mt-2 list-decimal space-y-1 pl-5">
                      {product.ingredientsAndUsage.usageSteps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                ) : null}

                {product.ingredientsAndUsage.note ? (
                  <p className="border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-[11px] text-[#666666]">
                    {product.ingredientsAndUsage.note}
                  </p>
                ) : null}
              </>
            ) : (
              <p className="border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs text-[#666666]">
                Full manufacturer ingredient list and usage guide have not been
                supplied for this item yet. Please check the product packaging
                upon delivery.
              </p>
            )}
          </div>
        ) : null}

        {activeTabId === "shipping-returns" ? (
          <div
            role="tabpanel"
            id="panel-shipping-returns"
            aria-labelledby="tab-shipping-returns"
            className="max-w-3xl space-y-3 text-xs leading-relaxed text-[#666666]"
          >
            <p className="text-[#000000]">
              Orders across India typically dispatch within 24–48 business hours
              directly from the verified LAKZO seller partner.
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Complimentary shipping across India on eligible orders above
                ₹1,999.
              </li>
              <li>
                14-day easy returns on unworn apparel with original tags;
                beauty items are returnable only if unopened and sealed.
              </li>
              <li>
                Real-time courier tracking will be activated when backend
                logistics are connected.
              </li>
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
