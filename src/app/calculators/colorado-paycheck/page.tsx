import type { Metadata } from "next";
import ColoradoPaycheckCalculator from "./ColoradoPaycheckCalculator";

export const metadata: Metadata = {
  title: "Colorado Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Estimate your Colorado take-home pay for 2026. Federal, FICA, and Colorado 4.4% tax broken down per paycheck. Free, no sign-up.",
};

export default function Page() {
  return <ColoradoPaycheckCalculator />;
}
