import type { Metadata } from "next";
import MissouriPaycheckCalculator from "./MissouriPaycheckCalculator";

export const metadata: Metadata = {
  title: "Missouri Paycheck Calculator — Take-Home Pay",
  description:
    "Calculate your Missouri take-home pay in seconds. Enter your pay, hours and filing status — see federal, FICA and Missouri tax on every paycheck.",
  alternates: { canonical: "https://ceruv.com/calculators/missouri-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Missouri Paycheck Calculator — Take-Home Pay",
      "url": "https://ceruv.com/calculators/missouri-paycheck",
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
          "name": "Missouri Paycheck Calculator — Take-Home Pay",
          "item": "https://ceruv.com/calculators/missouri-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MissouriPaycheckCalculator />
    </>
  );
}
