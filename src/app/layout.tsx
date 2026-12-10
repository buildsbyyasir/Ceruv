import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getCountry } from "@/lib/geo-server";

export const metadata: Metadata = {
  metadataBase: new URL("https://ceruv.com"),
  title: { default: "Ceruv — Pay, made clearer", template: "%s | Ceruv" },
  description:
    "Straightforward paycheck and take-home pay calculators with clear assumptions and verified 2026 tax rules.",
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { info: country, isFallback } = await getCountry();
  return (
    <html lang="en-US">
      <body>
        <SiteHeader countryCode={country.code} ctaHref={country.href} isFallback={isFallback} />
        {children}
        <SiteFooter country={country} isFallback={isFallback} />
      </body>
    </html>
  );
}
