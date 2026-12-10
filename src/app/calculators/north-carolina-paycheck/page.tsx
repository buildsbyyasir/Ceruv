import type { Metadata } from "next";
import NorthCarolinaPaycheckCalculator from "./NorthCarolinaPaycheckCalculator";

export const metadata: Metadata = {
  title: "North Carolina Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your North Carolina take-home pay for 2026. Federal withholding, FICA and NC's flat 3.99% tax, line by line. Free, no sign-up.",
};

export default function Page() {
  return <NorthCarolinaPaycheckCalculator />;
}
