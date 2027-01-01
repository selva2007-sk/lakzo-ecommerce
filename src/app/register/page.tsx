import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account — LAKZO",
  description: "Create your LAKZO customer account.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
