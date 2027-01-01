import type { Metadata } from "next";
import { AccountSecurityView } from "@/components/account/AccountSecurityView";

export const metadata: Metadata = {
  title: "Account Security — LAKZO",
  description: "Manage password and security preferences on LAKZO.",
};

export default function AccountSecurityPage() {
  return <AccountSecurityView />;
}
