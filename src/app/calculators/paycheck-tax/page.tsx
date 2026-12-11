import type { Metadata } from "next";
import PaycheckTaxCalculator from "./PaycheckTaxCalculator";

export const metadata: Metadata = {
  title: "Paycheck Tax Calculator — Federal, Social Security & Medicare",
  description:
    "See every tax on your paycheck, line by line: federal withholding, Social Security, Medicare and state. Salary or hourly, 2026 IRS rules. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/paycheck-tax" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Paycheck Tax Calculator — Federal, Social Security & Medicare",
      "url": "https://ceruv.com/calculators/paycheck-tax",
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
          "name": "Paycheck Tax Calculator — Federal, Social Security & Medicare",
          "item": "https://ceruv.com/calculators/paycheck-tax"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PaycheckTaxCalculator />
    </>
  );
}
