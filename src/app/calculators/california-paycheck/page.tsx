import type { Metadata } from "next";
import CaliforniaPaycheckCalculator from "./CaliforniaPaycheckCalculator";

export const metadata: Metadata = {
  title: "California Paycheck Calculator 2026 — Take-Home Pay After Tax",
  description:
    "Calculate your California take-home pay for 2026. See federal tax, California tax, FICA and CA SDI on every paycheck — free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/california-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "California Paycheck Calculator 2026 — Take-Home Pay After Tax",
      "url": "https://ceruv.com/calculators/california-paycheck",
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
          "name": "California Paycheck Calculator 2026 — Take-Home Pay After Tax",
          "item": "https://ceruv.com/calculators/california-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CaliforniaPaycheckCalculator />
    </>
  );
}
