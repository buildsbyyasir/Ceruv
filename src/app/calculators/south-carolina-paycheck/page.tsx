import type { Metadata } from "next";
import SouthCarolinaPaycheckCalculator from "./SouthCarolinaPaycheckCalculator";

export const metadata: Metadata = {
  title: "South Carolina Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Calculate your South Carolina take-home pay. Enter your salary or hourly pay and see your SC paycheck after federal tax, South Carolina tax, Social Security and Medicare — per pay period.",
};

export default function Page() {
  return <SouthCarolinaPaycheckCalculator />;
}
