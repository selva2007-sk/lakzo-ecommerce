import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { VerifyOtpForm } from "@/components/auth/VerifyOtpForm";

describe("LAKZO Customer Auth UI", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders LoginForm with password visibility toggle, remember me, links, and demo validation", async () => {
    render(<LoginForm />);

    expect(
      screen.getByRole("heading", { name: "Welcome Back" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "LAKZO Home" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Forgot password?" })
    ).toHaveAttribute("href", "/forgot-password");
    expect(
      screen.getByRole("link", { name: "Create an Account" })
    ).toHaveAttribute("href", "/register");

    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show Password" }));
    expect(passwordInput).toHaveAttribute("type", "text");

    fireEvent.change(screen.getByLabelText("Email or Mobile Number"), {
      target: { value: "invalid" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    expect(
      screen.getByText(
        "Enter a valid email address or 10-digit Indian mobile number."
      )
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email or Mobile Number"), {
      target: { value: "ananya@lakzo.in" },
    });
    fireEvent.change(passwordInput, { target: { value: "Lakzo1234" } });
    fireEvent.click(screen.getByLabelText("Remember me"));
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(
      screen.getByRole("button", { name: "Validating..." })
    ).toBeDisabled();

    await act(async () => {
      vi.advanceTimersByTime(350);
    });

    expect(
      screen.getByText(/backend authentication is not connected yet/i)
    ).toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it("validates RegisterForm fields including email, Indian mobile, password match, and terms", async () => {
    render(<RegisterForm />);

    expect(
      screen.getByRole("heading", { name: "Create Your LAKZO Account" })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Ananya Sharma" },
    });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "bad-email" },
    });
    fireEvent.change(screen.getByLabelText("Indian Mobile Number"), {
      target: { value: "1234567890" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "Lakzo2026" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "Mismatch1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(
      screen.getByText("Please enter a valid email address.")
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Enter a valid 10-digit Indian mobile number starting with 6–9."
      )
    ).toBeInTheDocument();
    expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();
    expect(
      screen.getByText("You must accept the Terms & Conditions to continue.")
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "ananya@lakzo.in" },
    });
    fireEvent.change(screen.getByLabelText("Indian Mobile Number"), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "Lakzo2026" },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await act(async () => {
      vi.advanceTimersByTime(350);
    });

    expect(
      screen.getByText(/backend registration API is not connected yet/i)
    ).toBeInTheDocument();
  });

  it("renders ForgotPasswordForm with validation, demo notice, and back to login link", async () => {
    render(<ForgotPasswordForm />);

    expect(
      screen.getByRole("heading", { name: "Forgot Password" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to Login" })
    ).toHaveAttribute("href", "/login");

    fireEvent.click(
      screen.getByRole("button", { name: "Send Verification Request" })
    );
    expect(
      screen.getByText(
        "Please enter your registered email address or mobile number."
      )
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email or Mobile Number"), {
      target: { value: "9876543210" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Send Verification Request" })
    );

    await act(async () => {
      vi.advanceTimersByTime(350);
    });

    expect(
      screen.getByText(/No real verification code or email was sent/i)
    ).toBeInTheDocument();
  });

  it("supports 6-digit OTP entry, keyboard navigation, paste, and resend UI", async () => {
    render(<VerifyOtpForm />);

    const box1 = screen.getByLabelText("OTP digit 1 of 6");
    const box2 = screen.getByLabelText("OTP digit 2 of 6");
    const box6 = screen.getByLabelText("OTP digit 6 of 6");

    fireEvent.change(box1, { target: { value: "4" } });
    expect(document.activeElement).toBe(box2);

    fireEvent.keyDown(box2, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(box1);

    fireEvent.paste(box1, {
      clipboardData: {
        getData: () => "654321",
      },
    });
    expect(box1).toHaveValue("6");
    expect(box6).toHaveValue("1");

    fireEvent.click(screen.getByRole("button", { name: "Resend Code" }));
    expect(
      screen.getByText(/No real OTP is generated or transmitted/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Verify Code" }));
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    expect(
      screen.getByText(/Demo OTP format validated \(6 digits\)/i)
    ).toBeInTheDocument();
  });

  it("validates ResetPasswordForm new password, confirmation, and toggle", async () => {
    render(<ResetPasswordForm />);

    expect(
      screen.getByRole("heading", { name: "Reset Password" })
    ).toBeInTheDocument();

    const newPwd = screen.getByLabelText("New Password");
    const confirmPwd = screen.getByLabelText("Confirm Password");

    fireEvent.click(screen.getByRole("button", { name: "Show New Password" }));
    expect(newPwd).toHaveAttribute("type", "text");

    fireEvent.change(newPwd, { target: { value: "Lakzo1234" } });
    fireEvent.change(confirmPwd, { target: { value: "Different1" } });
    fireEvent.click(
      screen.getByRole("button", { name: "Save New Password" })
    );
    expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();

    fireEvent.change(confirmPwd, { target: { value: "Lakzo1234" } });
    fireEvent.click(
      screen.getByRole("button", { name: "Save New Password" })
    );

    await act(async () => {
      vi.advanceTimersByTime(350);
    });

    expect(
      screen.getByText(/requires backend API integration/i)
    ).toBeInTheDocument();
  });
});
