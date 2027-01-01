"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { validateRegisterForm } from "@/lib/authValidation";
import { AuthShell } from "./AuthShell";
import { PasswordInput } from "./PasswordInput";

type RegisterField =
  | "fullName"
  | "email"
  | "mobile"
  | "password"
  | "confirmPassword"
  | "acceptTerms";

export function RegisterForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<RegisterField, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const clearFieldError = (field: RegisterField) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDemoNotice(null);

    const validation = validateRegisterForm({
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      acceptTerms,
    });

    if (!validation.isValid) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    timerRef.current = setTimeout(() => {
      setIsSubmitting(false);
      setDemoNotice(
        "Demo validation passed. No account was created or stored because backend registration API is not connected yet."
      );
    }, 350);
  };

  return (
    <AuthShell
      heading="Create Your LAKZO Account"
      subtitle="Join LAKZO for personalized fashion and beauty discovery."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="reg-fullname"
            className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
          >
            Full Name
          </label>
          <input
            id="reg-fullname"
            type="text"
            suppressHydrationWarning
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError("fullName");
            }}
            placeholder="Ananya Sharma"
            autoComplete="name"
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={
              fieldErrors.fullName ? "reg-fullname-error" : undefined
            }
            className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] placeholder:text-[#666666] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
          />
          {fieldErrors.fullName ? (
            <p
              id="reg-fullname-error"
              role="alert"
              className="text-xs text-[#000000]"
            >
              {fieldErrors.fullName}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="reg-email"
            className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
          >
            Email Address
          </label>
          <input
            id="reg-email"
            type="email"
            suppressHydrationWarning
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "reg-email-error" : undefined}
            className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] placeholder:text-[#666666] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
          />
          {fieldErrors.email ? (
            <p
              id="reg-email-error"
              role="alert"
              className="text-xs text-[#000000]"
            >
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="reg-mobile"
            className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
          >
            Indian Mobile Number
          </label>
          <div className="flex items-stretch">
            <span className="flex items-center border border-r-0 border-[#D4D4D4] bg-[#FAFAFA] px-3 text-xs font-medium text-[#666666]">
              +91
            </span>
            <input
              id="reg-mobile"
              type="tel"
              inputMode="numeric"
              suppressHydrationWarning
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value);
                clearFieldError("mobile");
              }}
              placeholder="9876543210"
              autoComplete="tel-national"
              aria-invalid={Boolean(fieldErrors.mobile)}
              aria-describedby={
                fieldErrors.mobile ? "reg-mobile-error" : undefined
              }
              className="w-full min-w-0 border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] placeholder:text-[#666666] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
            />
          </div>
          {fieldErrors.mobile ? (
            <p
              id="reg-mobile-error"
              role="alert"
              className="text-xs text-[#000000]"
            >
              {fieldErrors.mobile}
            </p>
          ) : null}
        </div>

        <PasswordInput
          id="reg-password"
          label="Password"
          value={password}
          onChange={(val) => {
            setPassword(val);
            clearFieldError("password");
          }}
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          error={fieldErrors.password}
          showStrength
        />

        <PasswordInput
          id="reg-confirm-password"
          label="Confirm Password"
          value={confirmPassword}
          onChange={(val) => {
            setConfirmPassword(val);
            clearFieldError("confirmPassword");
          }}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
        />

        <div className="flex flex-col gap-1.5 pt-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#666666]">
            <input
              type="checkbox"
              suppressHydrationWarning
              checked={acceptTerms}
              onChange={(e) => {
                setAcceptTerms(e.target.checked);
                clearFieldError("acceptTerms");
              }}
              aria-invalid={Boolean(fieldErrors.acceptTerms)}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#000000]"
            />
            <span className="leading-relaxed">
              I agree to the{" "}
              <Link
                href="/#terms-and-conditions"
                className="text-[#000000] underline underline-offset-2"
              >
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link
                href="/#privacy-policy"
                className="text-[#000000] underline underline-offset-2"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {fieldErrors.acceptTerms ? (
            <p role="alert" className="text-xs text-[#000000]">
              {fieldErrors.acceptTerms}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          suppressHydrationWarning
          disabled={isSubmitting}
          className="mt-2 w-full cursor-pointer border border-[#000000] bg-[#000000] py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] disabled:cursor-wait disabled:opacity-65"
        >
          {isSubmitting ? "Validating..." : "Create Account"}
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
              Preview OTP Verification UI
            </Link>
          </div>
        ) : null}

        <div className="border-t border-[#E5E5E5] pt-5 text-center text-xs text-[#666666]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-[#000000] underline underline-offset-2 hover:opacity-75"
          >
            Sign In
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
