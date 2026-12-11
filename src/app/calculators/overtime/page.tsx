import type { Metadata } from "next";
import OvertimeCalculator from "./OvertimeCalculator";

export const metadata: Metadata = {
  title: "Overtime Calculator — Time and a Half, Double Time & Tax (2026)",
  description:
    "Calculate overtime pay at 1.5× or double time, and see the 2025–2028 qualified-overtime deduction (claimed at filing, not in withholding) for FLSA nonexempt employees.",
  alternates: { canonical: "https://ceruv.com/calculators/overtime" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Overtime Calculator — Time and a Half, Double Time & Tax (2026)",
      "url": "https://ceruv.com/calculators/overtime",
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
          "name": "Overtime Calculator — Time and a Half, Double Time & Tax (2026)",
          "item": "https://ceruv.com/calculators/overtime"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <OvertimeCalculator />
    </>
  );
}
