import type { Metadata } from "next";
import OklahomaPaycheckCalculator from "./OklahomaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Oklahoma Paycheck Calculator — Take-Home Pay After Tax",
  description:
    "Calculate your Oklahoma take-home pay in seconds. Enter your salary or hourly wage, hours, and filing status — see federal, FICA, and Oklahoma tax withholding and what lands in your account each paycheck. Free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/calculators/oklahoma-paycheck" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "name": "Oklahoma Paycheck Calculator — Take-Home Pay After Tax",
      "url": "https://ceruv.com/calculators/oklahoma-paycheck",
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
          "name": "Oklahoma Paycheck Calculator — Take-Home Pay After Tax",
          "item": "https://ceruv.com/calculators/oklahoma-paycheck"
        }
      ]
    }
  ]
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <OklahomaPaycheckCalculator />
    </>
  );
}
