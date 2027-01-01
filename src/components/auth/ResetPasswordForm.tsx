"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { validateResetPasswordForm } from "@/lib/authValidation";
import { AuthShell } from "./AuthShell";
import { PasswordInput } from "./PasswordInput";

export function ResetPasswordForm() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    newPassword?: string;
    confirmPassword?: string;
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

    const validation = validateResetPasswordForm({
      newPassword,
      confirmPassword,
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
        "Demo validation passed. Saving your new password requires backend API integration."
      );
    }, 350);
  };

  return (
    <AuthShell
      heading="Reset Password"
      subtitle="Create a new password for your LAKZO account."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <PasswordInput
          id="reset-new-password"
          label="New Password"
          value={newPassword}
          onChange={(val) => {
            setNewPassword(val);
            if (fieldErrors.newPassword) {
              setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
            }
          }}
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          error={fieldErrors.newPassword}
          showStrength
        />

        <PasswordInput
          id="reset-confirm-password"
          label="Confirm Password"
          value={confirmPassword}
          onChange={(val) => {
            setConfirmPassword(val);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({
                ...prev,
                confirmPassword: undefined,
              }));
            }
          }}
          placeholder="Re-enter new password"
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
        />

        <button
          type="submit"
          suppressHydrationWarning
          disabled={isSubmitting}
          className="w-full cursor-pointer border border-[#000000] bg-[#000000] py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] disabled:cursor-wait disabled:opacity-65"
        >
          {isSubmitting ? "Validating..." : "Save New Password"}
        </button>

        {demoNotice ? (
          <div
            role="status"
            className="space-y-2 border border-[#000000] bg-[#FAFAFA] p-3.5 text-xs leading-relaxed text-[#000000]"
          >
            <p>{demoNotice}</p>
            <Link
              href="/login"
              className="inline-block font-medium uppercase tracking-[0.14em] underline underline-offset-2"
            >
              Return to Login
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
