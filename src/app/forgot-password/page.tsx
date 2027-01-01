import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password — LAKZO",
  description: "Request password recovery verification for your LAKZO account.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
