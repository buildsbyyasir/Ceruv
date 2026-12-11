import type { Metadata } from "next";
import CompareCalculator from "./CompareCalculator";

export const metadata: Metadata = {
  title: "Compare Job Offers & Salaries",
  description:
    "Compare two job offers side-by-side for 2026: net take-home pay, federal and state taxes, bonuses, 401(k) contributions and employer matches — computed live by the verified Ceruv engines.",
  alternates: { canonical: "https://ceruv.com/calculators/compare" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Compare Job Offers & Salaries",
      "url": "https://ceruv.com/calculators/compare",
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
          "name": "Compare Job Offers & Salaries",
          "item": "https://ceruv.com/calculators/compare"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CompareCalculator />
    </>
  );
}
