import type { Metadata } from "next";
import CaliforniaOvertimeCalculator from "./CaliforniaOvertimeCalculator";

export const metadata: Metadata = {
  title: "California Overtime Calculator — Daily OT & Double Time",
  description:
    "Calculate California overtime pay — 1.5× after 8 hours a day, double time after 12, and the 7th-day rule. Enter your rate and hours for instant gross pay.",
};

export default function Page() {
  return <CaliforniaOvertimeCalculator />;
}
