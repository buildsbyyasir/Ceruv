import type { Metadata } from "next";
import MinnesotaPaycheckCalculator from "./MinnesotaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Minnesota Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your Minnesota take-home pay for 2026. Minnesota's graduated income tax (5.35% to 9.85%) with its own standard deduction, plus federal tax, Social Security and Medicare — per paycheck and per year. Free, no sign-up.",
};

export default function Page() {
  return <MinnesotaPaycheckCalculator />;
}
