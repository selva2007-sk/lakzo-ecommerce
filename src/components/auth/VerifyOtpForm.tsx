"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { validateOtpForm } from "@/lib/authValidation";
import { AuthShell } from "./AuthShell";

const OTP_LENGTH = 6;

export function VerifyOtpForm() {
  const [digits, setDigits] = useState<string[]>(
    Array.from({ length: OTP_LENGTH }, () => "")
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const focusBox = (index: number) => {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
  };

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, "");
    if (errorMessage) setErrorMessage(null);
    if (demoNotice) setDemoNotice(null);

    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    // Handle multi-character paste/autocomplete inside a single box
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, OTP_LENGTH - index).split("");
      setDigits((prev) => {
        const next = [...prev];
        chars.forEach((ch, offset) => {
          next[index + offset] = ch;
        });
        return next;
      });
      focusBox(index + chars.length);
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });

    if (index < OTP_LENGTH - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Backspace") {
      if (digits[index]) {
        setDigits((prev) => {
          const next = [...prev];
          next[index] = "";
          return next;
        });
      } else if (index > 0) {
        event.preventDefault();
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = "";
          return next;
        });
        focusBox(index - 1);
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (
    index: number,
    event: ClipboardEvent<HTMLInputElement>
  ) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;

    event.preventDefault();
    if (errorMessage) setErrorMessage(null);
    if (demoNotice) setDemoNotice(null);

    const chars = pasted.slice(0, OTP_LENGTH).split("");
    setDigits((prev) => {
      const next = [...prev];
      const start = pasted.length >= OTP_LENGTH ? 0 : index;
      chars.forEach((ch, offset) => {
        if (start + offset < OTP_LENGTH) {
          next[start + offset] = ch;
        }
      });
      return next;
    });

    const targetFocus =
      pasted.length >= OTP_LENGTH
        ? OTP_LENGTH - 1
        : Math.min(OTP_LENGTH - 1, index + chars.length);
    focusBox(targetFocus);
  };

  const handleResend = () => {
    setResendNotice(
      "Resend requested in demo UI. No real OTP is generated or transmitted without a backend service."
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDemoNotice(null);

    const otp = digits.join("");
    const validation = validateOtpForm({ otp });
    if (!validation.isValid) {
      setErrorMessage(
        validation.fieldErrors.otp ??
          "Please enter the complete 6-digit verification code."
      );
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    timerRef.current = setTimeout(() => {
      setIsSubmitting(false);
      setDemoNotice(
        "Demo OTP format validated (6 digits). Actual code verification requires backend API integration."
      );
    }, 350);
  };

  return (
    <AuthShell
      heading="OTP Verification"
      subtitle="Enter the 6-digit verification code to continue."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <fieldset>
          <legend className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]">
            6-Digit Verification Code
          </legend>
          <div className="mt-3 grid grid-cols-6 gap-2 sm:gap-2.5">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                suppressHydrationWarning
                value={digit}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={(e) => handlePaste(index, e)}
                aria-label={`OTP digit ${index + 1} of ${OTP_LENGTH}`}
                aria-invalid={Boolean(errorMessage)}
                className="aspect-square w-full border border-[#D4D4D4] bg-[#FFFFFF] text-center text-base font-semibold text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
            ))}
          </div>
          {errorMessage ? (
            <p role="alert" className="mt-2.5 text-xs text-[#000000]">
              {errorMessage}
            </p>
          ) : null}
        </fieldset>

        <div className="flex items-center justify-between text-xs">
          <span className="text-[#666666]">Didn&apos;t receive a code?</span>
          <button
            type="button"
            suppressHydrationWarning
            onClick={handleResend}
            className="cursor-pointer font-medium text-[#000000] underline underline-offset-2 hover:opacity-75"
          >
            Resend Code
          </button>
        </div>

        {resendNotice ? (
          <p
            role="status"
            className="border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-[11px] leading-relaxed text-[#666666]"
          >
            {resendNotice}
          </p>
        ) : null}

        <button
          type="submit"
          suppressHydrationWarning
          disabled={isSubmitting}
          className="w-full cursor-pointer border border-[#000000] bg-[#000000] py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] disabled:cursor-wait disabled:opacity-65"
        >
          {isSubmitting ? "Validating..." : "Verify Code"}
        </button>

        {demoNotice ? (
          <div
            role="status"
            className="space-y-2 border border-[#000000] bg-[#FAFAFA] p-3.5 text-xs leading-relaxed text-[#000000]"
          >
            <p>{demoNotice}</p>
            <Link
              href="/reset-password"
              className="inline-block font-medium uppercase tracking-[0.14em] underline underline-offset-2"
            >
              Proceed to Reset Password Demo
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
