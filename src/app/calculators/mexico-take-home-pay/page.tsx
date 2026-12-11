import type { Metadata } from "next";
import MexicoTakeHomePayCalculator from "./MexicoTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Mexico Take-Home Pay Calculator — Sueldo Neto, ISR & IMSS 2026",
  description:
    "Calculate your Mexican take-home pay (sueldo neto) for 2026: ISR withholding, subsidio para el empleo, IMSS and aguinaldo — with official sources.",
  alternates: { canonical: "https://ceruv.com/calculators/mexico-take-home-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Mexico Take-Home Pay Calculator — Sueldo Neto, ISR & IMSS 2026",
      "url": "https://ceruv.com/calculators/mexico-take-home-pay",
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
          "name": "Mexico Take-Home Pay Calculator — Sueldo Neto, ISR & IMSS 2026",
          "item": "https://ceruv.com/calculators/mexico-take-home-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MexicoTakeHomePayCalculator />
    </>
  );
}
