import type { Metadata } from "next";
import CanadaPaycheckCalculator from "./CanadaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Canada Paycheck Calculator — Take-Home Pay (Ontario & Federal, 2026)",
  description:
    "Calculate your estimated Canadian take-home paycheque for 2026: federal tax (CRA T4127), Ontario tax with surtax and health premium, CPP and CPP2, EI, TD1 claim codes, and YTD CPP/EI caps — line by line.",
  alternates: { canonical: "https://ceruv.com/calculators/canada-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Canada Paycheck Calculator — Take-Home Pay (Ontario & Federal, 2026)",
      "url": "https://ceruv.com/calculators/canada-paycheck",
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
          "name": "Canada Paycheck Calculator — Take-Home Pay (Ontario & Federal, 2026)",
          "item": "https://ceruv.com/calculators/canada-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CanadaPaycheckCalculator />
    </>
  );
}
