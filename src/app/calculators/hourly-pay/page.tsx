import type { Metadata } from "next";
import HourlyPayCalculator from "./HourlyPayCalculator";

export const metadata: Metadata = {
  title: "Hourly Pay Calculator — Weekly & Annual Pay With Overtime",
  description:
    "Calculate weekly and annual gross pay from your hourly rate, with automatic overtime over 40 hours a week, a second rate, and tips. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/hourly-pay" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Hourly Pay Calculator — Weekly & Annual Pay With Overtime",
      "url": "https://ceruv.com/calculators/hourly-pay",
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
          "name": "Hourly Pay Calculator — Weekly & Annual Pay With Overtime",
          "item": "https://ceruv.com/calculators/hourly-pay"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HourlyPayCalculator />
    </>
  );
}
