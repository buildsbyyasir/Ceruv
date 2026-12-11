import type { Metadata } from "next";
import BrazilTakeHomePayCalculator from "./BrazilTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Brazil Take-Home Pay Calculator — Salário Líquido, INSS & IRRF 2026",
  description:
    "Calculate your estimated Brazilian take-home pay (salário líquido) for 2026: INSS, IRRF, FGTS, 13th salary and overtime — line by line, with official sources.",
  alternates: { canonical: "https://ceruv.com/calculators/brazil-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Brazil Take-Home Pay Calculator — Salário Líquido, INSS & IRRF 2026",
      "url": "https://ceruv.com/calculators/brazil-take-home-pay",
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
          "name": "Brazil Take-Home Pay Calculator — Salário Líquido, INSS & IRRF 2026",
          "item": "https://ceruv.com/calculators/brazil-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BrazilTakeHomePayCalculator />
    </>
  );
}
