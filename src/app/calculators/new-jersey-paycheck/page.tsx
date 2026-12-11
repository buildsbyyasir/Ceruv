import type { Metadata } from "next";
import NewJerseyPaycheckCalculator from "./NewJerseyPaycheckCalculator";

export const metadata: Metadata = {
  title: "New Jersey Paycheck Calculator — Take-Home Pay 2026",
  description:
    "Work out your New Jersey take-home pay for 2026. New Jersey's Tables A/B income tax (1.4% to 10.75%), unemployment, disability and family leave contributions, plus federal tax, Social Security and Medicare. Free, no sign-up.",
};

export default function Page() {
  return <NewJerseyPaycheckCalculator />;
}
