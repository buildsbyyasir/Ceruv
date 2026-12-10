import type { Metadata } from "next";
import TennesseePaycheckCalculator from "./TennesseePaycheckCalculator";

export const metadata: Metadata = {
  title: "Tennessee Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Tennessee take-home pay for 2026. Tennessee has no state income tax on wages — see federal tax, Social Security, Medicare and net pay per paycheck. Free, no sign-up.",
};

export default function Page() {
  return <TennesseePaycheckCalculator />;
}
