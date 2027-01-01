import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password — LAKZO",
  description: "Set a new password for your LAKZO customer account.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
