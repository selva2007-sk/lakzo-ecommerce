import type { Metadata, Viewport } from "next";
import { LakzoAppGate } from "@/components/LakzoAppGate";
import { LakzoShell } from "@/components/layout/LakzoShell";
import { AccountProvider } from "@/context/AccountContext";
import { StorefrontProvider } from "@/context/StorefrontContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "LAKZO — Style Your World",
  description:
    "LAKZO is an Indian multi-vendor fashion and beauty marketplace.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-white text-black antialiased">
      <body className="min-h-dvh w-full overflow-x-hidden bg-white font-sans text-black selection:bg-black selection:text-white">
        <LakzoAppGate>
          <AccountProvider>
            <StorefrontProvider>
              <LakzoShell>{children}</LakzoShell>
            </StorefrontProvider>
          </AccountProvider>
        </LakzoAppGate>
      </body>
    </html>
  );
}
