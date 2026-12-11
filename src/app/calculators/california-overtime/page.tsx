import type { Metadata } from "next";
import CaliforniaOvertimeCalculator from "./CaliforniaOvertimeCalculator";

export const metadata: Metadata = {
  title: "California Overtime Calculator — Daily OT & Double Time",
  description:
    "Calculate California overtime pay — 1.5× after 8 hours a day, double time after 12, and the 7th-day rule. Enter your rate and hours for instant gross pay.",
  alternates: { canonical: "https://ceruv.com/calculators/california-overtime" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "California Overtime Calculator — Daily OT & Double Time",
      "url": "https://ceruv.com/calculators/california-overtime",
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
          "name": "California Overtime Calculator — Daily OT & Double Time",
          "item": "https://ceruv.com/calculators/california-overtime"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CaliforniaOvertimeCalculator />
    </>
  );
}
