import { describe, expect, it } from "vitest";
import {
  evaluatePasswordStrength,
  isValidEmail,
  isValidIndianMobile,
  validateForgotPasswordForm,
  validateLoginForm,
  validateOtpForm,
  validateRegisterForm,
  validateResetPasswordForm,
} from "@/lib/authValidation";

describe("authValidation", () => {
  it("validates email addresses accurately", () => {
    expect(isValidEmail("ananya@lakzo.in")).toBe(true);
    expect(isValidEmail("invalid-email")).toBe(false);
    expect(isValidEmail("user@domain")).toBe(false);
  });

  it("validates 10-digit Indian mobile numbers", () => {
    expect(isValidIndianMobile("9876543210")).toBe(true);
    expect(isValidIndianMobile("+91 98765 43210")).toBe(true);
    expect(isValidIndianMobile("5876543210")).toBe(false);
    expect(isValidIndianMobile("98765")).toBe(false);
  });

  it("evaluates password strength rules", () => {
    expect(evaluatePasswordStrength("abc").label).toBe("Too short");
    expect(evaluatePasswordStrength("abcdefgh").label).toBe("Weak");
    expect(evaluatePasswordStrength("lakzo2026").label).toBe("Fair");
    expect(evaluatePasswordStrength("Lakzo@2026").label).toBe("Strong");
  });

  it("validates login, register, forgot password, OTP, and reset forms", () => {
    expect(
      validateLoginForm({
        identifier: "bad",
        password: "123",
        rememberMe: false,
      }).isValid
    ).toBe(false);
    expect(
      validateLoginForm({
        identifier: "9876543210",
        password: "Password1",
        rememberMe: true,
      }).isValid
    ).toBe(true);

    const badReg = validateRegisterForm({
      fullName: "A",
      email: "bad-email",
      mobile: "1234567890",
      password: "short",
      confirmPassword: "mismatch",
      acceptTerms: false,
    });
    expect(badReg.isValid).toBe(false);
    expect(badReg.fieldErrors.email).toBeDefined();
    expect(badReg.fieldErrors.mobile).toBeDefined();
    expect(badReg.fieldErrors.confirmPassword).toBeDefined();
    expect(badReg.fieldErrors.acceptTerms).toBeDefined();

    expect(validateForgotPasswordForm({ identifier: "" }).isValid).toBe(false);
    expect(
      validateForgotPasswordForm({ identifier: "user@lakzo.in" }).isValid
    ).toBe(true);

    expect(validateOtpForm({ otp: "123" }).isValid).toBe(false);
    expect(validateOtpForm({ otp: "123456" }).isValid).toBe(true);

    expect(
      validateResetPasswordForm({
        newPassword: "Password1",
        confirmPassword: "Password2",
      }).isValid
    ).toBe(false);
    expect(
      validateResetPasswordForm({
        newPassword: "Password1",
        confirmPassword: "Password1",
      }).isValid
    ).toBe(true);
  });
});
