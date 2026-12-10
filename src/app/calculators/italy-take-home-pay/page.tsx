import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import ItalyTakeHomePayCalculator from "./ItalyTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Italy Take-Home Pay Calculator — IRPEF, INPS & Surcharges 2026",
  description:
    "Calculate your estimated Italian take-home pay (stipendio netto) for 2026: IRPEF 23% / 33% / 43%, detrazione per lavoro dipendente, cuneo fiscale, trattamento integrativo, INPS 9.19% and the regional and municipal surcharges — with the surcharge timing explained (withheld the following year), line by line, with official sources.",
  alternates: countryPageAlternates("IT"),
};

export default function Page() {
  return <ItalyTakeHomePayCalculator />;
}
