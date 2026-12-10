import type { Metadata } from "next";
import HourlyPayCalculator from "./HourlyPayCalculator";

export const metadata: Metadata = {
  title: "Hourly Pay Calculator — Weekly & Annual Pay With Overtime",
  description:
    "Calculate weekly and annual gross pay from your hourly rate, with automatic overtime over 40 hours a week, a second rate, and tips. Free, no sign-up.",
};

export default function Page() {
  return <HourlyPayCalculator />;
}
