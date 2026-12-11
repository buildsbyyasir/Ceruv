import type { Metadata } from "next";
import GeorgiaPaycheckCalculator from "./GeorgiaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Georgia Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Estimate your Georgia take-home pay for 2026. Federal tax, Georgia’s flat 4.99% state tax, Social Security and Medicare — per paycheck and per year. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/georgia-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Georgia Paycheck Calculator — Take-Home Pay 2026",
      "url": "https://ceruv.com/calculators/georgia-paycheck",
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
          "name": "Georgia Paycheck Calculator — Take-Home Pay 2026",
          "item": "https://ceruv.com/calculators/georgia-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <GeorgiaPaycheckCalculator />
    </>
  );
}
