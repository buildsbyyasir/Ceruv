import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import UkTakeHomePayCalculator from "./UkTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "UK Take-Home Pay Calculator — PAYE 2026/27 (England, Scotland, Wales & NI)",
  description:
    "Calculate your estimated UK take-home pay for 2026/27: Income Tax (PAYE) for England, Wales, Northern Ireland and Scotland, Class 1 National Insurance, student loan repayment and workplace pension — line by line, with official GOV.UK sources.",
  alternates: countryPageAlternates("GB"),
};

export default function Page() {
  return <UkTakeHomePayCalculator />;
}
