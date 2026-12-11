import type { Metadata } from "next";
import VirginiaPaycheckCalculator from "./VirginiaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Virginia Paycheck Calculator — Take-Home Pay After VA Tax (2026)",
  description:
    "Work out your Virginia take-home pay for 2026. Federal withholding, Social Security, Medicare and Virginia income tax (2%–5.75%), line by line. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/virginia-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Virginia Paycheck Calculator — Take-Home Pay After VA Tax (2026)",
      "url": "https://ceruv.com/calculators/virginia-paycheck",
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
          "name": "Virginia Paycheck Calculator — Take-Home Pay After VA Tax (2026)",
          "item": "https://ceruv.com/calculators/virginia-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <VirginiaPaycheckCalculator />
    </>
  );
}
