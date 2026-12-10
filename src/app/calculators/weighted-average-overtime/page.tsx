import type { Metadata } from "next";
import WeightedAverageOvertimeCalculator from "./WeightedAverageOvertimeCalculator";

export const metadata: Metadata = {
  title: "Weighted Average Overtime Calculator | Ceruv",
  description:
    "Worked two rates in one week? Blend them into your FLSA weighted-average regular rate and see the exact overtime premium you're owed. Free, no sign-up.",
};

export default function Page() {
  return <WeightedAverageOvertimeCalculator />;
}
