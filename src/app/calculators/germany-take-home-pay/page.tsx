import type { Metadata } from "next";
import GermanyTakeHomePayCalculator from "./GermanyTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Germany Take-Home Pay Calculator — Lohnsteuer & Social Insurance 2026",
  description:
    "Calculate your estimated German take-home pay for 2026: Lohnsteuer by Steuerklasse (machine PAP), Solidaritätszuschlag, church tax and employee social insurance (RV, AV, KV, PV) — line by line, with official BMF sources.",
  alternates: { canonical: "https://ceruv.com/calculators/germany-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Germany Take-Home Pay Calculator — Lohnsteuer & Social Insurance 2026",
      "url": "https://ceruv.com/calculators/germany-take-home-pay",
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
          "name": "Germany Take-Home Pay Calculator — Lohnsteuer & Social Insurance 2026",
          "item": "https://ceruv.com/calculators/germany-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <GermanyTakeHomePayCalculator />
    </>
  );
}
