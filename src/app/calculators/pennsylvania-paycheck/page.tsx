import type { Metadata } from "next";
import PennsylvaniaPaycheckCalculator from "./PennsylvaniaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Pennsylvania Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Pennsylvania take-home pay for 2026. Pennsylvania's flat 3.07% state tax with no deduction, Philadelphia Wage Tax and local earned income tax, plus federal tax, Social Security and Medicare. Free, no sign-up.",
};

export default function Page() {
  return <PennsylvaniaPaycheckCalculator />;
}
