import type { Metadata } from "next";
import OklahomaPaycheckCalculator from "./OklahomaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Oklahoma Paycheck Calculator — Take-Home Pay After Tax | Ceruv",
  description:
    "Calculate your Oklahoma take-home pay in seconds. Enter your salary or hourly wage, hours, and filing status — see federal, FICA, and Oklahoma tax withholding and what lands in your account each paycheck. Free, no sign-up.",
};

export default function Page() {
  return <OklahomaPaycheckCalculator />;
}
