import type { Metadata } from "next";
import MichiganPaycheckCalculator from "./MichiganPaycheckCalculator";

export const metadata: Metadata = {
  title: "Michigan Paycheck Calculator — Take-Home Pay | Ceruv",
  description:
    "Calculate your Michigan take-home pay in seconds. Enter your salary or hourly pay and see federal, FICA, and Michigan tax on every paycheck. Free.",
};

export default function Page() {
  return <MichiganPaycheckCalculator />;
}
