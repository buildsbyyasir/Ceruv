import type { Metadata } from "next";
import TaxRatesClient from "./TaxRatesClient";

export const metadata: Metadata = {
  title: "2026 Income Tax Rates & Brackets",
  description:
    "Explore up-to-date federal marginal tax brackets, standard deductions, FICA rates, and state income tax summaries used in our calculators. Verified 2026 figures from IRS Rev. Proc. 2025-32 — free, no sign-up.",
  alternates: { canonical: "https://ceruv.com/tax-rates" },
};

export default function Page() {
  return <TaxRatesClient />;
}
