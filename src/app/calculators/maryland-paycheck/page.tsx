import type { Metadata } from "next";
import MarylandPaycheckCalculator from "./MarylandPaycheckCalculator";

export const metadata: Metadata = {
  title: "Maryland Paycheck Calculator — Take-Home Pay (2026)",
  description:
    "Estimate your Maryland take-home pay in seconds. Enter your salary or hourly pay, pick your county, and see federal, state & local tax on each paycheque.",
  alternates: { canonical: "https://ceruv.com/calculators/maryland-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Maryland Paycheck Calculator — Take-Home Pay (2026)",
      "url": "https://ceruv.com/calculators/maryland-paycheck",
      "applicationCategory": "FinanceApplication",
      "operatingSystem": "Web browser",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "inLanguage": "en-US"
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://ceruv.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Calculators",
          "item": "https://ceruv.com/calculators"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Maryland Paycheck Calculator — Take-Home Pay (2026)",
          "item": "https://ceruv.com/calculators/maryland-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MarylandPaycheckCalculator />
    </>
  );
}
