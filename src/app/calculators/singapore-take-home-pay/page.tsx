import type { Metadata } from "next";
import SingaporeTakeHomePayCalculator from "./SingaporeTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Singapore Take-Home Pay Calculator — YA2026 (IRAS Rates, CPF)",
  description:
    "Calculate your estimated Singapore take-home pay for Year of Assessment 2026: IRAS income tax on chargeable income, the $80,000 relief cap, and CPF 2026 rates. Tax is NOT withheld monthly in Singapore — see 'in bank each month' and 'set aside for tax' separately.",
  alternates: { canonical: "https://ceruv.com/calculators/singapore-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Singapore Take-Home Pay Calculator — YA2026 (IRAS Rates, CPF)",
      "url": "https://ceruv.com/calculators/singapore-take-home-pay",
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
          "name": "Singapore Take-Home Pay Calculator — YA2026 (IRAS Rates, CPF)",
          "item": "https://ceruv.com/calculators/singapore-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SingaporeTakeHomePayCalculator />
    </>
  );
}
