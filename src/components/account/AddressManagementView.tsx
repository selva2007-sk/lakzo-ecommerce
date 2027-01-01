"use client";

import { useState, type FormEvent } from "react";
import { useAccount } from "@/context/AccountContext";
import {
  validateAddressForm,
  type AddressFormValues,
} from "@/lib/accountValidation";
import type { AddressType, CustomerAddress } from "@/types/account";

const EMPTY_ADDRESS_FORM: AddressFormValues = {
  fullName: "",
  mobile: "",
  pinCode: "",
  houseDetails: "",
  streetArea: "",
  landmark: "",
  city: "",
  district: "",
  state: "",
  addressType: "Home",
  isDefault: false,
};

const ADDRESS_TYPES: readonly AddressType[] = ["Home", "Work", "Other"];

export function AddressManagementView() {
  const {
    addresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
  } = useAccount();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formValues, setFormValues] =
    useState<AddressFormValues>(EMPTY_ADDRESS_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const openAddForm = () => {
    setEditingId(null);
    setFormValues(EMPTY_ADDRESS_FORM);
    setFieldErrors({});
    setStatusMessage(null);
    setFormOpen(true);
  };

  const openEditForm = (addr: CustomerAddress) => {
    setEditingId(addr.id);
    setFormValues({
      fullName: addr.fullName,
      mobile: addr.mobile,
      pinCode: addr.pinCode,
      houseDetails: addr.houseDetails,
      streetArea: addr.streetArea,
      landmark: addr.landmark ?? "",
      city: addr.city,
      district: addr.district,
      state: addr.state,
      addressType: addr.addressType,
      isDefault: addr.isDefault,
    });
    setFieldErrors({});
    setStatusMessage(null);
    setFormOpen(true);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateAddressForm(formValues);
    if (!validation.isValid) {
      setFieldErrors(validation.fieldErrors as Record<string, string>);
      return;
    }

    const cleaned: AddressFormValues = {
      ...formValues,
      fullName: formValues.fullName.trim(),
      mobile: formValues.mobile.trim(),
      pinCode: formValues.pinCode.trim(),
      houseDetails: formValues.houseDetails.trim(),
      streetArea: formValues.streetArea.trim(),
      landmark: formValues.landmark?.trim() || undefined,
      city: formValues.city.trim(),
      district: formValues.district.trim(),
      state: formValues.state.trim(),
    };

    if (editingId) {
      updateAddress(editingId, cleaned);
      setStatusMessage("Address updated.");
    } else {
      addAddress(cleaned);
      setStatusMessage("New address added.");
    }

    setFormOpen(false);
    setEditingId(null);
    setFieldErrors({});
  };

  const handleConfirmDelete = (id: string) => {
    deleteAddress(id);
    setPendingDeleteId(null);
    setStatusMessage("Address deleted.");
  };

  const updateField = <K extends keyof AddressFormValues>(
    key: K,
    value: AddressFormValues[K]
  ) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E5E5] bg-[#FFFFFF] p-6">
        <div>
          <h2 className="text-base font-bold uppercase tracking-[0.16em] text-[#000000]">
            Saved Addresses
          </h2>
          <p className="mt-1 text-xs text-[#666666]">
            Manage delivery addresses across India ({addresses.length} saved).
          </p>
        </div>

        <button
          type="button"
          suppressHydrationWarning
          onClick={openAddForm}
          className="cursor-pointer border border-[#000000] bg-[#000000] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
        >
          Add Address
        </button>
      </div>

      {statusMessage ? (
        <p
          role="status"
          className="border border-[#000000] bg-[#FAFAFA] p-3.5 text-xs text-[#000000]"
        >
          {statusMessage}
        </p>
      ) : null}

      {/* Add / Edit Address Form */}
      {formOpen ? (
        <form
          onSubmit={handleSave}
          noValidate
          aria-label={editingId ? "Edit address form" : "Add address form"}
          className="space-y-5 border border-[#000000] bg-[#FFFFFF] p-6"
        >
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
              {editingId ? "Edit Delivery Address" : "Add New Delivery Address"}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer text-xs text-[#666666] underline underline-offset-2 hover:text-[#000000]"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="addr-fullname"
                className="text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                Full Name
              </label>
              <input
                id="addr-fullname"
                type="text"
                value={formValues.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
                className="w-full border border-[#D4D4D4] px-3 py-2.5 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.fullName ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.fullName}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="addr-mobile"
                className="text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                Mobile Number
              </label>
              <input
                id="addr-mobile"
                type="tel"
                inputMode="numeric"
                value={formValues.mobile}
                onChange={(e) => updateField("mobile", e.target.value)}
                placeholder="9876543210"
                className="w-full border border-[#D4D4D4] px-3 py-2.5 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.mobile ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.mobile}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="addr-pincode"
                className="text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                PIN Code
              </label>
              <input
                id="addr-pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={formValues.pinCode}
                onChange={(e) =>
                  updateField(
                    "pinCode",
                    e.target.value.replace(/\D/g, "").slice(0, 6)
                  )
                }
                placeholder="400001"
                className="w-full border border-[#D4D4D4] px-3 py-2.5 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.pinCode ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.pinCode}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="addr-house"
                className="text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                House / Building Details
              </label>
              <input
                id="addr-house"
                type="text"
                value={formValues.houseDetails}
                onChange={(e) => updateField("houseDetails", e.target.value)}
                className="w-full border border-[#D4D4D4] px-3 py-2.5 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.houseDetails ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.houseDetails}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label
                htmlFor="addr-street"
                className="text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                Street / Area
              </label>
              <input
                id="addr-street"
                type="text"
                value={formValues.streetArea}
                onChange={(e) => updateField("streetArea", e.target.value)}
                className="w-full border border-[#D4D4D4] px-3 py-2.5 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.streetArea ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.streetArea}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="addr-landmark"
                className="text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                Landmark (Optional)
              </label>
              <input
                id="addr-landmark"
                type="text"
                value={formValues.landmark ?? ""}
                onChange={(e) => updateField("landmark", e.target.value)}
                className="w-full border border-[#D4D4D4] px-3 py-2.5 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="addr-city"
                className="text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                City
              </label>
              <input
                id="addr-city"
                type="text"
                value={formValues.city}
                onChange={(e) => updateField("city", e.target.value)}
                className="w-full border border-[#D4D4D4] px-3 py-2.5 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.city ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.city}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="addr-district"
                className="text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                District
              </label>
              <input
                id="addr-district"
                type="text"
                value={formValues.district}
                onChange={(e) => updateField("district", e.target.value)}
                className="w-full border border-[#D4D4D4] px-3 py-2.5 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.district ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.district}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="addr-state"
                className="text-[11px] font-medium uppercase tracking-[0.16em]"
              >
                State
              </label>
              <input
                id="addr-state"
                type="text"
                value={formValues.state}
                onChange={(e) => updateField("state", e.target.value)}
                className="w-full border border-[#D4D4D4] px-3 py-2.5 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
              />
              {fieldErrors.state ? (
                <p role="alert" className="text-xs text-[#000000]">
                  {fieldErrors.state}
                </p>
              ) : null}
            </div>
          </div>

          {/* Address Type Selector */}
          <fieldset>
            <legend className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#000000]">
              Address Type
            </legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {ADDRESS_TYPES.map((type) => {
                const selected = formValues.addressType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => updateField("addressType", type)}
                    aria-pressed={selected}
                    className={`cursor-pointer border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                      selected
                        ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                        : "border-[#D4D4D4] bg-[#FFFFFF] text-[#000000] hover:border-[#000000]"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#000000]">
            <input
              type="checkbox"
              checked={formValues.isDefault}
              onChange={(e) => updateField("isDefault", e.target.checked)}
              className="h-3.5 w-3.5 cursor-pointer accent-[#000000]"
            />
            <span>Set as default delivery address</span>
          </label>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              className="cursor-pointer border border-[#000000] bg-[#000000] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              {editingId ? "Update Address" : "Save Address"}
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-colors hover:bg-[#F5F5F5]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {/* Saved Addresses List */}
      {addresses.length === 0 ? (
        <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#000000]">
            No saved addresses
          </p>
          <p className="mt-2 text-xs text-[#666666]">
            Add a delivery address to speed up future orders.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {addresses.map((addr) => {
            const isConfirmingDelete = pendingDeleteId === addr.id;
            return (
              <article
                key={addr.id}
                className={`flex flex-col justify-between border p-5 ${
                  addr.isDefault
                    ? "border-[#000000] bg-[#FFFFFF]"
                    : "border-[#E5E5E5] bg-[#FFFFFF]"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="border border-[#D4D4D4] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#000000]">
                        {addr.addressType}
                      </span>
                      {addr.isDefault ? (
                        <span className="bg-[#000000] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
                          Default
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[#000000]">
                    {addr.fullName}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#666666]">
                    {addr.houseDetails}, {addr.streetArea}
                    {addr.landmark ? `, ${addr.landmark}` : ""}
                  </p>
                  <p className="text-xs text-[#666666]">
                    {addr.city}, {addr.district}, {addr.state} —{" "}
                    <span className="font-medium text-[#000000]">
                      {addr.pinCode}
                    </span>
                  </p>
                  <p className="mt-1.5 text-xs text-[#666666]">
                    Mobile: +91 {addr.mobile}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E5E5E5] pt-4">
                  {isConfirmingDelete ? (
                    <div
                      role="alertdialog"
                      aria-label={`Confirm deleting address for ${addr.fullName}`}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <span className="text-xs font-medium text-[#000000]">
                        Delete this address?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleConfirmDelete(addr.id)}
                          className="cursor-pointer border border-[#000000] bg-[#000000] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF]"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          className="cursor-pointer border border-[#D4D4D4] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium uppercase tracking-[0.14em]">
                      <button
                        type="button"
                        onClick={() => openEditForm(addr)}
                        className="cursor-pointer text-[#000000] underline underline-offset-4 hover:opacity-70"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(addr.id)}
                        className="cursor-pointer text-[#666666] underline underline-offset-4 hover:text-[#000000]"
                      >
                        Delete
                      </button>
                      {!addr.isDefault ? (
                        <button
                          type="button"
                          onClick={() => {
                            setDefaultAddress(addr.id);
                            setStatusMessage("Default delivery address updated.");
                          }}
                          className="cursor-pointer text-[#000000] underline underline-offset-4 hover:opacity-70"
                        >
                          Set as Default
                        </button>
                      ) : null}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
