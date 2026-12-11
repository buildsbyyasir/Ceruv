import type { Metadata } from "next";
import AustraliaTakeHomePayCalculator from "./AustraliaTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Australia Take-Home Pay Calculator — 2025–26 (ATO Rates, Medicare, HELP)",
  description:
    "Calculate your estimated Australian take-home pay for financial year 2025–26: ATO income tax, Low Income Tax Offset, Medicare levy with shade-in, marginal HELP/HECS repayment and the 12% Super Guarantee (display only) — line by line, fortnightly by default.",
  alternates: { canonical: "https://ceruv.com/calculators/australia-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Australia Take-Home Pay Calculator — 2025–26 (ATO Rates, Medicare, HELP)",
      "url": "https://ceruv.com/calculators/australia-take-home-pay",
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
          "name": "Australia Take-Home Pay Calculator — 2025–26 (ATO Rates, Medicare, HELP)",
          "item": "https://ceruv.com/calculators/australia-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <AustraliaTakeHomePayCalculator />
    </>
  );
}
