import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://ceruv.com"),
  title: { default: "Ceruv — Pay, made clearer", template: "%s | Ceruv" },
  description:
    "Straightforward paycheck and take-home pay calculators. Understand gross pay, hours, overtime and salary conversions with clear assumptions and verified 2026 tax rules.",
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
      { url: "/ceruv-logo.png", type: "image/png" },
    ],
    apple: [{ url: "/favicon.png", type: "image/png", sizes: "512x512" }],
    shortcut: ["/favicon.png"],
  },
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
