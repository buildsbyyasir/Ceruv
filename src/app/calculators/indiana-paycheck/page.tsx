import type { Metadata } from "next";
import IndianaPaycheckCalculator from "./IndianaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Indiana Paycheck Calculator — Take-Home Pay",
  description:
    "Work out your Indiana take-home pay. Enter your salary or hourly pay, pay frequency and county to see your net pay per paycheck and per year.",
  alternates: { canonical: "https://ceruv.com/calculators/indiana-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Indiana Paycheck Calculator — Take-Home Pay",
      "url": "https://ceruv.com/calculators/indiana-paycheck",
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
          "name": "Indiana Paycheck Calculator — Take-Home Pay",
          "item": "https://ceruv.com/calculators/indiana-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <IndianaPaycheckCalculator />
    </>
  );
}
