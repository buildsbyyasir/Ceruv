import type { Metadata } from "next";
import VirginiaPaycheckCalculator from "./VirginiaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Virginia Paycheck Calculator — Take-Home Pay After VA Tax (2026)",
  description:
    "Work out your Virginia take-home pay for 2026. Federal withholding, Social Security, Medicare and Virginia income tax (2%–5.75%), line by line. Free, no sign-up.",
};

export default function Page() {
  return <VirginiaPaycheckCalculator />;
}
