import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import SingaporeTakeHomePayCalculator from "./SingaporeTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Singapore Take-Home Pay Calculator — YA2026 (IRAS Rates, CPF)",
  description:
    "Calculate your estimated Singapore take-home pay for Year of Assessment 2026: IRAS income tax on chargeable income, the $80,000 relief cap, and CPF 2026 rates. Tax is NOT withheld monthly in Singapore — see 'in bank each month' and 'set aside for tax' separately.",
  alternates: countryPageAlternates("SG"),
};

export default function Page() {
  return <SingaporeTakeHomePayCalculator />;
}
