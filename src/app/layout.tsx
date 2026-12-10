import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://ceruv.com"),
  title: { default: "Ceruv — Pay, made clearer", template: "%s | Ceruv" },
  description:
    "Straightforward paycheck and take-home pay calculators for 15 countries. Understand gross pay, hours, overtime and salary conversions with clear assumptions and verified 2026 tax rules.",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
