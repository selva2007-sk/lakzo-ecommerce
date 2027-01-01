import type { Metadata } from "next";
import { VerifyOtpForm } from "@/components/auth/VerifyOtpForm";

export const metadata: Metadata = {
  title: "OTP Verification — LAKZO",
  description: "Verify your 6-digit code for LAKZO account access.",
};

export default function VerifyOtpPage() {
  return <VerifyOtpForm />;
}
