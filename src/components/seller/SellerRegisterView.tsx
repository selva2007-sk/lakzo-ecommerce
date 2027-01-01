"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { INDIAN_STATES, SELLER_BUSINESS_TYPES } from "@/data/seller";
import { validateSellerRegistration } from "@/lib/sellerValidation";
import type {
  SellerBusinessType,
  SellerRegistrationPayload,
} from "@/types/seller";

const INITIAL_FORM: SellerRegistrationPayload = {
  fullName: "",
  businessName: "",
  email: "",
  mobile: "",
  password: "",
  confirmPassword: "",
  businessType: "Independent Label",
  businessAddress: "",
  state: "Maharashtra",
  city: "",
  pinCode: "",
  acceptTerms: false,
};

export function SellerRegisterView() {
  const [form, setForm] = useState<SellerRegistrationPayload>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof SellerRegistrationPayload, string>>
  >({});
  const [registrationStatus, setRegistrationStatus] = useState<
    "Not Submitted" | "Validated (Frontend Demo)"
  >("Not Submitted");

  const updateField = <K extends keyof SellerRegistrationPayload>(
    key: K,
    value: SellerRegistrationPayload[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateSellerRegistration(form);
    if (!validation.isValid) {
      setFieldErrors(validation.fieldErrors);
      setRegistrationStatus("Not Submitted");
      return;
    }

    setFieldErrors({});
    setRegistrationStatus("Validated (Frontend Demo)");
  };

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E5E5] pb-6">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#666666]">
              LAKZO Partner Network · India
            </p>
            <h1 className="mt-2 text-2xl font-bold uppercase tracking-[0.12em] text-[#000000] sm:text-3xl">
              Seller Registration
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#666666]">
              Apply to list your fashion label or beauty brand on LAKZO.
            </p>
          </div>
          <span className="border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#000000]">
            Status: {registrationStatus}
          </span>
        </div>

        <div className="mt-6 border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs leading-relaxed text-[#666666]">
          <strong className="text-[#000000]">Frontend Demo Notice:</strong>{" "}
          This form validates your seller details locally without creating a
          live marketplace account or storing passwords in browser storage.
        </div>

        {registrationStatus === "Validated (Frontend Demo)" ? (
          <div
            role="status"
            className="mt-6 border border-[#000000] bg-[#FAFAFA] p-5 text-xs text-[#000000]"
          >
            <p className="font-semibold uppercase tracking-[0.14em]">
              Registration Inputs Validated (Demo)
            </p>
            <p className="mt-2 leading-relaxed text-[#666666]">
              Partner application preview for{" "}
              <strong className="text-[#000000]">{form.businessName}</strong> (
              {form.businessType}) passed client-side checks. Continue to Seller
              Onboarding to preview 5-step KYC submission or open the Seller
              Dashboard.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/seller/onboarding"
                className="border border-[#000000] bg-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
              >
                Continue to Onboarding
              </Link>
              <Link
                href="/seller/dashboard"
                className="border border-[#000000] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
              >
                Open Seller Dashboard
              </Link>
            </div>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="seller-reg-fullname"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
            >
              Full Name
            </label>
            <input
              id="seller-reg-fullname"
              type="text"
              value={form.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
              placeholder="Ananya Deshmukh"
              aria-invalid={Boolean(fieldErrors.fullName)}
              className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
            />
            {fieldErrors.fullName ? (
              <p role="alert" className="text-xs text-[#000000]">
                {fieldErrors.fullName}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="seller-reg-business"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
            >
              Business / Store Name
            </label>
            <input
              id="seller-reg-business"
              type="text"
              value={form.businessName}
              onChange={(e) => updateField("businessName", e.target.value)}
              placeholder="Aura Atelier Studio"
              aria-invalid={Boolean(fieldErrors.businessName)}
              className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
            />
            {fieldErrors.businessName ? (
              <p role="alert" className="text-xs text-[#000000]">
                {fieldErrors.businessName}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="seller-reg-email"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
            >
              Business Email Address
            </label>
            <input
              id="seller-reg-email"
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="partner@brand.in"
              aria-invalid={Boolean(fieldErrors.email)}
              className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
            />
            {fieldErrors.email ? (
              <p role="alert" className="text-xs text-[#000000]">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="seller-reg-mobile"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
            >
              Mobile Number
            </label>
            <input
              id="seller-reg-mobile"
              type="tel"
              inputMode="numeric"
              value={form.mobile}
              onChange={(e) => updateField("mobile", e.target.value)}
              placeholder="9820145678"
              aria-invalid={Boolean(fieldErrors.mobile)}
              className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
            />
            {fieldErrors.mobile ? (
              <p role="alert" className="text-xs text-[#000000]">
                {fieldErrors.mobile}
              </p>
            ) : null}
          </div>

          <PasswordInput
            id="seller-reg-password"
            label="Password"
            value={form.password}
            onChange={(val) => updateField("password", val)}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            error={fieldErrors.password}
            showStrength
          />

          <PasswordInput
            id="seller-reg-confirm"
            label="Confirm Password"
            value={form.confirmPassword}
            onChange={(val) => updateField("confirmPassword", val)}
            placeholder="Re-enter password"
            autoComplete="new-password"
            error={fieldErrors.confirmPassword}
          />

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="seller-reg-type"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
            >
              Business Type
            </label>
            <select
              id="seller-reg-type"
              value={form.businessType}
              onChange={(e) =>
                updateField("businessType", e.target.value as SellerBusinessType)
              }
              className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
            >
              {SELLER_BUSINESS_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="seller-reg-address"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
            >
              Registered Business Address
            </label>
            <input
              id="seller-reg-address"
              type="text"
              value={form.businessAddress}
              onChange={(e) => updateField("businessAddress", e.target.value)}
              placeholder="Building, street, industrial estate, or studio address"
              aria-invalid={Boolean(fieldErrors.businessAddress)}
              className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
            />
            {fieldErrors.businessAddress ? (
              <p role="alert" className="text-xs text-[#000000]">
                {fieldErrors.businessAddress}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="seller-reg-state"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
            >
              State
            </label>
            <select
              id="seller-reg-state"
              value={form.state}
              onChange={(e) => updateField("state", e.target.value)}
              aria-invalid={Boolean(fieldErrors.state)}
              className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            {fieldErrors.state ? (
              <p role="alert" className="text-xs text-[#000000]">
                {fieldErrors.state}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="seller-reg-city"
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
              >
                City
              </label>
              <input
                id="seller-reg-city"
                type="text"
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
                placeholder="Mumbai"
                aria-invalid={Boolean(fieldErrors.city)}
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.city ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.city}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="seller-reg-pin"
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
              >
                PIN Code
              </label>
              <input
                id="seller-reg-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={form.pinCode}
                onChange={(e) => updateField("pinCode", e.target.value)}
                placeholder="400001"
                aria-invalid={Boolean(fieldErrors.pinCode)}
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.pinCode ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.pinCode}
                </p>
              ) : null}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#000000]">
              <input
                type="checkbox"
                checked={form.acceptTerms}
                onChange={(e) => updateField("acceptTerms", e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#000000]"
              />
              <span>
                I accept the LAKZO Seller Marketplace Agreement, Commission
                Policy Placeholder, and KYC Verification Terms.
              </span>
            </label>
            {fieldErrors.acceptTerms ? (
              <p role="alert" className="mt-1 text-xs text-[#000000]">
                {fieldErrors.acceptTerms}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E5] pt-5 sm:col-span-2">
            <button
              type="submit"
              className="cursor-pointer border border-[#000000] bg-[#000000] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              Submit Seller Application (Demo)
            </button>

            <p className="text-xs text-[#666666]">
              Already registered?{" "}
              <Link
                href="/seller/login"
                className="font-medium text-[#000000] underline underline-offset-4"
              >
                Sign in to Seller Portal
              </Link>
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
