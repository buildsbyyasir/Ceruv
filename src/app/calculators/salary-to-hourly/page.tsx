import type { Metadata } from "next";
import SalaryHourlyCalculator from "./SalaryHourlyCalculator";

export const metadata: Metadata = {
  title: "Salary to Hourly Calculator — and Hourly to Salary",
  description:
    "Convert an annual salary to an equivalent hourly rate, or an hourly rate to an annual salary, on your actual work schedule. Free, no sign-up.",
};

export default function Page() {
  return <SalaryHourlyCalculator />;
}
