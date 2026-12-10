import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import MexicoTakeHomePayCalculator from "./MexicoTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Mexico Take-Home Pay Calculator — Sueldo Neto, ISR, IMSS, Subsidio & Aguinaldo 2026",
  description:
    "Calculate your estimated Mexican take-home pay (sueldo neto) for calendar 2026: ISR withholding from the Anexo 8 tariff for your pay period (monthly, quincenal or weekly — each table read row-for-row from the SAT's own PDF), the subsidio para el empleo ($535.65/month, a cliff at $11,492.66), employee IMSS at 2.375% of the SBC + 0.40% above 3 UMA, the minimum-wage exemption, the 2026 overtime bands (first 9 h/week double, next 4 h triple) and the aguinaldo (min. 15 days, exempt up to 30 UMA) — line by line, with official sources.",
  alternates: countryPageAlternates("MX"),
};

export default function Page() {
  return <MexicoTakeHomePayCalculator />;
}
