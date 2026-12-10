import type { Metadata } from "next";
import CaliforniaPaycheckCalculator from "./CaliforniaPaycheckCalculator";

export const metadata: Metadata = {
  title: "California Paycheck Calculator 2026 — Take-Home Pay After Tax | Ceruv",
  description:
    "Calculate your California take-home pay for 2026. See federal tax, California tax, FICA and CA SDI on every paycheck — free, no sign-up.",
};

export default function Page() {
  return <CaliforniaPaycheckCalculator />;
}
