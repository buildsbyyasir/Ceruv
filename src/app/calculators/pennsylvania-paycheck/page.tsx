import type { Metadata } from "next";
import PennsylvaniaPaycheckCalculator from "./PennsylvaniaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Pennsylvania Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Pennsylvania take-home pay for 2026. Pennsylvania's flat 3.07% state tax with no deduction, Philadelphia Wage Tax and local earned income tax, plus federal tax, Social Security and Medicare. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/pennsylvania-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Pennsylvania Paycheck Calculator — Take-Home Pay 2026",
      "url": "https://ceruv.com/calculators/pennsylvania-paycheck",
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
          "name": "Pennsylvania Paycheck Calculator — Take-Home Pay 2026",
          "item": "https://ceruv.com/calculators/pennsylvania-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PennsylvaniaPaycheckCalculator />
    </>
  );
}
