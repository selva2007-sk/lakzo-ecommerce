"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { validateSellerLogin } from "@/lib/sellerValidation";

export function SellerLoginView() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateSellerLogin({ identifier, password });
    if (!validation.isValid) {
      setFieldErrors(validation.fieldErrors);
      setDemoNotice(null);
      return;
    }
    setFieldErrors({});
    setDemoNotice(
      "Seller login validation passed (frontend demo). No live session token was issued without backend auth. Use the Seller Dashboard preview link below."
    );
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12 sm:px-6 lg:py-16">
      <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#666666]">
          LAKZO Seller Central
        </p>
        <h1 className="mt-2 text-2xl font-bold uppercase tracking-[0.12em] text-[#000000]">
          Seller Sign In
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#666666]">
          Access your catalog, inventory, sub-orders, and demo settlement
          workspace.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="seller-login-id"
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
            >
              Registered Email or Mobile
            </label>
            <input
              id="seller-login-id"
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (fieldErrors.identifier) {
                  setFieldErrors((prev) => ({ ...prev, identifier: undefined }));
                }
              }}
              placeholder="atelier@lakzo-seller-demo.in or 9820145678"
              aria-invalid={Boolean(fieldErrors.identifier)}
              className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
            />
            {fieldErrors.identifier ? (
              <p role="alert" className="text-xs text-[#000000]">
                {fieldErrors.identifier}
              </p>
            ) : null}
          </div>

          <PasswordInput
            id="seller-login-password"
            label="Password"
            value={password}
            onChange={(val) => {
              setPassword(val);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            placeholder="Minimum 8 characters"
            error={fieldErrors.password}
          />

          <div className="flex items-center justify-between gap-2 text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-[#000000]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 accent-[#000000]"
              />
              <span>Remember this browser</span>
            </label>
            <Link
              href="/forgot-password"
              className="text-[#666666] underline underline-offset-4 hover:text-[#000000]"
            >
              Reset password
            </Link>
          </div>

          {demoNotice ? (
            <div
              role="status"
              className="border border-[#000000] bg-[#FAFAFA] p-4 text-xs leading-relaxed text-[#000000]"
            >
              {demoNotice}
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full cursor-pointer border border-[#000000] bg-[#000000] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
          >
            Validate &amp; Sign In (Demo)
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3 border-t border-[#E5E5E5] pt-5">
          <Link
            href="/seller/dashboard"
            className="w-full border border-[#000000] bg-[#FFFFFF] px-5 py-3 text-center text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
          >
            Enter Seller Dashboard (Demo Preview)
          </Link>
          <p className="text-center text-xs text-[#666666]">
            New vendor?{" "}
            <Link
              href="/seller/register"
              className="font-medium text-[#000000] underline underline-offset-4"
            >
              Register your store
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
