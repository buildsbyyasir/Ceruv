import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import BrazilTakeHomePayCalculator from "./BrazilTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Brazil Take-Home Pay Calculator — Salário Líquido, INSS, IRRF & 13th Salary 2026",
  description:
    "Calculate your estimated Brazilian take-home pay (salário líquido) for calendar 2026: progressive INSS to the R$ 8,475.55 ceiling, monthly IRRF with the R$ 607.20 simplified discount and the Lei 15.270/2025 reduction (computed on the gross salary, as Receita Federal's own examples confirm), FGTS 8% as an employer deposit, the 13th salary with its two instalments, the vacation month (salary + 1/3) and banded overtime (+50%, double on Sundays and holidays, +20% at night) — line by line, with official sources.",
  alternates: countryPageAlternates("BR"),
};

export default function Page() {
  return <BrazilTakeHomePayCalculator />;
}
