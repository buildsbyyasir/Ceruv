import type { Metadata } from "next";
import OregonPaycheckCalculator from "./OregonPaycheckCalculator";

export const metadata: Metadata = {
  title: "Oregon Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Oregon take-home pay for 2026. Oregon's graduated income tax (4.75% to 9.9%), the 0.1% Statewide Transit Tax and Paid Leave Oregon, plus federal tax, Social Security and Medicare — per paycheck and per year. Free, no sign-up.",
};

export default function Page() {
  return <OregonPaycheckCalculator />;
}
