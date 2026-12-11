import type { Metadata } from "next";
import SalaryHourlyCalculator from "./SalaryHourlyCalculator";

export const metadata: Metadata = {
  title: "Salary to Hourly Calculator — and Hourly to Salary",
  description:
    "Convert an annual salary to an equivalent hourly rate, or an hourly rate to an annual salary, on your actual work schedule. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/salary-to-hourly" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Salary to Hourly Calculator — and Hourly to Salary",
      "url": "https://ceruv.com/calculators/salary-to-hourly",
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
          "name": "Salary to Hourly Calculator — and Hourly to Salary",
          "item": "https://ceruv.com/calculators/salary-to-hourly"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SalaryHourlyCalculator />
    </>
  );
}
