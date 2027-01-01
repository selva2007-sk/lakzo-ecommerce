"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { useSeller } from "@/context/SellerContext";
import { evaluatePasswordStrength } from "@/lib/authValidation";

export function SellerSettingsView() {
  const {
    storeProfile,
    verificationStatus,
    onboardingStepData,
    settings,
    updateSettings,
    resetDemoState,
  } = useSeller();

  const [localSettings, setLocalSettings] = useState(settings);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMessage, setPwMessage] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleSavePreferences = () => {
    updateSettings({
      ...localSettings,
      lowStockThreshold: Math.max(1, Math.min(50, localSettings.lowStockThreshold)),
    });
    setSettingsSavedMsg("Seller workspace preferences saved (demo state).");
  };

  const handlePasswordChangeDemo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPwMessage(null);
    setPwError(null);

    if (!currentPassword) {
      setPwError("Enter your current password to validate.");
      return;
    }
    const strength = evaluatePasswordStrength(newPassword);
    if (!strength.checks.minLength || !strength.checks.hasLetter || !strength.checks.hasNumber) {
      setPwError("New password must be at least 8 characters with letters and numbers.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("New password confirmation does not match.");
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPwMessage(
      "Password change validated (demo only). Passwords are never saved in browser storage."
    );
  };

  return (
    <div className="space-y-8">
      {/* Account Information */}
      <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6">
        <h2 className="border-b border-[#E5E5E5] pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
          Seller Account Summary
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
              Seller ID
            </dt>
            <dd className="mt-1 font-semibold text-[#000000]">
              {storeProfile.sellerId}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
              Authorized Signatory
            </dt>
            <dd className="mt-1 font-semibold text-[#000000]">
              {onboardingStepData.ownerFullName}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
              Store Email
            </dt>
            <dd className="mt-1 font-semibold text-[#000000]">
              {storeProfile.contactEmail}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-[0.16em] text-[#666666]">
              Verification State
            </dt>
            <dd className="mt-1 font-semibold text-[#000000]">
              {verificationStatus}
            </dd>
          </div>
        </dl>
      </section>

      {/* Store Settings & Notification Preferences */}
      <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6">
        <h2 className="border-b border-[#E5E5E5] pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
          Store Operations &amp; Notification Preferences
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="set-low-stock"
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]"
              >
                Low-Stock Alert Threshold (Units)
              </label>
              <input
                id="set-low-stock"
                type="number"
                min={1}
                max={50}
                value={localSettings.lowStockThreshold}
                onChange={(e) =>
                  setLocalSettings((p) => ({
                    ...p,
                    lowStockThreshold: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="w-36 border border-[#D4D4D4] px-3 py-2 text-xs text-[#000000]"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#000000]">
              <input
                type="checkbox"
                checked={localSettings.autoConfirmPrepaidDemo}
                onChange={(e) =>
                  setLocalSettings((p) => ({
                    ...p,
                    autoConfirmPrepaidDemo: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-[#000000]"
              />
              <span>
                Auto-flag prepaid sub-orders as ready for acceptance review
                (demo rule)
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#000000]">
              <input
                type="checkbox"
                checked={localSettings.vacationAutoReply}
                onChange={(e) =>
                  setLocalSettings((p) => ({
                    ...p,
                    vacationAutoReply: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-[#000000]"
              />
              <span>Display dispatch-pause banner when Store Status is Vacation Mode</span>
            </label>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]">
              Notification Channels
            </p>
            {(
              [
                ["newOrderAlerts", "New multi-vendor sub-order alerts"],
                ["lowStockAlerts", "Variant & SKU low-stock alerts"],
                ["returnRequestAlerts", "Customer return & cancellation alerts"],
                ["payoutStatusAlerts", "Settlement & payout cycle status updates"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2.5 text-xs text-[#000000]"
              >
                <input
                  type="checkbox"
                  checked={localSettings.notifications[key]}
                  onChange={(e) =>
                    setLocalSettings((p) => ({
                      ...p,
                      notifications: {
                        ...p.notifications,
                        [key]: e.target.checked,
                      },
                    }))
                  }
                  className="h-4 w-4 accent-[#000000]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        {settingsSavedMsg ? (
          <p
            role="status"
            className="mt-4 border border-[#000000] bg-[#FAFAFA] p-3 text-xs text-[#000000]"
          >
            {settingsSavedMsg}
          </p>
        ) : null}

        <div className="mt-5 border-t border-[#E5E5E5] pt-4">
          <button
            type="button"
            onClick={handleSavePreferences}
            className="cursor-pointer border border-[#000000] bg-[#000000] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
          >
            Save Preferences
          </button>
        </div>
      </section>

      {/* Security & Password Interface */}
      <section className="border border-[#E5E5E5] bg-[#FFFFFF] p-5 sm:p-6">
        <h2 className="border-b border-[#E5E5E5] pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
          Security Settings (Frontend Demo)
        </h2>

        <div className="mt-4">
          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#000000]">
            <input
              type="checkbox"
              checked={localSettings.twoFactorPromptEnabled}
              onChange={(e) => {
                const next = {
                  ...localSettings,
                  twoFactorPromptEnabled: e.target.checked,
                };
                setLocalSettings(next);
                updateSettings(next);
              }}
              className="h-4 w-4 accent-[#000000]"
            />
            <span>Require 2-step OTP prompt before payout or tax edits (backend hook)</span>
          </label>
        </div>

        <form
          onSubmit={handlePasswordChangeDemo}
          noValidate
          className="mt-6 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <PasswordInput
              id="seller-cur-pw"
              label="Current Password"
              value={currentPassword}
              onChange={setCurrentPassword}
              autoComplete="current-password"
            />
          </div>
          <PasswordInput
            id="seller-new-pw"
            label="New Password"
            value={newPassword}
            onChange={setNewPassword}
            autoComplete="new-password"
            showStrength
          />
          <PasswordInput
            id="seller-conf-pw"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
          />

          {pwError ? (
            <p role="alert" className="text-xs text-[#000000] sm:col-span-2">
              {pwError}
            </p>
          ) : null}
          {pwMessage ? (
            <p
              role="status"
              className="border border-[#000000] bg-[#FAFAFA] p-3 text-xs text-[#000000] sm:col-span-2"
            >
              {pwMessage}
            </p>
          ) : null}

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
            >
              Update Password (Demo Validation)
            </button>
          </div>
        </form>
      </section>

      {/* Session & Demo Reset */}
      <section className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#000000]">
            Seller Session Controls
          </h2>
          <p className="mt-1 text-xs text-[#666666]">
            Sign out of Seller Central or restore sample marketplace data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              resetDemoState();
              setSettingsSavedMsg("Sample seller demo data restored.");
            }}
            className="cursor-pointer border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#666666] hover:border-[#000000] hover:text-[#000000]"
          >
            Reset Demo Data
          </button>

          {!showLogoutConfirm ? (
            <button
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              className="cursor-pointer border border-[#000000] bg-[#000000] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
            >
              Sign Out
            </button>
          ) : (
            <div className="flex items-center gap-2 border border-[#000000] bg-[#FFFFFF] px-3 py-2">
              <span className="text-[11px] text-[#000000]">Confirm sign out?</span>
              <Link
                href="/seller/login"
                className="bg-[#000000] px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#FFFFFF]"
              >
                Yes, Sign Out
              </Link>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="cursor-pointer px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-[#666666]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
