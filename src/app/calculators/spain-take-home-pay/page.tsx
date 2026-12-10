import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import SpainTakeHomePayCalculator from "./SpainTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Spain Take-Home Pay Calculator — IRPF, Social Security & Retención 2026",
  description:
    "Calculate your estimated Spanish take-home pay (salario neto) for 2026: IRPF state scale plus the verified autonomous scales of Andalucía, Cataluña, Galicia, Madrid and the Comunitat Valenciana, the mínimo personal y familiar, the art. 20 reduction, the DA 61ª low-income deduction, employee Social Security 6.50% and the AEAT retención (withholding) vs the annual liability — with the 14 pagas split explained, line by line, with official sources.",
  alternates: countryPageAlternates("ES"),
};

export default function Page() {
  return <SpainTakeHomePayCalculator />;
}
