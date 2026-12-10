import type { Metadata } from "next";
import AustraliaTakeHomePayCalculator from "./AustraliaTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Australia Take-Home Pay Calculator — 2025–26 (ATO Rates, Medicare, HELP)",
  description:
    "Calculate your estimated Australian take-home pay for financial year 2025–26: ATO income tax, Low Income Tax Offset, Medicare levy with shade-in, marginal HELP/HECS repayment and the 12% Super Guarantee (display only) — line by line, fortnightly by default.",
};

export default function Page() {
  return <AustraliaTakeHomePayCalculator />;
}
