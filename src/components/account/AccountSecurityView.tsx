"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { useAccount } from "@/context/AccountContext";
import { validateResetPasswordForm } from "@/lib/authValidation";

export function AccountSecurityView() {
  const { security, updateSecurity } = useAccount();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [securityNotice, setSecurityNotice] = useState<string | null>(null);

  const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordStatus(null);

    const errors: {
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    } = {};

    if (!currentPassword) {
      errors.currentPassword = "Please enter your current password.";
    }

    const resetCheck = validateResetPasswordForm({
      newPassword,
      confirmPassword,
    });
    if (!resetCheck.isValid) {
      errors.newPassword = resetCheck.fieldErrors.newPassword;
      errors.confirmPassword = resetCheck.fieldErrors.confirmPassword;
    }

    if (errors.currentPassword || errors.newPassword || errors.confirmPassword) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    // Do NOT store passwords anywhere in localStorage or sessionStorage.
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordStatus(
      "Password format validated (demo only). No password was stored; actual password changes require backend authentication integration."
    );
  };

  const toggleSecurityFlag = (key: keyof typeof security) => {
    updateSecurity({ ...security, [key]: !security[key] });
    setSecurityNotice("Security preference updated in demo account state.");
  };

  return (
    <div className="space-y-6">
      {/* Password Change Form */}
      <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <h2 className="text-base font-bold uppercase tracking-[0.16em] text-[#000000]">
          Change Password
        </h2>
        <p className="mt-1 text-xs text-[#666666]">
          Frontend validation demo — passwords are never persisted in browser
          storage.
        </p>

        <form
          onSubmit={handlePasswordSubmit}
          noValidate
          className="mt-6 max-w-md space-y-4"
        >
          <PasswordInput
            id="sec-current-password"
            label="Current Password"
            value={currentPassword}
            onChange={(val) => {
              setCurrentPassword(val);
              if (fieldErrors.currentPassword) {
                setFieldErrors((prev) => ({
                  ...prev,
                  currentPassword: undefined,
                }));
              }
            }}
            placeholder="Enter current password"
            autoComplete="current-password"
            error={fieldErrors.currentPassword}
          />

          <PasswordInput
            id="sec-new-password"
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
            id="sec-confirm-password"
            label="Confirm New Password"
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
            className="cursor-pointer border border-[#000000] bg-[#000000] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
          >
            Update Password
          </button>

          {passwordStatus ? (
            <p
              role="status"
              className="border border-[#000000] bg-[#FAFAFA] p-3.5 text-xs leading-relaxed text-[#000000]"
            >
              {passwordStatus}
            </p>
          ) : null}
        </form>
      </div>

      {/* Security Preferences */}
      <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
          Security Controls
        </h3>

        {securityNotice ? (
          <p
            role="status"
            className="mt-4 border border-[#000000] bg-[#FAFAFA] p-3 text-xs text-[#000000]"
          >
            {securityNotice}
          </p>
        ) : null}

        <div className="mt-4 divide-y divide-[#E5E5E5]">
          <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000000]">
                Two-Step Verification (Demo UI)
              </p>
              <p className="mt-1 text-xs text-[#666666]">
                Require OTP confirmation on unrecognized sign-ins once backend
                auth is active.
              </p>
            </div>
            <input
              type="checkbox"
              checked={security.twoFactorDemoEnabled}
              onChange={() => toggleSecurityFlag("twoFactorDemoEnabled")}
              className="h-4 w-4 cursor-pointer accent-[#000000]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000000]">
                Login Activity Alerts
              </p>
              <p className="mt-1 text-xs text-[#666666]">
                Receive email alerts when a new device accesses your account.
              </p>
            </div>
            <input
              type="checkbox"
              checked={security.loginAlertsEnabled}
              onChange={() => toggleSecurityFlag("loginAlertsEnabled")}
              className="h-4 w-4 cursor-pointer accent-[#000000]"
            />
          </label>
        </div>

        <div className="mt-6 border-t border-[#E5E5E5] pt-5">
          <Link
            href="/account/settings"
            className="text-xs font-medium text-[#000000] underline underline-offset-4 hover:opacity-75"
          >
            Manage Logout &amp; Account Deletion Request in Settings
          </Link>
        </div>
      </div>
    </div>
  );
}
