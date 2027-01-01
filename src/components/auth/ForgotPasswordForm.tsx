"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { validateForgotPasswordForm } from "@/lib/authValidation";
import { AuthShell } from "./AuthShell";

export function ForgotPasswordForm() {
  const [identifier, setIdentifier] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDemoNotice(null);

    const validation = validateForgotPasswordForm({ identifier });
    if (!validation.isValid) {
      setErrorMessage(
        validation.fieldErrors.identifier ??
          "Please enter a valid email address or mobile number."
      );
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    timerRef.current = setTimeout(() => {
      setIsSubmitting(false);
      setDemoNotice(
        "Demo request validated. No real verification code or email was sent because backend recovery services are not connected yet."
      );
    }, 350);
  };

  return (
    <AuthShell
      heading="Forgot Password"
      subtitle="Enter your registered email address or 10-digit mobile number to request verification."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="forgot-identifier"
            className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
          >
            Email or Mobile Number
          </label>
          <input
            id="forgot-identifier"
            type="text"
            suppressHydrationWarning
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="you@example.com or 9876543210"
            autoComplete="username"
            aria-invalid={Boolean(errorMessage)}
            aria-describedby={errorMessage ? "forgot-error" : undefined}
            className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] placeholder:text-[#666666] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
          />
          {errorMessage ? (
            <p id="forgot-error" role="alert" className="text-xs text-[#000000]">
              {errorMessage}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          suppressHydrationWarning
          disabled={isSubmitting}
          className="w-full cursor-pointer border border-[#000000] bg-[#000000] py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] disabled:cursor-wait disabled:opacity-65"
        >
          {isSubmitting ? "Submitting..." : "Send Verification Request"}
        </button>

        {demoNotice ? (
          <div
            role="status"
            className="space-y-2 border border-[#000000] bg-[#FAFAFA] p-3.5 text-xs leading-relaxed text-[#000000]"
          >
            <p>{demoNotice}</p>
            <Link
              href="/verify-otp"
              className="inline-block font-medium uppercase tracking-[0.14em] underline underline-offset-2"
            >
              Proceed to OTP Verification Demo
            </Link>
          </div>
        ) : null}

        <div className="border-t border-[#E5E5E5] pt-5 text-center text-xs">
          <Link
            href="/login"
            className="font-medium text-[#000000] underline underline-offset-2 hover:opacity-75"
          >
            Back to Login
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
