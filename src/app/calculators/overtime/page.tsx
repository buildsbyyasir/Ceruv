import type { Metadata } from "next";
import OvertimeCalculator from "./OvertimeCalculator";

export const metadata: Metadata = {
  title: "Overtime Calculator — Time and a Half, Double Time & Tax (2026)",
  description:
    "Calculate overtime pay at 1.5× or double time, and see the 2025–2028 qualified-overtime deduction (claimed at filing, not in withholding) for FLSA nonexempt employees.",
};

export default function Page() {
  return <OvertimeCalculator />;
}
