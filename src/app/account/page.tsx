import type { Metadata } from "next";
import { AccountDashboardView } from "@/components/account/AccountDashboardView";

export const metadata: Metadata = {
  title: "Account Dashboard — LAKZO",
  description: "Overview of your LAKZO customer profile, addresses, and orders.",
};

export default function AccountPage() {
  return <AccountDashboardView />;
}
