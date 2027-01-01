"use client";

import Link from "next/link";
import { useState } from "react";
import { useAccount } from "@/context/AccountContext";

export function AccountSettingsView() {
  const {
    notifications,
    updateNotifications,
    deletionRequested,
    requestAccountDeletion,
    cancelDeletionRequest,
  } = useAccount();

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [logoutNotice, setLogoutNotice] = useState<string | null>(null);
  const [confirmDeletion, setConfirmDeletion] = useState(false);

  const togglePref = (key: keyof typeof notifications) => {
    const next = { ...notifications, [key]: !notifications[key] };
    updateNotifications(next);
    setSavedNotice("Notification preferences updated.");
  };

  return (
    <div className="space-y-6">
      {/* Notification Preferences */}
      <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
        <h2 className="text-base font-bold uppercase tracking-[0.16em] text-[#000000]">
          Notification Preferences
        </h2>
        <p className="mt-1 text-xs text-[#666666]">
          Choose which updates you would like to receive from LAKZO.
        </p>

        {savedNotice ? (
          <p
            role="status"
            className="mt-4 border border-[#000000] bg-[#FAFAFA] p-3 text-xs text-[#000000]"
          >
            {savedNotice}
          </p>
        ) : null}

        <div className="mt-6 divide-y divide-[#E5E5E5]">
          <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000000]">
                Order &amp; Delivery Updates
              </p>
              <p className="mt-1 text-xs text-[#666666]">
                Dispatch, shipping, and delivery status updates.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifications.orderUpdates}
              onChange={() => togglePref("orderUpdates")}
              className="h-4 w-4 cursor-pointer accent-[#000000]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000000]">
                Editorial &amp; New Arrival Emails
              </p>
              <p className="mt-1 text-xs text-[#666666]">
                Seasonal fashion capsules and clean beauty launches.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifications.promotionalEmails}
              onChange={() => togglePref("promotionalEmails")}
              className="h-4 w-4 cursor-pointer accent-[#000000]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000000]">
                Wishlist Restock Alerts
              </p>
              <p className="mt-1 text-xs text-[#666666]">
                Notifications when saved sizes or shades return in stock.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifications.restockAlerts}
              onChange={() => togglePref("restockAlerts")}
              className="h-4 w-4 cursor-pointer accent-[#000000]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000000]">
                SMS Notifications
              </p>
              <p className="mt-1 text-xs text-[#666666]">
                Delivery alerts to your +91 mobile number.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifications.smsUpdates}
              onChange={() => togglePref("smsUpdates")}
              className="h-4 w-4 cursor-pointer accent-[#000000]"
            />
          </label>
        </div>
      </div>

      {/* Security Quick Link */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E5E5] bg-[#FFFFFF] p-6">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#000000]">
            Password &amp; Account Security
          </h3>
          <p className="mt-1 text-xs text-[#666666]">
            Change your password or configure security preferences.
          </p>
        </div>
        <Link
          href="/account/security"
          className="border border-[#000000] bg-[#FFFFFF] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
        >
          Manage Security
        </Link>
      </div>

      {/* Logout Confirmation & Account Deletion Request */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#000000]">
            Session &amp; Logout
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#666666]">
            Sign out of your LAKZO customer session preview.
          </p>

          {confirmLogout ? (
            <div
              role="alertdialog"
              aria-label="Confirm logout"
              className="mt-4 space-y-3 border border-[#000000] bg-[#FAFAFA] p-4"
            >
              <p className="text-xs font-medium text-[#000000]">
                Are you sure you want to log out?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmLogout(false);
                    setLogoutNotice(
                      "Logout confirmed in frontend demo. Real session termination requires backend auth integration."
                    );
                  }}
                  className="cursor-pointer border border-[#000000] bg-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF]"
                >
                  Confirm Logout
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmLogout(false)}
                  className="cursor-pointer border border-[#D4D4D4] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000]"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setLogoutNotice(null);
                setConfirmLogout(true);
              }}
              className="mt-4 cursor-pointer border border-[#000000] bg-[#FFFFFF] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
            >
              Log Out
            </button>
          )}

          {logoutNotice ? (
            <p role="status" className="mt-3 text-xs text-[#666666]">
              {logoutNotice}
            </p>
          ) : null}
        </div>

        <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#000000]">
            Account Deletion Request
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#666666]">
            Submit a request to close your account. In this frontend demo, no
            account data is permanently deleted.
          </p>

          {deletionRequested ? (
            <div className="mt-4 space-y-3">
              <p role="status" className="text-xs font-medium text-[#000000]">
                Deletion request recorded (demo only).
              </p>
              <button
                type="button"
                onClick={cancelDeletionRequest}
                className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] hover:bg-[#F5F5F5]"
              >
                Withdraw Request
              </button>
            </div>
          ) : confirmDeletion ? (
            <div
              role="alertdialog"
              aria-label="Confirm account deletion request"
              className="mt-4 space-y-3 border border-[#000000] bg-[#FAFAFA] p-4"
            >
              <p className="text-xs font-medium text-[#000000]">
                Submit account deletion request (demo only)?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    requestAccountDeletion();
                    setConfirmDeletion(false);
                  }}
                  className="cursor-pointer border border-[#000000] bg-[#000000] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF]"
                >
                  Confirm Request
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeletion(false)}
                  className="cursor-pointer border border-[#D4D4D4] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000]"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDeletion(true)}
              className="mt-4 cursor-pointer border border-[#D4D4D4] bg-[#FFFFFF] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#666666] transition-colors hover:border-[#000000] hover:text-[#000000]"
            >
              Request Account Deletion
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
