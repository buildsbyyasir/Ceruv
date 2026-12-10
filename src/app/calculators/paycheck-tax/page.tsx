import type { Metadata } from "next";
import PaycheckTaxCalculator from "./PaycheckTaxCalculator";

export const metadata: Metadata = {
  title: "Paycheck Tax Calculator — Federal, Social Security & Medicare",
  description:
    "See every tax on your paycheck, line by line: federal withholding, Social Security, Medicare and state. Salary or hourly, 2026 IRS rules. Free, no sign-up.",
};

export default function Page() {
  return <PaycheckTaxCalculator />;
}
