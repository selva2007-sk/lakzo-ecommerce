"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { validateLoginForm } from "@/lib/authValidation";
import { AuthShell } from "./AuthShell";
import { PasswordInput } from "./PasswordInput";

export function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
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

    const validation = validateLoginForm({
      identifier,
      password,
      rememberMe,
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
        "Demo validation passed. No session was created because backend authentication is not connected yet."
      );
    }, 350);
  };

  return (
    <AuthShell
      heading="Welcome Back"
      subtitle="Sign in with your email address or 10-digit Indian mobile number."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="login-identifier"
            className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
          >
            Email or Mobile Number
          </label>
          <input
            id="login-identifier"
            type="text"
            suppressHydrationWarning
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              if (fieldErrors.identifier) {
                setFieldErrors((prev) => ({ ...prev, identifier: undefined }));
              }
            }}
            placeholder="you@example.com or 9876543210"
            autoComplete="username"
            aria-invalid={Boolean(fieldErrors.identifier)}
            aria-describedby={
              fieldErrors.identifier ? "login-identifier-error" : undefined
            }
            className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-3 text-xs text-[#000000] placeholder:text-[#666666] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
          />
          {fieldErrors.identifier ? (
            <p
              id="login-identifier-error"
              role="alert"
              className="text-xs text-[#000000]"
            >
              {fieldErrors.identifier}
            </p>
          ) : null}
        </div>

        <PasswordInput
          id="login-password"
          label="Password"
          value={password}
          onChange={(val) => {
            setPassword(val);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={fieldErrors.password}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-[#000000]">
            <input
              type="checkbox"
              suppressHydrationWarning
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 cursor-pointer accent-[#000000]"
            />
            <span className="text-xs text-[#666666]">Remember me</span>
          </label>

          <Link
            href="/forgot-password"
            className="text-xs text-[#000000] underline underline-offset-2 transition-opacity hover:opacity-70"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          suppressHydrationWarning
          disabled={isSubmitting}
          className="w-full cursor-pointer border border-[#000000] bg-[#000000] py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] disabled:cursor-wait disabled:opacity-65"
        >
          {isSubmitting ? "Validating..." : "Login"}
        </button>

        {demoNotice ? (
          <div
            role="status"
            className="border border-[#000000] bg-[#FAFAFA] p-3.5 text-xs leading-relaxed text-[#000000]"
          >
            {demoNotice}
          </div>
        ) : null}

        <div className="border-t border-[#E5E5E5] pt-5 text-center text-xs text-[#666666]">
          New to LAKZO?{" "}
          <Link
            href="/register"
            className="font-medium text-[#000000] underline underline-offset-2 hover:opacity-75"
          >
            Create an Account
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
