import type { Metadata } from "next";
import MarylandPaycheckCalculator from "./MarylandPaycheckCalculator";

export const metadata: Metadata = {
  title: "Maryland Paycheck Calculator — Take-Home Pay (2026) | Ceruv",
  description:
    "Estimate your Maryland take-home pay in seconds. Enter your salary or hourly pay, pick your county, and see federal, state & local tax on each paycheque.",
};

export default function Page() {
  return <MarylandPaycheckCalculator />;
}
