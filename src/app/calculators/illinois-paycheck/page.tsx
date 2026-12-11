import type { Metadata } from "next";
import IllinoisPaycheckCalculator from "./IllinoisPaycheckCalculator";

export const metadata: Metadata = {
  title: "Illinois Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Illinois take-home pay for 2026. Federal withholding, Social Security, Medicare and the 4.95% Illinois flat tax, line by line. Free, no sign-up.",
};

export default function Page() {
  return <IllinoisPaycheckCalculator />;
}
