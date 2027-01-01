import type { Metadata } from "next";
import { SellerOnboardingView } from "@/components/seller/SellerOnboardingView";

export const metadata: Metadata = {
  title: "Seller Onboarding & KYC — LAKZO Seller Central",
  description: "Complete 5-step seller onboarding and verification submission.",
};

export default function SellerOnboardingPage() {
  return <SellerOnboardingView />;
}
