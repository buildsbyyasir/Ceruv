import type { Metadata } from "next";
import IrelandTakeHomePayCalculator from "./IrelandTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Ireland Take-Home Pay Calculator — PAYE, USC & PRSI 2026",
  description:
    "Calculate your estimated Irish take-home pay for 2026: Income Tax (PAYE) with SRCOP and tax credits, Universal Social Charge (USC) and PRSI Class A — line by line, with official Revenue sources.",
};

export default function Page() {
  return <IrelandTakeHomePayCalculator />;
}
