import type { Metadata } from "next";
import PaycheckCalculator from "./PaycheckCalculator";

export const metadata: Metadata = {
  title: "Paycheck Calculator — Take-Home Pay After Taxes (2026)",
  description:
    "Calculate your estimated take-home paycheck for 2026: federal withholding (IRS Pub. 15-T), Social Security to the $184,500 wage base, Medicare, W-4 steps, and YTD Social Security cap — line by line.",
  alternates: { canonical: "https://ceruv.com/calculators/paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Paycheck Calculator — Take-Home Pay After Taxes (2026)",
      "url": "https://ceruv.com/calculators/paycheck",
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
          "name": "Paycheck Calculator — Take-Home Pay After Taxes (2026)",
          "item": "https://ceruv.com/calculators/paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PaycheckCalculator />
    </>
  );
}
