import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import JapanTakeHomePayCalculator from "./JapanTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Japan Take-Home Pay Calculator — Income Tax, Resident Tax (Jūminzei) & Social Insurance 2026",
  description:
    "Calculate your estimated Japanese take-home pay (tedori) for calendar 2026: national income tax 5–45% + 2.1% reconstruction surtax (NTA No.2260), employment income deduction (min ¥740,000) and basic deduction (¥1,040,000), resident tax 10% on prior-year income with the first-year ¥0 rule, social insurance (Kyōkai Kenpo health, pension, care, employment insurance) and banded overtime (+25% / +50% beyond 60 h / +35% rest-day / +25% night) — line by line, with official sources.",
  alternates: countryPageAlternates("JP"),
};

export default function Page() {
  return <JapanTakeHomePayCalculator />;
}
