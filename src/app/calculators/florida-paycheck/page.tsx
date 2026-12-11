import type { Metadata } from "next";
import FloridaPaycheckCalculator from "./FloridaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Florida Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Florida take-home pay for 2026. Florida has no state income tax — see federal tax, Social Security, Medicare and net pay per paycheck. Free, no sign-up.",
};

export default function Page() {
  return <FloridaPaycheckCalculator />;
}
