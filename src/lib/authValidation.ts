import type {
  ForgotPasswordPayload,
  LoginPayload,
  PasswordStrengthResult,
  RegisterPayload,
  ResetPasswordPayload,
  ValidationResult,
  VerifyOtpPayload,
} from "@/types/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^[6-9][0-9]{9}$/;

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidIndianMobile(mobile: string): boolean {
  const normalized = normalizeIndianMobile(mobile);
  return INDIAN_MOBILE_REGEX.test(normalized);
}

export function isValidEmailOrMobile(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes("@")) {
    return isValidEmail(trimmed);
  }
  return isValidIndianMobile(trimmed);
}

export function evaluatePasswordStrength(
  password: string
): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasLetter: /[A-Za-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasUpperOrSymbol: /[A-Z]/.test(password) && /[^A-Za-z0-9]/.test(password),
  };

  if (!checks.minLength) {
    return { score: password.length > 0 ? 1 : 0, label: "Too short", checks };
  }

  const passedCount = [
    checks.minLength,
    checks.hasLetter,
    checks.hasNumber,
    checks.hasUpperOrSymbol,
  ].filter(Boolean).length;

  if (passedCount <= 2) {
    return { score: 2, label: "Weak", checks };
  }
  if (passedCount === 3) {
    return { score: 3, label: "Fair", checks };
  }
  return { score: 4, label: "Strong", checks };
}

export function validateLoginForm(
  payload: LoginPayload
): ValidationResult<"identifier" | "password"> {
  const fieldErrors: Partial<Record<"identifier" | "password", string>> = {};
  const identifier = payload.identifier.trim();

  if (!identifier) {
    fieldErrors.identifier =
      "Please enter your email address or 10-digit Indian mobile number.";
  } else if (!isValidEmailOrMobile(identifier)) {
    fieldErrors.identifier =
      "Enter a valid email address or 10-digit Indian mobile number.";
  }

  if (!payload.password) {
    fieldErrors.password = "Please enter your password.";
  } else if (payload.password.length < 8) {
    fieldErrors.password = "Password must be at least 8 characters.";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export function validateRegisterForm(
  payload: RegisterPayload
): ValidationResult<
  | "fullName"
  | "email"
  | "mobile"
  | "password"
  | "confirmPassword"
  | "acceptTerms"
> {
  const fieldErrors: Partial<
    Record<
      | "fullName"
      | "email"
      | "mobile"
      | "password"
      | "confirmPassword"
      | "acceptTerms",
      string
    >
  > = {};

  const fullName = payload.fullName.trim();
  if (!fullName) {
    fieldErrors.fullName = "Please enter your full name.";
  } else if (fullName.length < 2) {
    fieldErrors.fullName = "Full name must be at least 2 characters.";
  }

  if (!payload.email.trim()) {
    fieldErrors.email = "Please enter your email address.";
  } else if (!isValidEmail(payload.email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (!payload.mobile.trim()) {
    fieldErrors.mobile = "Please enter your 10-digit Indian mobile number.";
  } else if (!isValidIndianMobile(payload.mobile)) {
    fieldErrors.mobile =
      "Enter a valid 10-digit Indian mobile number starting with 6–9.";
  }

  const strength = evaluatePasswordStrength(payload.password);
  if (!payload.password) {
    fieldErrors.password = "Please create a password.";
  } else if (!strength.checks.minLength) {
    fieldErrors.password = "Password must be at least 8 characters.";
  } else if (!strength.checks.hasLetter || !strength.checks.hasNumber) {
    fieldErrors.password =
      "Password must include at least one letter and one number.";
  }

  if (!payload.confirmPassword) {
    fieldErrors.confirmPassword = "Please confirm your password.";
  } else if (payload.confirmPassword !== payload.password) {
    fieldErrors.confirmPassword = "Passwords do not match.";
  }

  if (!payload.acceptTerms) {
    fieldErrors.acceptTerms =
      "You must accept the Terms & Conditions to continue.";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export function validateForgotPasswordForm(
  payload: ForgotPasswordPayload
): ValidationResult<"identifier"> {
  const fieldErrors: Partial<Record<"identifier", string>> = {};
  const identifier = payload.identifier.trim();

  if (!identifier) {
    fieldErrors.identifier =
      "Please enter your registered email address or mobile number.";
  } else if (!isValidEmailOrMobile(identifier)) {
    fieldErrors.identifier =
      "Enter a valid email address or 10-digit Indian mobile number.";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export function validateOtpForm(
  payload: VerifyOtpPayload
): ValidationResult<"otp"> {
  const fieldErrors: Partial<Record<"otp", string>> = {};
  const digits = payload.otp.trim();

  if (!/^[0-9]{6}$/.test(digits)) {
    fieldErrors.otp = "Please enter the complete 6-digit verification code.";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export function validateResetPasswordForm(
  payload: ResetPasswordPayload
): ValidationResult<"newPassword" | "confirmPassword"> {
  const fieldErrors: Partial<
    Record<"newPassword" | "confirmPassword", string>
  > = {};

  const strength = evaluatePasswordStrength(payload.newPassword);
  if (!payload.newPassword) {
    fieldErrors.newPassword = "Please enter a new password.";
  } else if (!strength.checks.minLength) {
    fieldErrors.newPassword = "Password must be at least 8 characters.";
  } else if (!strength.checks.hasLetter || !strength.checks.hasNumber) {
    fieldErrors.newPassword =
      "Password must include at least one letter and one number.";
  }

  if (!payload.confirmPassword) {
    fieldErrors.confirmPassword = "Please confirm your new password.";
  } else if (payload.confirmPassword !== payload.newPassword) {
    fieldErrors.confirmPassword = "Passwords do not match.";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}
