import type { ReactNode } from "react";
import { SellerShell } from "@/components/seller/SellerShell";
import { SellerProvider } from "@/context/SellerContext";

export default function SellerRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <SellerProvider>
      <SellerShell>{children}</SellerShell>
    </SellerProvider>
  );
}
