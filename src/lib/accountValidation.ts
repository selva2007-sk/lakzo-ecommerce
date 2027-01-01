import { isValidEmail, isValidIndianMobile } from "@/lib/authValidation";
import type { CustomerAddress, CustomerProfile } from "@/types/account";
import type { ValidationResult } from "@/types/auth";

export const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;

export function isValidIndianPinCode(pinCode: string): boolean {
  return INDIAN_PIN_REGEX.test(pinCode.trim());
}

export function validateProfileForm(
  profile: CustomerProfile
): ValidationResult<"fullName" | "email" | "mobile" | "dateOfBirth"> {
  const fieldErrors: Partial<
    Record<"fullName" | "email" | "mobile" | "dateOfBirth", string>
  > = {};

  if (!profile.fullName.trim()) {
    fieldErrors.fullName = "Please enter your full name.";
  } else if (profile.fullName.trim().length < 2) {
    fieldErrors.fullName = "Full name must be at least 2 characters.";
  }

  if (!profile.email.trim()) {
    fieldErrors.email = "Please enter your email address.";
  } else if (!isValidEmail(profile.email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (!profile.mobile.trim()) {
    fieldErrors.mobile = "Please enter your 10-digit Indian mobile number.";
  } else if (!isValidIndianMobile(profile.mobile)) {
    fieldErrors.mobile =
      "Enter a valid 10-digit Indian mobile number starting with 6–9.";
  }

  if (profile.dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(profile.dateOfBirth)) {
    fieldErrors.dateOfBirth = "Please select a valid date.";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export type AddressFormValues = Omit<CustomerAddress, "id">;

export function validateAddressForm(
  address: AddressFormValues
): ValidationResult<
  | "fullName"
  | "mobile"
  | "pinCode"
  | "houseDetails"
  | "streetArea"
  | "city"
  | "district"
  | "state"
> {
  const fieldErrors: Partial<
    Record<
      | "fullName"
      | "mobile"
      | "pinCode"
      | "houseDetails"
      | "streetArea"
      | "city"
      | "district"
      | "state",
      string
    >
  > = {};

  if (!address.fullName.trim() || address.fullName.trim().length < 2) {
    fieldErrors.fullName = "Please enter the recipient's full name.";
  }

  if (!address.mobile.trim() || !isValidIndianMobile(address.mobile)) {
    fieldErrors.mobile =
      "Enter a valid 10-digit Indian mobile number starting with 6–9.";
  }

  if (!isValidIndianPinCode(address.pinCode)) {
    fieldErrors.pinCode =
      "Enter a valid 6-digit Indian PIN code (e.g. 400001).";
  }

  if (!address.houseDetails.trim()) {
    fieldErrors.houseDetails = "Please enter house, flat, or building details.";
  }

  if (!address.streetArea.trim()) {
    fieldErrors.streetArea = "Please enter street, colony, or area.";
  }

  if (!address.city.trim()) {
    fieldErrors.city = "Please enter city or town.";
  }

  if (!address.district.trim()) {
    fieldErrors.district = "Please enter district.";
  }

  if (!address.state.trim()) {
    fieldErrors.state = "Please enter state.";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}
