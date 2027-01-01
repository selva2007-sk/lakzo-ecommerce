"use client";

import { useState, type FormEvent } from "react";
import { TruckIcon } from "@/components/ui/Icons";
import { evaluateDemoPinCode, type DeliveryEstimate } from "@/lib/pdpHelpers";

export function DeliveryChecker() {
  const [pinCode, setPinCode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<DeliveryEstimate | null>(null);

  const handleCheck = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = evaluateDemoPinCode(pinCode);

    if (!result) {
      setEstimate(null);
      setErrorMessage(
        "Please enter a valid 6-digit Indian PIN code (e.g. 400001)."
      );
      return;
    }

    setErrorMessage(null);
    setEstimate(result);
  };

  return (
    <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TruckIcon className="h-4 w-4 text-[#000000]" />
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#000000]">
            Check Delivery Availability
          </h2>
        </div>
        <span className="border border-[#D4D4D4] bg-[#FFFFFF] px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-[#666666]">
          Demo
        </span>
      </div>

      <form
        onSubmit={handleCheck}
        noValidate
        className="mt-3 flex flex-col gap-2 sm:flex-row"
      >
        <label htmlFor="pdp-pincode" className="sr-only">
          Indian 6-digit PIN code
        </label>
        <input
          id="pdp-pincode"
          type="text"
          inputMode="numeric"
          maxLength={6}
          suppressHydrationWarning
          value={pinCode}
          onChange={(e) => {
            const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 6);
            setPinCode(digitsOnly);
            if (errorMessage) setErrorMessage(null);
          }}
          placeholder="Enter 6-digit PIN code"
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? "pincode-error" : "pincode-note"}
          className="min-w-0 flex-1 border border-[#000000] bg-[#FFFFFF] px-3 py-2 text-xs text-[#000000] placeholder:text-[#666666] focus:outline-2 focus:outline-[#000000]"
        />
        <button
          type="submit"
          suppressHydrationWarning
          className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-[#000000]"
        >
          Check
        </button>
      </form>

      {errorMessage ? (
        <p id="pincode-error" role="alert" className="mt-2.5 text-xs text-[#000000]">
          {errorMessage}
        </p>
      ) : null}

      {estimate ? (
        <div role="status" className="mt-3 border-t border-[#E5E5E5] pt-3">
          <p className="text-xs font-semibold text-[#000000]">
            {estimate.headline}
          </p>
          <p className="mt-1 text-xs text-[#666666]">{estimate.etaText}</p>
          <p className="mt-0.5 text-[11px] text-[#666666]">{estimate.codText}</p>
        </div>
      ) : null}

      <p id="pincode-note" className="mt-2.5 text-[10px] text-[#666666]">
        Demo delivery checker using sample PIN rules until courier API integration.
      </p>
    </div>
  );
}
