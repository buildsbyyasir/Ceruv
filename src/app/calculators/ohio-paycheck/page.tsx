import type { Metadata } from "next";
import OhioPaycheckCalculator from "./OhioPaycheckCalculator";

export const metadata: Metadata = {
  title: "Ohio Paycheck Calculator — Take-Home Pay (2026)",
  description:
    "Estimate your Ohio take-home pay after federal, Ohio and FICA taxes. Free 2026 paycheck calculator for salary and hourly pay, with overtime and local tax.",
  alternates: { canonical: "https://ceruv.com/calculators/ohio-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Ohio Paycheck Calculator — Take-Home Pay (2026)",
      "url": "https://ceruv.com/calculators/ohio-paycheck",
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
          "name": "Ohio Paycheck Calculator — Take-Home Pay (2026)",
          "item": "https://ceruv.com/calculators/ohio-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <OhioPaycheckCalculator />
    </>
  );
}
