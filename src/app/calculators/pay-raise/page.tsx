import type { Metadata } from "next";
import PayRaiseCalculator from "./PayRaiseCalculator";

export const metadata: Metadata = {
  title: "Pay Raise Calculator — What a Raise Is Worth After Taxes (2026)",
  description:
    "See what a pay raise is worth in gross and estimated take-home pay per paycheck, using 2026 federal withholding, Social Security and Medicare.",
};

export default function Page() {
  return <PayRaiseCalculator />;
}
