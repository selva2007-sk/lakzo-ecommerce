import type { Metadata } from "next";
import { ProfileManagementView } from "@/components/account/ProfileManagementView";

export const metadata: Metadata = {
  title: "Profile Management — LAKZO",
  description: "Manage your LAKZO customer profile information.",
};

export default function AccountProfilePage() {
  return <ProfileManagementView />;
}
