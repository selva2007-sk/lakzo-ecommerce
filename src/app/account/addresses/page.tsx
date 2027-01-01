import type { Metadata } from "next";
import { AddressManagementView } from "@/components/account/AddressManagementView";

export const metadata: Metadata = {
  title: "Saved Addresses — LAKZO",
  description: "Manage your LAKZO delivery addresses across India.",
};

export default function AccountAddressesPage() {
  return <AddressManagementView />;
}
