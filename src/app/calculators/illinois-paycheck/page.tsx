import type { Metadata } from "next";
import IllinoisPaycheckCalculator from "./IllinoisPaycheckCalculator";

export const metadata: Metadata = {
  title: "Illinois Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Illinois take-home pay for 2026. Federal withholding, Social Security, Medicare and the 4.95% Illinois flat tax, line by line. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/illinois-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Illinois Paycheck Calculator — Take-Home Pay 2026",
      "url": "https://ceruv.com/calculators/illinois-paycheck",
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
          "name": "Illinois Paycheck Calculator — Take-Home Pay 2026",
          "item": "https://ceruv.com/calculators/illinois-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <IllinoisPaycheckCalculator />
    </>
  );
}
