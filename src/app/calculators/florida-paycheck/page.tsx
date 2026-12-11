import type { Metadata } from "next";
import FloridaPaycheckCalculator from "./FloridaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Florida Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Florida take-home pay for 2026. Florida has no state income tax — see federal tax, Social Security, Medicare and net pay per paycheck. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/florida-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Florida Paycheck Calculator — Take-Home Pay 2026",
      "url": "https://ceruv.com/calculators/florida-paycheck",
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
          "name": "Florida Paycheck Calculator — Take-Home Pay 2026",
          "item": "https://ceruv.com/calculators/florida-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <FloridaPaycheckCalculator />
    </>
  );
}
