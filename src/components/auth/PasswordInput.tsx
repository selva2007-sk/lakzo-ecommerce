"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/ui/Icons";
import { evaluatePasswordStrength } from "@/lib/authValidation";

export interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  showStrength?: boolean;
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = "Enter password",
  autoComplete = "current-password",
  error,
  showStrength = false,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? evaluatePasswordStrength(value) : null;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
      >
        {label}
      </label>

      <div className="relative flex items-center">
        <input
          id={id}
          type={visible ? "text" : "password"}
          suppressHydrationWarning
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full border bg-[#FFFFFF] py-3 pr-11 pl-3.5 text-xs text-[#000000] placeholder:text-[#666666] focus:outline-2 focus:outline-[#000000] ${
            error ? "border-[#000000]" : "border-[#D4D4D4] focus:border-[#000000]"
          }`}
        />
        <button
          type="button"
          suppressHydrationWarning
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          aria-pressed={visible}
          className="absolute right-2 flex h-8 w-8 cursor-pointer items-center justify-center text-[#666666] transition-colors hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-[#000000]"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>

      {strength && value.length > 0 ? (
        <div className="mt-1 space-y-1.5" aria-live="polite">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#666666]">
            <span>Password strength</span>
            <span className="font-medium text-[#000000]">{strength.label}</span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={`h-1 ${
                  strength.score >= step ? "bg-[#000000]" : "bg-[#E5E5E5]"
                }`}
              />
            ))}
          </div>
          <p className="text-[10px] text-[#666666]">
            Use at least 8 characters with letters and numbers.
          </p>
        </div>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-[#000000]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
