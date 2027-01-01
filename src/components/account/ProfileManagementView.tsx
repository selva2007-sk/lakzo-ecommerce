"use client";

import { useState, type FormEvent } from "react";
import { useAccount } from "@/context/AccountContext";
import { validateProfileForm } from "@/lib/accountValidation";
import type { CustomerGender, CustomerProfile } from "@/types/account";

export function ProfileManagementView() {
  const { profile, updateProfile } = useAccount();

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<CustomerProfile>(profile);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"fullName" | "email" | "mobile" | "dateOfBirth", string>>
  >({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleStartEdit = () => {
    setDraft(profile);
    setFieldErrors({});
    setStatusMessage(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(profile);
    setFieldErrors({});
    setIsEditing(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);

    const validation = validateProfileForm(draft);
    if (!validation.isValid) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    updateProfile({
      ...draft,
      fullName: draft.fullName.trim(),
      email: draft.email.trim(),
      mobile: draft.mobile.trim(),
    });
    setIsEditing(false);
    setStatusMessage(
      "Profile details updated in demo account state (non-sensitive local persistence)."
    );
  };

  return (
    <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-5">
        <div>
          <h2 className="text-base font-bold uppercase tracking-[0.16em] text-[#000000]">
            Profile Management
          </h2>
          <p className="mt-1 text-xs text-[#666666]">
            View and update your personal customer profile details.
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            suppressHydrationWarning
            onClick={handleStartEdit}
            className="cursor-pointer border border-[#000000] bg-[#000000] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
          >
            Edit Profile
          </button>
        ) : null}
      </div>

      {statusMessage ? (
        <p
          role="status"
          className="mt-5 border border-[#000000] bg-[#FAFAFA] p-3.5 text-xs text-[#000000]"
        >
          {statusMessage}
        </p>
      ) : null}

      {!isEditing ? (
        <dl className="mt-6 divide-y divide-[#E5E5E5]">
          <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4">
            <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#666666]">
              Full Name
            </dt>
            <dd className="text-xs font-medium text-[#000000] sm:col-span-2">
              {profile.fullName}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4">
            <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#666666]">
              Email Address
            </dt>
            <dd className="text-xs font-medium text-[#000000] sm:col-span-2">
              {profile.email}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4">
            <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#666666]">
              Mobile Number
            </dt>
            <dd className="text-xs font-medium text-[#000000] sm:col-span-2">
              +91 {profile.mobile}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4">
            <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#666666]">
              Gender
            </dt>
            <dd className="text-xs text-[#000000] sm:col-span-2">
              {profile.gender || "Not specified"}
            </dd>
          </div>
          <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4">
            <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#666666]">
              Date of Birth
            </dt>
            <dd className="text-xs text-[#000000] sm:col-span-2">
              {profile.dateOfBirth || "Not specified"}
            </dd>
          </div>
        </dl>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-fullname"
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
              >
                Full Name
              </label>
              <input
                id="profile-fullname"
                type="text"
                value={draft.fullName}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, fullName: e.target.value }));
                  if (fieldErrors.fullName) {
                    setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.fullName)}
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.fullName ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.fullName}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-email"
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={draft.email}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, email: e.target.value }));
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.email ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-mobile"
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
              >
                Indian Mobile Number
              </label>
              <div className="flex items-stretch">
                <span className="flex items-center border border-r-0 border-[#D4D4D4] bg-[#FAFAFA] px-3 text-xs font-medium text-[#666666]">
                  +91
                </span>
                <input
                  id="profile-mobile"
                  type="tel"
                  inputMode="numeric"
                  value={draft.mobile}
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, mobile: e.target.value }));
                    if (fieldErrors.mobile) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        mobile: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.mobile)}
                  className="w-full min-w-0 border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                />
              </div>
              {fieldErrors.mobile ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.mobile}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-gender"
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
              >
                Gender (Optional)
              </label>
              <select
                id="profile-gender"
                value={draft.gender}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    gender: e.target.value as CustomerGender,
                  }))
                }
                className="w-full cursor-pointer border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              >
                <option value="">Prefer not to say</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-dob"
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
              >
                Date of Birth (Optional)
              </label>
              <input
                id="profile-dob"
                type="date"
                value={draft.dateOfBirth}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    dateOfBirth: e.target.value,
                  }))
                }
                className="w-full border border-[#D4D4D4] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              className="cursor-pointer border border-[#000000] bg-[#000000] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-colors hover:bg-[#F5F5F5]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
