import type { Metadata } from "next";
import MissouriPaycheckCalculator from "./MissouriPaycheckCalculator";

export const metadata: Metadata = {
  title: "Missouri Paycheck Calculator — Take-Home Pay | Ceruv",
  description:
    "Calculate your Missouri take-home pay in seconds. Enter your pay, hours and filing status — see federal, FICA and Missouri tax on every paycheck.",
};

export default function Page() {
  return <MissouriPaycheckCalculator />;
}
