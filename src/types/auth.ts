export interface LoginPayload {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface ForgotPasswordPayload {
  identifier: string;
}

export interface VerifyOtpPayload {
  otp: string;
}

export interface ResetPasswordPayload {
  newPassword: string;
  confirmPassword: string;
}

export interface ValidationResult<TField extends string = string> {
  isValid: boolean;
  fieldErrors: Partial<Record<TField, string>>;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Too short" | "Weak" | "Fair" | "Strong";
  checks: {
    minLength: boolean;
    hasLetter: boolean;
    hasNumber: boolean;
    hasUpperOrSymbol: boolean;
  };
}

export interface AuthServiceContract {
  login: (payload: LoginPayload) => Promise<{ message: string }>;
  register: (payload: RegisterPayload) => Promise<{ message: string }>;
  requestPasswordReset: (
    payload: ForgotPasswordPayload
  ) => Promise<{ message: string }>;
  verifyOtp: (payload: VerifyOtpPayload) => Promise<{ message: string }>;
  resetPassword: (payload: ResetPasswordPayload) => Promise<{ message: string }>;
}
