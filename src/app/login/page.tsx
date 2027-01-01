import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login — LAKZO",
  description: "Sign in to your LAKZO fashion and beauty account.",
};

export default function LoginPage() {
  return <LoginForm />;
}
