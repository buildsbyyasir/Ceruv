import type { Metadata } from "next";
import OhioPaycheckCalculator from "./OhioPaycheckCalculator";

export const metadata: Metadata = {
  title: "Ohio Paycheck Calculator — Take-Home Pay (2026)",
  description:
    "Estimate your Ohio take-home pay after federal, Ohio and FICA taxes. Free 2026 paycheck calculator for salary and hourly pay, with overtime and local tax.",
};

export default function Page() {
  return <OhioPaycheckCalculator />;
}
