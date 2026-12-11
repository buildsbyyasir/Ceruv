import type { Metadata } from "next";
import SpainTakeHomePayCalculator from "./SpainTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Spain Take-Home Pay Calculator — IRPF, Social Security & Retención 2026",
  description:
    "Calculate your Spanish take-home pay (salario neto) for 2026: IRPF, autonomous scales, Social Security and retención — line by line, with official sources.",
  alternates: { canonical: "https://ceruv.com/calculators/spain-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Spain Take-Home Pay Calculator — IRPF, Social Security & Retención 2026",
      "url": "https://ceruv.com/calculators/spain-take-home-pay",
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
          "name": "Spain Take-Home Pay Calculator — IRPF, Social Security & Retención 2026",
          "item": "https://ceruv.com/calculators/spain-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SpainTakeHomePayCalculator />
    </>
  );
}
