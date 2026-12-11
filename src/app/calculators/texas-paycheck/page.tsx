import type { Metadata } from "next";
import TexasPaycheckCalculator from "./TexasPaycheckCalculator";

export const metadata: Metadata = {
  title: "Texas Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Texas take-home pay for 2026. Texas has no state income tax on wages — see federal tax, Social Security, Medicare and net pay per paycheck. Free, no sign-up.",
};

export default function Page() {
  return <TexasPaycheckCalculator />;
}
