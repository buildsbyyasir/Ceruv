import type { Metadata } from "next";
import IndiaTakeHomePayCalculator from "./IndiaTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "India Take-Home Pay Calculator — New vs Old Regime, EPF & ESI 2025–26",
  description:
    "Calculate your estimated Indian in-hand salary for FY 2025–26: new vs old regime, §87A rebate, EPF, ESI and HRA — line by line, with official sources.",
  alternates: { canonical: "https://ceruv.com/calculators/india-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "India Take-Home Pay Calculator — New vs Old Regime, EPF & ESI 2025–26",
      "url": "https://ceruv.com/calculators/india-take-home-pay",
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
          "name": "India Take-Home Pay Calculator — New vs Old Regime, EPF & ESI 2025–26",
          "item": "https://ceruv.com/calculators/india-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <IndiaTakeHomePayCalculator />
    </>
  );
}
