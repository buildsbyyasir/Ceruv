import type { Metadata } from "next";
import MinnesotaPaycheckCalculator from "./MinnesotaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Minnesota Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Minnesota take-home pay for 2026. Minnesota's graduated income tax (5.35% to 9.85%) with its own standard deduction, plus federal tax, Social Security and Medicare — per paycheck and per year. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/minnesota-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Minnesota Paycheck Calculator — Take-Home Pay 2026",
      "url": "https://ceruv.com/calculators/minnesota-paycheck",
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
          "name": "Minnesota Paycheck Calculator — Take-Home Pay 2026",
          "item": "https://ceruv.com/calculators/minnesota-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MinnesotaPaycheckCalculator />
    </>
  );
}
