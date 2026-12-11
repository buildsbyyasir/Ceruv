import type { Metadata } from "next";
import NetherlandsTakeHomePayCalculator from "./NetherlandsTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Netherlands Take-Home Pay Calculator — Box 1, Vakantiegeld & 30% Ruling 2026",
  description:
    "Calculate your estimated Dutch take-home pay (netto salaris) for 2026: Box 1 tax, vakantiegeld, 30% ruling and pension — line by line, with official sources.",
  alternates: { canonical: "https://ceruv.com/calculators/netherlands-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Netherlands Take-Home Pay Calculator — Box 1, Vakantiegeld & 30% Ruling 2026",
      "url": "https://ceruv.com/calculators/netherlands-take-home-pay",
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
          "name": "Netherlands Take-Home Pay Calculator — Box 1, Vakantiegeld & 30% Ruling 2026",
          "item": "https://ceruv.com/calculators/netherlands-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <NetherlandsTakeHomePayCalculator />
    </>
  );
}
