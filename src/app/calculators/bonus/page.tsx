import type { Metadata } from "next";
import BonusCalculator from "./BonusCalculator";

export const metadata: Metadata = {
  title: "Bonus Calculator — Bonus Tax Withholding: 22% Flat vs Aggregate (2026)",
  description:
    "Calculate how much of your bonus you keep: 22% flat-rate withholding vs the aggregate method (IRS Pub. 15 §7), plus Social Security and Medicare — and what you actually owe.",
  alternates: { canonical: "https://ceruv.com/calculators/bonus" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Bonus Calculator — Bonus Tax Withholding: 22% Flat vs Aggregate (2026)",
      "url": "https://ceruv.com/calculators/bonus",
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
          "name": "Bonus Calculator — Bonus Tax Withholding: 22% Flat vs Aggregate (2026)",
          "item": "https://ceruv.com/calculators/bonus"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BonusCalculator />
    </>
  );
}
