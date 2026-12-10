import type { Metadata } from "next";
import PaycheckCalculator from "./PaycheckCalculator";

export const metadata: Metadata = {
  title: "Paycheck Calculator — Take-Home Pay After Taxes (2026)",
  description:
    "Calculate your estimated take-home paycheck for 2026: federal withholding (IRS Pub. 15-T), Social Security to the $184,500 wage base, Medicare, W-4 steps, and YTD Social Security cap — line by line.",
};

export default function Page() {
  return <PaycheckCalculator />;
}
