import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import FranceTakeHomePayCalculator from "./FranceTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "France Take-Home Pay Calculator — Barème 2026, PAS & Cotisations 2026",
  description:
    "Calculate your estimated French take-home pay (salaire net après impôt) for 2026: barème 2026 with quotient familial, plafonnement and décote, employee social contributions (vieillesse, Agirc-Arrco, CSG/CRDS) and the prélèvement à la source (taux personnalisé vs taux neutre) — line by line, with official sources.",
  alternates: countryPageAlternates("FR"),
};

export default function Page() {
  return <FranceTakeHomePayCalculator />;
}
