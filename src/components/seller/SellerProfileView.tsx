"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useSeller } from "@/context/SellerContext";
import { INDIAN_STATES, SAMPLE_PRODUCT_IMAGE_PRESETS } from "@/data/seller";
import { validateStoreProfile } from "@/lib/sellerValidation";
import type {
  SellerStoreProfile,
  StoreCategoryScope,
  StoreOperationalStatus,
} from "@/types/seller";

export function SellerProfileView() {
  const { storeProfile, updateStoreProfile } = useSeller();
  const [form, setForm] = useState<SellerStoreProfile>(storeProfile);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavedNotice(null);
    const validation = validateStoreProfile(form);
    if (!validation.isValid) {
      setErrors(validation.fieldErrors);
      return;
    }
    setErrors({});
    updateStoreProfile({
      ...form,
      logoText: form.storeName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "LZ",
    });
    setSavedNotice("Store profile updated in local demo workspace.");
  };

  return (
    <div className="space-y-8">
      {/* Live Storefront Visual Preview */}
      <div className="border border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="relative h-40 w-full overflow-hidden bg-[#141414] sm:h-52">
          <Image
            src={form.bannerImageSrc || "/images/promo-campaign.jpg"}
            alt={`${form.storeName} store banner preview`}
            fill
            sizes="(max-width: 1024px) 100vw, 1100px"
            className="object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#000000]/75 via-[#000000]/20 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 sm:bottom-6 sm:left-6 sm:right-6">
            <div className="flex items-center gap-3.5">
              <div className="relative h-14 w-14 overflow-hidden border border-[#FFFFFF] bg-[#FFFFFF]">
                <Image
                  src={form.logoImageSrc || "/images/cat-women.jpg"}
                  alt={`${form.storeName} logo`}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="text-[#FFFFFF]">
                <p className="text-sm font-bold uppercase tracking-[0.16em] sm:text-base">
                  {form.storeName}
                </p>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#E5E5E5]">
                  {form.category} · {form.city}, {form.state}
                </p>
              </div>
            </div>
            <span className="border border-[#FFFFFF] bg-[#000000] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FFFFFF]">
              Store Status: {form.status}
            </span>
          </div>
        </div>
      </div>

      {/* Store Profile Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-8"
      >
        <h2 className="border-b border-[#E5E5E5] pb-4 text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
          Edit Storefront &amp; Business Details
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sp-store-name"
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
            >
              Store Name
            </label>
            <input
              id="sp-store-name"
              type="text"
              value={form.storeName}
              onChange={(e) =>
                setForm((p) => ({ ...p, storeName: e.target.value }))
              }
              className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
            />
            {errors.storeName ? (
              <p role="alert" className="text-xs text-[#000000]">
                {errors.storeName}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sp-category"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Store Category
              </label>
              <select
                id="sp-category"
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    category: e.target.value as StoreCategoryScope,
                  }))
                }
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2.5 text-xs text-[#000000]"
              >
                <option value="Fashion">Fashion</option>
                <option value="Beauty">Beauty</option>
                <option value="Fashion & Beauty">Fashion &amp; Beauty</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sp-status"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Store Status
              </label>
              <select
                id="sp-status"
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    status: e.target.value as StoreOperationalStatus,
                  }))
                }
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3 py-2.5 text-xs text-[#000000]"
              >
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
                <option value="Vacation Mode">Vacation Mode</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sp-logo-src"
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
            >
              Store Logo Visual Preset
            </label>
            <select
              id="sp-logo-src"
              value={form.logoImageSrc}
              onChange={(e) =>
                setForm((p) => ({ ...p, logoImageSrc: e.target.value }))
              }
              className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000]"
            >
              {SAMPLE_PRODUCT_IMAGE_PRESETS.map((preset) => (
                <option key={preset.src} value={preset.src}>
                  {preset.label} ({preset.src})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sp-banner-src"
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
            >
              Store Banner Visual
            </label>
            <select
              id="sp-banner-src"
              value={form.bannerImageSrc}
              onChange={(e) =>
                setForm((p) => ({ ...p, bannerImageSrc: e.target.value }))
              }
              className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000]"
            >
              <option value="/images/promo-campaign.jpg">
                Monochrome Campaign Banner
              </option>
              <option value="/images/hero-campaign.jpg">
                Atelier Hero Banner
              </option>
              <option value="/images/cat-fashion.jpg">
                Tailored Capsule Banner
              </option>
              <option value="/images/cat-beauty.jpg">
                Beauty Studio Banner
              </option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="sp-description"
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
            >
              Store Description
            </label>
            <textarea
              id="sp-description"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs leading-relaxed text-[#000000] focus:border-[#000000]"
            />
            {errors.description ? (
              <p role="alert" className="text-xs text-[#000000]">
                {errors.description}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="sp-address"
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
            >
              Business Address
            </label>
            <input
              id="sp-address"
              type="text"
              value={form.businessAddress}
              onChange={(e) =>
                setForm((p) => ({ ...p, businessAddress: e.target.value }))
              }
              className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000]"
            />
            {errors.businessAddress ? (
              <p role="alert" className="text-xs text-[#000000]">
                {errors.businessAddress}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:col-span-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sp-city"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                City
              </label>
              <input
                id="sp-city"
                type="text"
                value={form.city}
                onChange={(e) =>
                  setForm((p) => ({ ...p, city: e.target.value }))
                }
                className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000]"
              />
              {errors.city ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {errors.city}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sp-state"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                State
              </label>
              <select
                id="sp-state"
                value={form.state}
                onChange={(e) =>
                  setForm((p) => ({ ...p, state: e.target.value }))
                }
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000]"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sp-pin"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                PIN Code
              </label>
              <input
                id="sp-pin"
                type="text"
                maxLength={6}
                value={form.pinCode}
                onChange={(e) =>
                  setForm((p) => ({ ...p, pinCode: e.target.value }))
                }
                className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000]"
              />
              {errors.pinCode ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {errors.pinCode}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sp-email"
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
            >
              Seller Support Email
            </label>
            <input
              id="sp-email"
              type="email"
              value={form.contactEmail}
              onChange={(e) =>
                setForm((p) => ({ ...p, contactEmail: e.target.value }))
              }
              className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000]"
            />
            {errors.contactEmail ? (
              <p role="alert" className="text-xs text-[#000000]">
                {errors.contactEmail}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sp-phone"
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
            >
              Contact Mobile
            </label>
            <input
              id="sp-phone"
              type="tel"
              value={form.contactPhone}
              onChange={(e) =>
                setForm((p) => ({ ...p, contactPhone: e.target.value }))
              }
              className="w-full border border-[#D4D4D4] px-3.5 py-2.5 text-xs text-[#000000]"
            />
            {errors.contactPhone ? (
              <p role="alert" className="text-xs text-[#000000]">
                {errors.contactPhone}
              </p>
            ) : null}
          </div>
        </div>

        {savedNotice ? (
          <div
            role="status"
            className="mt-6 border border-[#000000] bg-[#FAFAFA] p-3.5 text-xs text-[#000000]"
          >
            {savedNotice}
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3 border-t border-[#E5E5E5] pt-5">
          <button
            type="submit"
            className="cursor-pointer border border-[#000000] bg-[#000000] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
          >
            Save Store Profile
          </button>
          <button
            type="button"
            onClick={() => {
              setForm(storeProfile);
              setErrors({});
              setSavedNotice(null);
            }}
            className="cursor-pointer border border-[#E5E5E5] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
          >
            Discard Unsaved Edits
          </button>
        </div>
      </form>
    </div>
  );
}
