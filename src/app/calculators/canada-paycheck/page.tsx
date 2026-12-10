import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import CanadaPaycheckCalculator from "./CanadaPaycheckCalculator";

export const metadata: Metadata = {
  title: "Canada Paycheck Calculator — Take-Home Pay (Ontario & Federal, 2026)",
  description:
    "Calculate your estimated Canadian take-home paycheque for 2026: federal tax (CRA T4127), Ontario tax with surtax and health premium, CPP and CPP2, EI, TD1 claim codes, and YTD CPP/EI caps — line by line.",
  alternates: countryPageAlternates("CA"),
};

export default function Page() {
  return <CanadaPaycheckCalculator />;
}
