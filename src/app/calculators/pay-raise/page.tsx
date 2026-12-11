import type { Metadata } from "next";
import PayRaiseCalculator from "./PayRaiseCalculator";

export const metadata: Metadata = {
  title: "Pay Raise Calculator — What a Raise Is Worth After Taxes (2026)",
  description:
    "See what a pay raise is worth in gross and estimated take-home pay per paycheck, using 2026 federal withholding, Social Security and Medicare.",
  alternates: { canonical: "https://ceruv.com/calculators/pay-raise" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Pay Raise Calculator — What a Raise Is Worth After Taxes (2026)",
      "url": "https://ceruv.com/calculators/pay-raise",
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
          "name": "Pay Raise Calculator — What a Raise Is Worth After Taxes (2026)",
          "item": "https://ceruv.com/calculators/pay-raise"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PayRaiseCalculator />
    </>
  );
}
