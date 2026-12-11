import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

// GA4 Google tag. Loaded only when a real Measurement ID is configured
// (NEXT_PUBLIC_GA4_MEASUREMENT_ID in the Vercel project env). Without it
// the site ships no analytics script at all. The tag itself sends only
// the default page_view; calculator events go through src/lib/analytics.ts
// and never include user-entered values or PII.
const GA4_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID;

const SITE_DESCRIPTION =
  "Straightforward paycheck and take-home pay calculators. Understand gross pay, hours, overtime and salary conversions with clear assumptions and verified 2026 tax rules.";

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://ceruv.com/#organization",
  name: "Ceruv",
  url: "https://ceruv.com/",
  logo: "https://ceruv.com/ceruv-logo.png",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ceruv.com"),
  title: { default: "Ceruv — Pay, made clearer", template: "%s | Ceruv" },
  description: SITE_DESCRIPTION,
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://ceruv.com",
    siteName: "Ceruv",
    title: { default: "Ceruv — Pay, made clearer", template: "%s | Ceruv" },
    description: SITE_DESCRIPTION,
    images: [{ url: "/ceruv-logo.png", alt: "Ceruv logo" }],
  },
  twitter: {
    card: "summary",
    title: "Ceruv — Pay, made clearer",
    description: SITE_DESCRIPTION,
  },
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
        {GA4_MEASUREMENT_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${GA4_MEASUREMENT_ID}');`}
            </Script>
          </>
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
      </body>
    </html>
  );
}
