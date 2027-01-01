import type { Metadata } from "next";
import { AccountSettingsView } from "@/components/account/AccountSettingsView";

export const metadata: Metadata = {
  title: "Account Settings — LAKZO",
  description: "Manage notification preferences and account actions on LAKZO.",
};

export default function AccountSettingsPage() {
  return <AccountSettingsView />;
}
