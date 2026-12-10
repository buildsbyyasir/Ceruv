import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import IndiaTakeHomePayCalculator from "./IndiaTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "India Take-Home Pay Calculator — New vs Old Regime, EPF, ESI & Professional Tax FY 2025–26",
  description:
    "Calculate your estimated Indian in-hand salary for FY 2025–26 (AY 2026–27): new regime (s.115BAC) vs old regime side by side, §87A rebate with marginal relief, surcharge with marginal relief, 4% cess, EPF 12% with the ₹25,000/month ceiling (S.O. 5109(E)) and capped/full toggle, ESI 0.75%, professional tax for five verified states and the HRA exemption (Rule 2A) — line by line, with official sources.",
  alternates: countryPageAlternates("IN"),
};

export default function Page() {
  return <IndiaTakeHomePayCalculator />;
}
