import type { Metadata } from "next";
import BonusCalculator from "./BonusCalculator";

export const metadata: Metadata = {
  title: "Bonus Calculator — Bonus Tax Withholding: 22% Flat vs Aggregate (2026)",
  description:
    "Calculate how much of your bonus you keep: 22% flat-rate withholding vs the aggregate method (IRS Pub. 15 §7), plus Social Security and Medicare — and what you actually owe.",
};

export default function Page() {
  return <BonusCalculator />;
}
