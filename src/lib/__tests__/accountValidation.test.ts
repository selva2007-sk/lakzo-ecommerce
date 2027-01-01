import { describe, expect, it } from "vitest";
import {
  isValidIndianPinCode,
  validateAddressForm,
  validateProfileForm,
} from "@/lib/accountValidation";

describe("accountValidation", () => {
  it("validates 6-digit Indian PIN codes", () => {
    expect(isValidIndianPinCode("400001")).toBe(true);
    expect(isValidIndianPinCode("110001")).toBe(true);
    expect(isValidIndianPinCode("010001")).toBe(false);
    expect(isValidIndianPinCode("4000")).toBe(false);
  });

  it("validates customer profile fields", () => {
    expect(
      validateProfileForm({
        fullName: "A",
        email: "bad",
        mobile: "12345",
        gender: "",
        dateOfBirth: "",
      }).isValid
    ).toBe(false);

    expect(
      validateProfileForm({
        fullName: "Ananya Sharma",
        email: "ananya@lakzo.in",
        mobile: "9876543210",
        gender: "Female",
        dateOfBirth: "1996-08-14",
      }).isValid
    ).toBe(true);
  });

  it("validates customer delivery address fields", () => {
    const invalid = validateAddressForm({
      fullName: "",
      mobile: "12345",
      pinCode: "123",
      houseDetails: "",
      streetArea: "",
      landmark: "",
      city: "",
      district: "",
      state: "",
      addressType: "Home",
      isDefault: false,
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.fieldErrors.pinCode).toBeDefined();
    expect(invalid.fieldErrors.mobile).toBeDefined();

    const valid = validateAddressForm({
      fullName: "Ananya Sharma",
      mobile: "9876543210",
      pinCode: "560001",
      houseDetails: "12 Residency Road",
      streetArea: "Ashok Nagar",
      landmark: "Near Metro",
      city: "Bengaluru",
      district: "Bengaluru Urban",
      state: "Karnataka",
      addressType: "Work",
      isDefault: true,
    });
    expect(valid.isValid).toBe(true);
  });
});
