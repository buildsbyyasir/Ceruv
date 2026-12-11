import type { Metadata } from "next";
import OregonPaycheckCalculator from "./OregonPaycheckCalculator";

export const metadata: Metadata = {
  title: "Oregon Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Oregon take-home pay for 2026. Oregon's graduated income tax (4.75% to 9.9%), the 0.1% Statewide Transit Tax and Paid Leave Oregon, plus federal tax, Social Security and Medicare — per paycheck and per year. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/oregon-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Oregon Paycheck Calculator — Take-Home Pay 2026",
      "url": "https://ceruv.com/calculators/oregon-paycheck",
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
          "name": "Oregon Paycheck Calculator — Take-Home Pay 2026",
          "item": "https://ceruv.com/calculators/oregon-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <OregonPaycheckCalculator />
    </>
  );
}
