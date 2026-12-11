import type { Metadata } from "next";
import JapanTakeHomePayCalculator from "./JapanTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Japan Take-Home Pay Calculator — Income & Resident Tax 2026",
  description:
    "Calculate your Japanese take-home pay (tedori) for 2026: income tax, resident tax, social insurance and overtime — line by line, with official sources.",
  alternates: { canonical: "https://ceruv.com/calculators/japan-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Japan Take-Home Pay Calculator — Income & Resident Tax 2026",
      "url": "https://ceruv.com/calculators/japan-take-home-pay",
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
          "name": "Japan Take-Home Pay Calculator — Income & Resident Tax 2026",
          "item": "https://ceruv.com/calculators/japan-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <JapanTakeHomePayCalculator />
    </>
  );
}
