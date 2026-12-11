import type { Metadata } from "next";
import UkTakeHomePayCalculator from "./UkTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "UK Take-Home Pay Calculator — PAYE 2026/27 (England, Scotland, Wales & NI)",
  description:
    "Calculate your estimated UK take-home pay for 2026/27: Income Tax (PAYE) for England, Wales, Northern Ireland and Scotland, Class 1 National Insurance, student loan repayment and workplace pension — line by line, with official GOV.UK sources.",
  alternates: { canonical: "https://ceruv.com/calculators/uk-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "UK Take-Home Pay Calculator — PAYE 2026/27 (England, Scotland, Wales & NI)",
      "url": "https://ceruv.com/calculators/uk-take-home-pay",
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
          "name": "UK Take-Home Pay Calculator — PAYE 2026/27 (England, Scotland, Wales & NI)",
          "item": "https://ceruv.com/calculators/uk-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <UkTakeHomePayCalculator />
    </>
  );
}
