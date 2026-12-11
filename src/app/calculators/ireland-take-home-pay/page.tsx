import type { Metadata } from "next";
import IrelandTakeHomePayCalculator from "./IrelandTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Ireland Take-Home Pay Calculator — PAYE, USC & PRSI 2026",
  description:
    "Calculate your estimated Irish take-home pay for 2026: Income Tax (PAYE) with SRCOP and tax credits, Universal Social Charge (USC) and PRSI Class A — line by line, with official Revenue sources.",
  alternates: { canonical: "https://ceruv.com/calculators/ireland-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Ireland Take-Home Pay Calculator — PAYE, USC & PRSI 2026",
      "url": "https://ceruv.com/calculators/ireland-take-home-pay",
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
          "name": "Ireland Take-Home Pay Calculator — PAYE, USC & PRSI 2026",
          "item": "https://ceruv.com/calculators/ireland-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <IrelandTakeHomePayCalculator />
    </>
  );
}
