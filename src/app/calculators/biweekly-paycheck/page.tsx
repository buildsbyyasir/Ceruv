import type { Metadata } from "next";
import BiweeklyPaycheckCalculator from "./BiweeklyPaycheckCalculator";

export const metadata: Metadata = {
  title: "Biweekly Paycheck Calculator 2026 — Take-Home Pay | Ceruv",
  description:
    "Calculate your biweekly take-home pay for 2026. Free biweekly paycheck calculator — federal withholding, Social Security and Medicare, per check and per year.",
};

export default function Page() {
  return <BiweeklyPaycheckCalculator />;
}
