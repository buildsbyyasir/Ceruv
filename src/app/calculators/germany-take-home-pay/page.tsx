import type { Metadata } from "next";
import GermanyTakeHomePayCalculator from "./GermanyTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Germany Take-Home Pay Calculator — Lohnsteuer, Soli & Sozialversicherung 2026",
  description:
    "Calculate your estimated German take-home pay for 2026: Lohnsteuer by Steuerklasse (machine PAP), Solidaritätszuschlag, church tax and employee social insurance (RV, AV, KV, PV) — line by line, with official BMF sources.",
};

export default function Page() {
  return <GermanyTakeHomePayCalculator />;
}
