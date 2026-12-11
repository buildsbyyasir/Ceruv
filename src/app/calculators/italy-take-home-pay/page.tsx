import type { Metadata } from "next";
import ItalyTakeHomePayCalculator from "./ItalyTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Italy Take-Home Pay Calculator — IRPEF, INPS & Surcharges 2026",
  description:
    "Calculate your estimated Italian take-home pay (stipendio netto) for 2026: IRPEF, INPS, cuneo fiscale and surcharges — line by line, with official sources.",
  alternates: { canonical: "https://ceruv.com/calculators/italy-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Italy Take-Home Pay Calculator — IRPEF, INPS & Surcharges 2026",
      "url": "https://ceruv.com/calculators/italy-take-home-pay",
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
          "name": "Italy Take-Home Pay Calculator — IRPEF, INPS & Surcharges 2026",
          "item": "https://ceruv.com/calculators/italy-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ItalyTakeHomePayCalculator />
    </>
  );
}
