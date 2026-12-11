import type { Metadata } from "next";
import NorthCarolinaPaycheckCalculator from "./NorthCarolinaPaycheckCalculator";

export const metadata: Metadata = {
  title: "North Carolina Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your North Carolina take-home pay for 2026. Federal withholding, FICA and NC's flat 3.99% tax, line by line. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/north-carolina-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "North Carolina Paycheck Calculator — Take-Home Pay 2026",
      "url": "https://ceruv.com/calculators/north-carolina-paycheck",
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
          "name": "North Carolina Paycheck Calculator — Take-Home Pay 2026",
          "item": "https://ceruv.com/calculators/north-carolina-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <NorthCarolinaPaycheckCalculator />
    </>
  );
}
