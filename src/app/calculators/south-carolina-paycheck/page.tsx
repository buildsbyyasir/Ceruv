import type { Metadata } from "next";
import SouthCarolinaPaycheckCalculator from "./SouthCarolinaPaycheckCalculator";

export const metadata: Metadata = {
  title: "South Carolina Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Calculate your South Carolina take-home pay. Enter your salary or hourly pay and see your SC paycheck after federal tax, South Carolina tax, Social Security and Medicare — per pay period.",
  alternates: { canonical: "https://ceruv.com/calculators/south-carolina-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "South Carolina Paycheck Calculator — Take-Home Pay 2026",
      "url": "https://ceruv.com/calculators/south-carolina-paycheck",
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
          "name": "South Carolina Paycheck Calculator — Take-Home Pay 2026",
          "item": "https://ceruv.com/calculators/south-carolina-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SouthCarolinaPaycheckCalculator />
    </>
  );
}
