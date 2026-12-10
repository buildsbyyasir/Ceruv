import type { Metadata } from "next";
import { countryPageAlternates } from "@/lib/geo";
import NetherlandsTakeHomePayCalculator from "./NetherlandsTakeHomePayCalculator";

export const metadata: Metadata = {
  title: "Netherlands Take-Home Pay Calculator — Box 1, Vakantiegeld & 30% Ruling 2026",
  description:
    "Calculate your estimated Dutch take-home pay (netto salaris) for 2026: Box 1 tax (35.75% / 37.56% / 49.50%) with the algemene heffingskorting and arbeidskorting, the vakantiegeld incl./excl. toggle (8%), the optional 30% ruling and your pension contribution — line by line, with official Belastingdienst sources.",
  alternates: countryPageAlternates("NL"),
};

export default function Page() {
  return <NetherlandsTakeHomePayCalculator />;
}
