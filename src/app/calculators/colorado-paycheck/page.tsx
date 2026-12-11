import type { Metadata } from "next";
import ColoradoPaycheckCalculator from "./ColoradoPaycheckCalculator";

export const metadata: Metadata = {
  title: "Colorado Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Estimate your Colorado take-home pay for 2026. Federal, FICA, and Colorado 4.4% tax broken down per paycheck. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/colorado-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Colorado Paycheck Calculator — Take-Home Pay 2026",
      "url": "https://ceruv.com/calculators/colorado-paycheck",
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
          "name": "Colorado Paycheck Calculator — Take-Home Pay 2026",
          "item": "https://ceruv.com/calculators/colorado-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ColoradoPaycheckCalculator />
    </>
  );
}
