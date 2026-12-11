import type { Metadata } from "next";
import WeightedAverageOvertimeCalculator from "./WeightedAverageOvertimeCalculator";

export const metadata: Metadata = {
  title: "Weighted Average Overtime Calculator",
  description:
    "Worked two rates in one week? Blend them into your FLSA weighted-average regular rate and see the exact overtime premium you're owed. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/weighted-average-overtime" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Weighted Average Overtime Calculator",
      "url": "https://ceruv.com/calculators/weighted-average-overtime",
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
          "name": "Weighted Average Overtime Calculator",
          "item": "https://ceruv.com/calculators/weighted-average-overtime"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <WeightedAverageOvertimeCalculator />
    </>
  );
}
