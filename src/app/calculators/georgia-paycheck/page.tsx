import type { Metadata } from "next";
import GeorgiaPaycheckCalculator from "./GeorgiaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Georgia Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Estimate your Georgia take-home pay for 2026. Federal tax, Georgia’s flat 4.99% state tax, Social Security and Medicare — per paycheck and per year. Free, no sign-up.",
};

export default function Page() {
  return <GeorgiaPaycheckCalculator />;
}
