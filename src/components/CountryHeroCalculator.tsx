"use client";

import dynamic from "next/dynamic";
import type { CountryCode } from "@/lib/geo";

/**
 * The live calculator shown in the homepage hero, for the visitor's
 * country only. Each calculator is code-split and rendered in its
 * compact `embedded` mode — the full version lives on its own page.
 */
type EmbeddedCalculator = React.ComponentType<{ embedded?: boolean }>;

const CALCULATORS: Record<CountryCode, EmbeddedCalculator> = {
  US: dynamic(() => import("@/app/calculators/paycheck/PaycheckCalculator")) as EmbeddedCalculator,
  CA: dynamic(() => import("@/app/calculators/canada-paycheck/CanadaPaycheckCalculator")) as EmbeddedCalculator,
  GB: dynamic(() => import("@/app/calculators/uk-take-home-pay/UkTakeHomePayCalculator")) as EmbeddedCalculator,
  IE: dynamic(() => import("@/app/calculators/ireland-take-home-pay/IrelandTakeHomePayCalculator")) as EmbeddedCalculator,
  AU: dynamic(() => import("@/app/calculators/australia-take-home-pay/AustraliaTakeHomePayCalculator")) as EmbeddedCalculator,
  SG: dynamic(() => import("@/app/calculators/singapore-take-home-pay/SingaporeTakeHomePayCalculator")) as EmbeddedCalculator,
  DE: dynamic(() => import("@/app/calculators/germany-take-home-pay/GermanyTakeHomePayCalculator")) as EmbeddedCalculator,
  FR: dynamic(() => import("@/app/calculators/france-take-home-pay/FranceTakeHomePayCalculator")) as EmbeddedCalculator,
  NL: dynamic(() => import("@/app/calculators/netherlands-take-home-pay/NetherlandsTakeHomePayCalculator")) as EmbeddedCalculator,
  IT: dynamic(() => import("@/app/calculators/italy-take-home-pay/ItalyTakeHomePayCalculator")) as EmbeddedCalculator,
  ES: dynamic(() => import("@/app/calculators/spain-take-home-pay/SpainTakeHomePayCalculator")) as EmbeddedCalculator,
  IN: dynamic(() => import("@/app/calculators/india-take-home-pay/IndiaTakeHomePayCalculator")) as EmbeddedCalculator,
  JP: dynamic(() => import("@/app/calculators/japan-take-home-pay/JapanTakeHomePayCalculator")) as EmbeddedCalculator,
  BR: dynamic(() => import("@/app/calculators/brazil-take-home-pay/BrazilTakeHomePayCalculator")) as EmbeddedCalculator,
  MX: dynamic(() => import("@/app/calculators/mexico-take-home-pay/MexicoTakeHomePayCalculator")) as EmbeddedCalculator,
};

export function CountryHeroCalculator({ countryCode }: { countryCode: CountryCode }) {
  const Calculator = CALCULATORS[countryCode];
  return <Calculator embedded />;
}
