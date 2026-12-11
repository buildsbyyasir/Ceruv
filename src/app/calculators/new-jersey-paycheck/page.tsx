import type { Metadata } from "next";
import NewJerseyPaycheckCalculator from "./NewJerseyPaycheckCalculator";

export const metadata: Metadata = {
  title: "New Jersey Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your New Jersey take-home pay for 2026. New Jersey's Tables A/B income tax (1.4% to 10.75%), unemployment, disability and family leave contributions, plus federal tax, Social Security and Medicare. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/new-jersey-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "New Jersey Paycheck Calculator — Take-Home Pay 2026",
      "url": "https://ceruv.com/calculators/new-jersey-paycheck",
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
          "name": "New Jersey Paycheck Calculator — Take-Home Pay 2026",
          "item": "https://ceruv.com/calculators/new-jersey-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <NewJerseyPaycheckCalculator />
    </>
  );
}
