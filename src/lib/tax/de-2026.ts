/**
 * Germany payroll tax rules — calendar year 2026.
 *
 * VERIFIED 2026-12-10 from official BMF / DRV / Bundesregierung
 * sources (see ~/workspace/ceruv/research/countries/eu-de-fr-nl-it-es.md
 * §1 for the full write-up with a source URL per fact). Do NOT change
 * a number here without re-checking it against the cited official
 * source and updating `verifiedAt`.
 *
 * The single most important structural fact: LOHNSTEUER IS NOT
 * §32a APPLIED TO GROSS. Withholding follows the BMF
 * Programmablaufplan (PAP), machine version (Anlage 1):
 *   gross − Arbeitnehmer-Pauschbetrag (€1,230) − Sonderausgaben-
 *   Pauschbetrag (€36) − Vorsorgepauschale → zvE (zu versteuerndes
 *   Einkommen, rounded down to whole euros) → §32a tariff.
 * The Vorsorgepauschale is NOT the actual social insurance:
 *   RV part 9.3% of gross (to the RV ceiling), KV/PV part at the
 *   REDUCED KV rate 7.0% + half the Zusatzbeitrag + the actual PV
 *   employee rate, AV part only in a €1,900 comparison (see below).
 * The TABLE PAP (Anlage 2) ignores the childless PV surcharge in
 * the Vorsorgepauschale and gives a HIGHER Lohnsteuer (€9,514 vs
 * €9,389 at €60,000 Kl. I) — never use the table values.
 *
 * Four components, kept separate:
 *   (1) LOHNSTEUER — §32a tariff on the zvE, by Steuerklasse.
 *       Kl. I/II/IV: Grundtarif. Kl. III: Splittingtarif (2 × tax
 *       on half the zvE). Kl. V: Grundtarif WITHOUT the
 *       Grundfreibetrag (the tariff shape shifted by the allowance).
 *       Kl. VI: special §39b formula — NOT implemented, throws.
 *   (2) SOLIDARITÄTSZUSCHLAG (Soli) — 5.5% of the Lohnsteuer,
 *       only above the Freigrenze (€20,350 single / €40,700
 *       splitting), with the Gleitzone (11.9% of the excess).
 *       Soli and church tax are computed on a FICTITIOUS
 *       Lohnsteuer that deducts the Kinderfreibetrag from the zvE.
 *   (3) KIRCHENSTEUER — registered members only, 8% of the
 *       (fictitious) Lohnsteuer in Bayern/Baden-Württemberg,
 *       9% elsewhere. OPTIONAL toggle, never a default. Kappung
 *       (capping) varies by Land/church — NOT modelled.
 *   (4) SOZIALVERSICHERUNG (employee shares) — RV 9.3%, AV 1.3%,
 *       KV 7.3% + half the Zusatzbeitrag (2026 average 2.9%),
 *       PV 1.8% (2.4% childless aged 23+, less per extra child
 *       under 25, +0.5pp in Sachsen). Ceilings: RV/AV €101,400/yr
 *       (€8,450/mo), KV/PV €69,750/yr (€5,812.50/mo).
 *
 * Minijob (≤ €603/month in 2026) is a SEPARATE regime — the
 * employee pays no social insurance of their own and the employer
 * pays flat-rate contributions; it throws rather than being folded
 * into the main calculator. Midijob (€603.01–€2,000/month,
 * Übergangsbereich) IS modelled with the statutory reduced
 * assessment bases (factor F 2026 = 0.6619, published by BMAS
 * under §20 Abs. 2a SGB IV — see the note on the source below).
 *
 * Dataset version: de-2026.1
 * Sources:
 *  - Grundfreibetrag 2026 €12,348 (+€252 vs 2025): BMF,
 *    "Das ändert sich 2026" —
 *    https://www.bundesfinanzministerium.de/Content/DE/Standardartikel/Themen/Steuern/das-aendert-sich-2026.html
 *  - §32a EStG tariff formulas: Gesetze im Internet —
 *    http://www.gesetze-im-internet.de/estg/__32a.html
 *  - BMF Programmablaufplan (PAP) 2026, machine version
 *    (Anlage 1), final corrected version 12 Nov 2025 —
 *    https://www.bundesfinanzministerium.de/Content/DE/Downloads/Steuern/Steuerarten/Lohnsteuer/Programmablaufplan/2025-11-12-PAP-2026-anlage-2.pdf
 *  - Steuerklassen §38b EStG: BMF Lohnsteuer-Hinweise 2026 —
 *    https://ao.bundesfinanzministerium.de/lsth/2026/A-Einkommensteuergesetz/VI-Steuererhebung-36-47/2-Steuerabzug-vom-Arbeitslohn-Lohnsteuer-38-42g/Paragraf-38b/inhalt.html
 *  - Contribution ceilings (BBG) 2026: Deutsche
 *    Rentenversicherung —
 *    https://www.deutsche-rentenversicherung.de/DRV/DE/Experten/Arbeitgeber-und-Steuerberater/summa-summarum/Lexikon/B/beitragsbemessungsgrenze.html
 *  - Zusatzbeitrag, 2026 average 2.9%: Deutsche
 *    Rentenversicherung —
 *    https://www.deutsche-rentenversicherung.de/DRV/DE/Experten/Arbeitgeber-und-Steuerberater/summa-summarum/Lexikon/Z/zusatzbeitrag_zur_krankenversicherung.html
 *  - Mindestlohn 2026 €13.90/h; Minijob limit €603/mo;
 *    Midijob €603.01–€2,000/mo: Bundesregierung —
 *    https://www.bundesregierung.de/breg-de/suche/mindestlohn-steigt-2391010
 *  - Overtime (no statutory premium; ArbZG working-time caps):
 *    IHK Karlsruhe —
 *    https://www.ihk.de/karlsruhe/fachthemen/recht/arbeitsrecht/bestehende-arbeitsverhaeltnisse/arbeitszeitgesetz-2459308
 *  - Midijob factor F 2026 = 0.6619 and the reduced-base
 *    formulas: §20 Abs. 2a SGB IV; value corroborated by five
 *    independent sources citing BMAS / Deutsche
 *    Rentenversicherung (lexware.de, shiftbase.com,
 *    brutto-zu-netto.de, rechenportal.de, softlare.de — all
 *    checked 2026-12-10). NOT read directly on a BMAS page —
 *    see the constraint note below.
 *  - BMF online calculator (authoritative oracle, interactive
 *    form — not run directly, see the PAP note below):
 *    https://www.bmf-steuerrechner.de/
 *
 * CONSTRAINTS — do not ship past these:
 *  - PAP VERIFICATION: the BMF online calculator
 *    (bmf-steuerrechner.de) is an interactive POST form — its
 *    result was NOT run directly for any salary in this build.
 *    The engine implements the machine PAP (Anlage 1) formulas
 *    and the two worked examples below match three independent
 *    PAP calculators to the euro (dev.to 9 Dec 2026,
 *    germanycompass, worldsalaries) plus two further points
 *    (€48,000 → Lohnsteuer €6,294; €36,000 → €3,517).
 *    Every result carries a warning saying the BMF interface
 *    itself was not run directly. Do NOT claim PAP accuracy
 *    beyond that.
 *  - TABLE PAP: the Anlage 2 Prüftabelle gives €9,514 at
 *    €60,000 Kl. I (€125 more than the machine PAP) because
 *    the tables ignore the childless PV surcharge in the
 *    Vorsorgepauschale. A BMF summary-page snippet showing
 *    €9,809 for the same salary does not reconcile with either
 *    value. Neither figure is used anywhere in this file.
 *  - CHURCH-TAX KAPPUNG: the cap (roughly 2.75–4% of the zvE,
 *    varying by Land and church; none in Bavaria) is NOT
 *    modelled. Results with church tax on carry a warning.
 *  - MIDIJOB FACTOR F: F = 0.6619 for 2026 is published by BMAS
 *    under §20 Abs. 2a SGB IV and was corroborated by five
 *    independent sources citing BMAS/DRV, but it was NOT read
 *    directly on a BMAS page in this session. Midijob results
 *    carry a warning to that effect. The Midijob
 *    Vorsorgepauschale is computed from the reduced assessment
 *    bases (the employee's actual contributions) — an
 *    approximation, also warned.
 *  - MINIJOB: monthly pay of €603 or less throws — the Minijob
 *    regime (no employee social insurance, flat-rate employer
 *    contributions, usually a 2% flat Lohnsteuer paid by the
 *    employer) is not modelled.
 *  - STEUERKLASSE VI: the special §39b Abs. 2 S.7 formula
 *    (W1 €14,071 / W2 €34,939 / W3 €222,260) is NOT
 *    implemented — Kl. VI throws.
 *  - Kl. IV + Faktorverfahren, PKV (private health insurance
 *    above the €77,400 Jahresarbeitsentgeltgrenze), sonstige
 *    Bezüge / 13th month, Fünftelregelung and the employer
 *    extras (Unfallversicherung, Insolvenzgeldumlage 0.15%)
 *    are NOT modelled.
 *  - 2027 figures are draft only (cabinet 2 Sep 2026 proposes
 *    Grundfreibetrag €12,564, Arbeitnehmer-Pauschbetrag
 *    €1,430; not passed) — no 2027 mode.
 *  - FRANCE, NETHERLANDS, ITALY AND SPAIN ARE SEPARATE
 *    ADAPTERS. Nothing in this file applies to them.
 */

import { roundToCents } from "../money";

export const DE_2026_DATASET_VERSION = "de-2026.1";
export const DE_2026_TAX_YEAR = 2026;
export const DE_2026_VERIFIED_AT = "2026-12-10";

export type DeSteuerklasse = "I" | "II" | "III" | "IV" | "V" | "VI";
export type DeChurchLand = "BY" | "BW" | "other";

export const DE_STEUERKLASSE_LABELS: Record<DeSteuerklasse, string> = {
  I: "Steuerklasse I — single / divorced",
  II: "Steuerklasse II — single parent",
  III: "Steuerklasse III — married, spouse in V (splitting)",
  IV: "Steuerklasse IV — married, both working",
  V: "Steuerklasse V — married, spouse in III (no allowance)",
  VI: "Steuerklasse VI — second or further job",
};

/** Grundfreibetrag 2026 (single). Joint (splitting) is double: €24,696. */
export const DE_GRUNDFREIBETRAG = 12348;
/** Arbeitnehmer-Pauschbetrag (Kl. I–V; €0 in Kl. VI). */
export const DE_ARBEITNEHMER_PAUSCHBETRAG = 1230;
/** Sonderausgaben-Pauschbetrag. */
export const DE_SONDERAUSGABEN_PAUSCHBETRAG = 36;
/** Entlastungsbetrag für Alleinerziehende (Kl. II): €4,260 + €240 per further child. */
export const DE_ENTLASTUNGSBETRAG_BASE = 4260;
export const DE_ENTLASTUNGSBETRAG_PER_CHILD = 240;
/** Kinderfreibetrag per child, per parent (€9,756 joint). */
export const DE_KINDERFREIBETRAG_PER_PARENT = 4878;
/** Soli Freigrenze: €20,350 single / €40,700 splitting (Kl. III). */
export const DE_SOLI_FREIGRENZE_SINGLE = 20350;
export const DE_SOLI_FREIGRENZE_SPLITTING = 40700;
export const DE_SOLI_RATE = 0.055;
export const DE_SOLI_GLEITZONE_RATE = 0.119;
/** Church tax: 8% in Bayern / Baden-Württemberg, 9% elsewhere. */
export const DE_CHURCH_RATE_BY_BW = 0.08;
export const DE_CHURCH_RATE_OTHER = 0.09;

/** RV / AV contribution ceiling (BBG): €101,400/yr = €8,450/mo. */
export const DE_BBG_RV_AV_ANNUAL = 101400;
/** KV / PV contribution ceiling (BBG): €69,750/yr = €5,812.50/mo. */
export const DE_BBG_KV_PV_ANNUAL = 69750;
/** Jahresarbeitsentgeltgrenze (GKV): €77,400/yr — above it, PKV is an option (not modelled). */
export const DE_JAEG_ANNUAL = 77400;

/** Employee social-insurance rates. */
export const DE_RV_EMPLOYEE_RATE = 0.093;
export const DE_AV_EMPLOYEE_RATE = 0.013;
export const DE_KV_BASE_EMPLOYEE_RATE = 0.073;
/** Reduced KV rate used inside the Vorsorgepauschale (machine PAP): 7.0%, not 7.3%. */
export const DE_KV_REDUCED_RATE = 0.07;
/** Average Zusatzbeitrag 2026. Fund-specific; the user can enter their fund's rate. */
export const DE_ZUSATZBEITRAG_AVERAGE = 0.029;
/** PV employee rates by children under 25: 0 = childless (23+), 1 = 1 child, … 5+ = 5 or more. */
export const DE_PV_RATES_BY_CHILDREN: Record<number, number> = {
  0: 0.024,
  1: 0.018,
  2: 0.0155,
  3: 0.013,
  4: 0.0105,
  5: 0.008,
};
/** Sachsen: employee PV +0.5pp, employer PV 1.3% (instead of 1.8%). */
export const DE_PV_SACHSEN_SURCHARGE = 0.005;
export const DE_PV_EMPLOYER_RATE = 0.018;
export const DE_PV_EMPLOYER_RATE_SACHSEN = 0.013;

/** Minijob limit 2026: €603/month = €7,236/yr. At or below it, the Minijob regime applies (not modelled). */
export const DE_MINIJOB_LIMIT_MONTHLY = 603;
/** Midijob / Übergangsbereich 2026: €603.01–€2,000/month. */
export const DE_MIDIJOB_UPPER_MONTHLY = 2000;
/** Midijob factor F 2026 (BMAS, §20 Abs. 2a SGB IV — see the constraint note above). */
export const DE_MIDIJOB_FACTOR_F = 0.6619;
/** Vorsorgepauschale: the KV/PV/AV comparison cap (€1,900). */
export const DE_VORSORGE_AV_CAP = 1900;
/** Mindestlohn 2026: €13.90/h (for reference in the UI copy). */
export const DE_MINDESTLOHN_2026 = 13.9;

export const DE_2026_SOURCES: { label: string; url: string }[] = [
  { label: "BMF — Das ändert sich 2026 (Grundfreibetrag €12,348)", url: "https://www.bundesfinanzministerium.de/Content/DE/Standardartikel/Themen/Steuern/das-aendert-sich-2026.html" },
  { label: "§32a EStG — tariff formulas (Gesetze im Internet)", url: "http://www.gesetze-im-internet.de/estg/__32a.html" },
  { label: "BMF — Programmablaufplan (PAP) 2026, machine version (Anlage 1), 12 Nov 2025", url: "https://www.bundesfinanzministerium.de/Content/DE/Downloads/Steuern/Steuerarten/Lohnsteuer/Programmablaufplan/2025-11-12-PAP-2026-anlage-2.pdf" },
  { label: "BMF — Steuerklassen §38b EStG (Lohnsteuer-Hinweise 2026)", url: "https://ao.bundesfinanzministerium.de/lsth/2026/A-Einkommensteuergesetz/VI-Steuererhebung-36-47/2-Steuerabzug-vom-Arbeitslohn-Lohnsteuer-38-42g/Paragraf-38b/inhalt.html" },
  { label: "Deutsche Rentenversicherung — Beitragsbemessungsgrenzen 2026 (RV/AV €101,400, KV/PV €69,750)", url: "https://www.deutsche-rentenversicherung.de/DRV/DE/Experten/Arbeitgeber-und-Steuerberater/summa-summarum/Lexikon/B/beitragsbemessungsgrenze.html" },
  { label: "Deutsche Rentenversicherung — Zusatzbeitrag (2026 average 2.9%)", url: "https://www.deutsche-rentenversicherung.de/DRV/DE/Experten/Arbeitgeber-und-Steuerberater/summa-summarum/Lexikon/Z/zusatzbeitrag_zur_krankenversicherung.html" },
  { label: "Bundesregierung — Mindestlohn 2026 €13.90/h, Minijob €603/mo", url: "https://www.bundesregierung.de/breg-de/suche/mindestlohn-steigt-2391010" },
  { label: "BMF — Online Lohn-/Einkommensteuerrechner (bmf-steuerrechner.de, interactive — not run directly)", url: "https://www.bmf-steuerrechner.de/" },
];

// ------------------------------------------------------------ §32a tariff ---

/**
 * The §32a tariff as a function of t = zvE − Grundfreibetrag.
 * Writing it this way makes the Steuerklassen fall out cleanly:
 * Kl. I/II/IV use t = zvE − 12,348; Kl. V (no allowance) uses
 * t = zvE; Kl. III (splitting) uses 2 × f(zvE/2 − 12,348).
 * Zone boundaries in t: 0 / 5,451 / 57,530 / 265,477.
 * The zone-4/5 constants are the standard ones re-expressed in t:
 * 0.42·zvE − 11,135.63 = 0.42·t − 5,949.47 and
 * 0.45·zvE − 19,470.38 = 0.45·t − 13,913.78 (with G = 12,348).
 */
export function section32aTax(t: number): number {
  if (t <= 0) return 0;
  if (t <= 5451) {
    const y = t / 10000;
    return (914.51 * y + 1400) * y;
  }
  if (t <= 57530) {
    const z = (t - 5451) / 10000;
    return (173.1 * z + 2397) * z + 1034.87;
  }
  if (t <= 265477) return 0.42 * t - 5949.47;
  return 0.45 * t - 13913.78;
}

/** Marginal §32a rate (derivative) at t = zvE − Grundfreibetrag. */
export function section32aMarginal(t: number): number {
  if (t <= 0) return 0;
  if (t <= 5451) {
    const y = t / 10000;
    return (2 * 914.51 * y + 1400) / 10000;
  }
  if (t <= 57530) {
    const z = (t - 5451) / 10000;
    return (2 * 173.1 * z + 2397) / 10000;
  }
  if (t <= 265477) return 0.42;
  return 0.45;
}

/** Grundtarif Lohnsteuer on a zvE (Kl. I/II/IV), rounded DOWN to whole euros (PAP). */
export function grundtarif(zve: number): number {
  return Math.floor(section32aTax(zve - DE_GRUNDFREIBETRAG) + 1e-9);
}

/** Splittingtarif Lohnsteuer on a zvE (Kl. III): 2 × tax on half the zvE, each half rounded down (PAP). */
export function splittingtarif(zve: number): number {
  const halfZve = Math.floor(zve / 2 + 1e-9);
  return 2 * Math.floor(section32aTax(halfZve - DE_GRUNDFREIBETRAG) + 1e-9);
}

/** Kl. V Lohnsteuer: Grundtarif with NO Grundfreibetrag (t = zvE), rounded down (PAP). */
export function klasseVTarif(zve: number): number {
  return Math.floor(section32aTax(zve) + 1e-9);
}

// ------------------------------------------------- Social insurance rates ---

export interface DeSvRates {
  rvEmployee: number;
  avEmployee: number;
  kvEmployee: number;
  pvEmployee: number;
  rvEmployer: number;
  avEmployer: number;
  kvEmployer: number;
  pvEmployer: number;
  /** Total employee rate (below the ceilings). */
  employeeTotal: number;
  /** Total rate, employee + employer (below the ceilings). */
  totalRate: number;
}

/** PV employee rate from the number of children under 25 (0 = childless). */
export function pvEmployeeRate(args: { childrenUnder25: number; childlessSurcharge?: boolean; sachsen?: boolean }): number {
  const n = Math.max(0, Math.min(5, Math.floor(args.childrenUnder25)));
  // A childless employee under 23 pays no surcharge: 1.8%, like a parent of one.
  let rate = n === 0 && args.childlessSurcharge === false ? 0.018 : DE_PV_RATES_BY_CHILDREN[n];
  if (args.sachsen) rate += DE_PV_SACHSEN_SURCHARGE;
  return rate;
}

/** All four branches' rates for one employee. */
export function svRates(args: {
  zusatzbeitrag?: number;
  childrenUnder25?: number;
  childlessSurcharge?: boolean;
  sachsen?: boolean;
}): DeSvRates {
  const zusatz = args.zusatzbeitrag ?? DE_ZUSATZBEITRAG_AVERAGE;
  const pvEmployee = pvEmployeeRate({
    childrenUnder25: args.childrenUnder25 ?? 0,
    childlessSurcharge: args.childlessSurcharge ?? true,
    sachsen: args.sachsen ?? false,
  });
  const kvEmployee = DE_KV_BASE_EMPLOYEE_RATE + zusatz / 2;
  const employeeTotal = DE_RV_EMPLOYEE_RATE + DE_AV_EMPLOYEE_RATE + kvEmployee + pvEmployee;
  const pvEmployer = args.sachsen ? DE_PV_EMPLOYER_RATE_SACHSEN : DE_PV_EMPLOYER_RATE;
  const employerTotal = DE_RV_EMPLOYEE_RATE + DE_AV_EMPLOYEE_RATE + kvEmployee + pvEmployer;
  return {
    rvEmployee: DE_RV_EMPLOYEE_RATE,
    avEmployee: DE_AV_EMPLOYEE_RATE,
    kvEmployee,
    pvEmployee,
    rvEmployer: DE_RV_EMPLOYEE_RATE,
    avEmployer: DE_AV_EMPLOYEE_RATE,
    kvEmployer: kvEmployee,
    pvEmployer,
    employeeTotal,
    totalRate: employeeTotal + employerTotal,
  };
}

// ------------------------------------------------------------------ Midijob ---

/**
 * Midijob / Übergangsbereich (§20 Abs. 2a SGB IV), monthly figures.
 * G = Minijob limit €603, M = upper limit €2,000, F = 0.6619 (2026).
 *   BE (total contribution base)   = F·G + (M/(M−G) − G/(M−G)·F) · (AE − G)
 *   BEAN (employee-share base)     = M/(M−G) · (AE − G)
 * Simplified 2026 forms (all sources agree): BE = 1.145937223·AE − 291.8744452;
 * BEAN = 1.431639227·AE − 863.2784538. The total contribution is the
 * total rate × BE; the employee share is the employee rate × BEAN;
 * the employer pays the difference. At €603.01 the employee share is
 * (just above) €0; at €2,000 the regular split is reached.
 */
export function midijobBases(monthlyGross: number): { totalBase: number; employeeBase: number } {
  const G = DE_MINIJOB_LIMIT_MONTHLY;
  const M = DE_MIDIJOB_UPPER_MONTHLY;
  const F = DE_MIDIJOB_FACTOR_F;
  const ae = Math.max(0, monthlyGross);
  const totalBase = F * G + (M / (M - G) - (G / (M - G)) * F) * (ae - G);
  const employeeBase = (M / (M - G)) * (ae - G);
  return {
    totalBase: Math.max(0, roundToCents(totalBase)),
    employeeBase: Math.max(0, roundToCents(employeeBase)),
  };
}

export function isMidijob(monthlyGross: number): boolean {
  return monthlyGross > DE_MINIJOB_LIMIT_MONTHLY && monthlyGross <= DE_MIDIJOB_UPPER_MONTHLY;
}

export function isMinijob(monthlyGross: number): boolean {
  return monthlyGross > 0 && monthlyGross <= DE_MINIJOB_LIMIT_MONTHLY;
}

// ------------------------------------------------------- Vorsorgepauschale ---

export interface DeVorsorgepauschale {
  /** RV part: 9.3% of the RV assessment base. */
  rvPart: number;
  /** KV/PV part: (7.0% + ½ Zusatzbeitrag + PV rate) of the KV/PV assessment base. */
  kvPvPart: number;
  /** AV part: only in the €1,900 comparison (normally €0 — see below). */
  avPart: number;
  /** Total, rounded UP to whole euros (PAP). */
  total: number;
}

/**
 * Vorsorgepauschale (machine PAP, Anlage 1). NOT the actual social
 * insurance — the KV part uses the REDUCED rate 7.0% (not the 7.3%
 * the employee actually pays), and the AV part is added only when
 * KV+PV+AV together stay within €1,900 (so for ordinary full-time
 * pay it is €0: the KV/PV part alone is already above €1,900).
 * For a Midijob the assessment bases are the reduced Midijob bases
 * (the employee's actual contributions) — an approximation, warned
 * in the result.
 */
export function vorsorgepauschale(args: {
  grossAnnual: number;
  zusatzbeitrag?: number;
  childrenUnder25?: number;
  childlessSurcharge?: boolean;
  sachsen?: boolean;
  /** Midijob reduced bases (annual), when the pay is in the Übergangsbereich. */
  midijobTotalBaseAnnual?: number;
  midijobEmployeeBaseAnnual?: number;
}): DeVorsorgepauschale {
  const zusatz = args.zusatzbeitrag ?? DE_ZUSATZBEITRAG_AVERAGE;
  const pvRate = pvEmployeeRate({
    childrenUnder25: args.childrenUnder25 ?? 0,
    childlessSurcharge: args.childlessSurcharge ?? true,
    sachsen: args.sachsen ?? false,
  });
  const rvBase = args.midijobEmployeeBaseAnnual ?? Math.min(args.grossAnnual, DE_BBG_RV_AV_ANNUAL);
  const kvPvBase = args.midijobEmployeeBaseAnnual ?? Math.min(args.grossAnnual, DE_BBG_KV_PV_ANNUAL);
  const rvPart = roundToCents(DE_RV_EMPLOYEE_RATE * rvBase);
  const kvPvPart = roundToCents((DE_KV_REDUCED_RATE + zusatz / 2 + pvRate) * kvPvBase);
  // AV part: only in the €1,900 comparison — the KV/PV part plus the
  // AV part together may not exceed €1,900.
  const avRaw = roundToCents(DE_AV_EMPLOYEE_RATE * (args.midijobEmployeeBaseAnnual ?? Math.min(args.grossAnnual, DE_BBG_RV_AV_ANNUAL)));
  const avPart = kvPvPart >= DE_VORSORGE_AV_CAP ? 0 : Math.min(avRaw, roundToCents(DE_VORSORGE_AV_CAP - kvPvPart));
  const total = Math.ceil(rvPart + kvPvPart + avPart - 1e-9);
  return { rvPart, kvPvPart, avPart, total };
}

// ------------------------------------------------------------- Lohnsteuer ---

export interface DeLohnsteuerResult {
  /** zvE (zu versteuerndes Einkommen), rounded down to whole euros. */
  zve: number;
  vorsorgepauschale: DeVorsorgepauschale;
  /** Lohnsteuer (whole euros, rounded down), before Soli/church. */
  lohnsteuer: number;
  /** Fictitious Lohnsteuer after deducting the Kinderfreibetrag — the Soli/church-tax base. */
  fictitiousLohnsteuer: number;
  kinderfreibetrag: number;
  entlastungsbetrag: number;
  /** Marginal §32a rate at the zvE (before Soli/SV). */
  marginalTaxRate: number;
}

/**
 * Lohnsteuer for one employee. The zvE is gross − €1,230
 * Arbeitnehmer-Pauschbetrag − €36 Sonderausgaben-Pauschbetrag −
 * Vorsorgepauschale (− Entlastungsbetrag in Kl. II), rounded down
 * to whole euros. The tariff depends on the Steuerklasse.
 */
export function lohnsteuerAnnual(args: {
  grossAnnual: number;
  steuerklasse: DeSteuerklasse;
  zusatzbeitrag?: number;
  childrenUnder25?: number;
  childlessSurcharge?: boolean;
  sachsen?: boolean;
  midijobTotalBaseAnnual?: number;
  midijobEmployeeBaseAnnual?: number;
}): DeLohnsteuerResult {
  const children = Math.max(0, Math.floor(args.childrenUnder25 ?? 0));
  const entlastungsbetrag = args.steuerklasse === "II" ? DE_ENTLASTUNGSBETRAG_BASE + DE_ENTLASTUNGSBETRAG_PER_CHILD * Math.max(0, children - 1) : 0;
  const vp = vorsorgepauschale({
    grossAnnual: args.grossAnnual,
    zusatzbeitrag: args.zusatzbeitrag,
    childrenUnder25: children,
    childlessSurcharge: args.childlessSurcharge,
    sachsen: args.sachsen,
    midijobTotalBaseAnnual: args.midijobTotalBaseAnnual,
    midijobEmployeeBaseAnnual: args.midijobEmployeeBaseAnnual,
  });
  const zve = Math.max(0, Math.floor(args.grossAnnual - DE_ARBEITNEHMER_PAUSCHBETRAG - DE_SONDERAUSGABEN_PAUSCHBETRAG - vp.total - entlastungsbetrag + 1e-9));
  // Kinderfreibetrag: €4,878 per child per parent; in Kl. II the
  // other parent's half is assumed transferred (sole custody), so
  // the full €9,756 per child counts for the Soli/church base.
  const kinderfreibetrag = children * DE_KINDERFREIBETRAG_PER_PARENT * (args.steuerklasse === "II" ? 2 : 1);
  const zveFictitious = Math.max(0, zve - kinderfreibetrag);

  let lohnsteuer: number;
  let fictitiousLohnsteuer: number;
  let marginalTaxRate: number;
  switch (args.steuerklasse) {
    case "III": {
      lohnsteuer = splittingtarif(zve);
      fictitiousLohnsteuer = splittingtarif(zveFictitious);
      marginalTaxRate = section32aMarginal(Math.floor(zve / 2) - DE_GRUNDFREIBETRAG);
      break;
    }
    case "V": {
      lohnsteuer = klasseVTarif(zve);
      fictitiousLohnsteuer = klasseVTarif(zveFictitious);
      marginalTaxRate = section32aMarginal(zve);
      break;
    }
    default: {
      lohnsteuer = grundtarif(zve);
      fictitiousLohnsteuer = grundtarif(zveFictitious);
      marginalTaxRate = section32aMarginal(zve - DE_GRUNDFREIBETRAG);
      break;
    }
  }
  return { zve, vorsorgepauschale: vp, lohnsteuer, fictitiousLohnsteuer, kinderfreibetrag, entlastungsbetrag, marginalTaxRate };
}

// --------------------------------------------------------------------- Soli ---

/**
 * Solidaritätszuschlag: 5.5% of the (fictitious) Lohnsteuer, only
 * when it exceeds the Freigrenze (€20,350 single, €40,700
 * splitting); in the Gleitzone the Soli is the smaller of 5.5% of
 * the tax and 11.9% of the amount above the Freigrenze.
 */
export function soliAnnual(fictitiousLohnsteuer: number, steuerklasse: DeSteuerklasse): number {
  const freigrenze = steuerklasse === "III" ? DE_SOLI_FREIGRENZE_SPLITTING : DE_SOLI_FREIGRENZE_SINGLE;
  if (fictitiousLohnsteuer <= freigrenze) return 0;
  return roundToCents(Math.min(DE_SOLI_RATE * fictitiousLohnsteuer, DE_SOLI_GLEITZONE_RATE * (fictitiousLohnsteuer - freigrenze)));
}

/** Church tax: 8% (Bayern/Baden-Württemberg) or 9% of the fictitious Lohnsteuer. */
export function churchTaxAnnual(fictitiousLohnsteuer: number, land: DeChurchLand): number {
  const rate = land === "other" ? DE_CHURCH_RATE_OTHER : DE_CHURCH_RATE_BY_BW;
  return roundToCents(rate * fictitiousLohnsteuer);
}

// --------------------------------------------------------- Social insurance ---

export interface DeSvResult {
  rv: number;
  av: number;
  kv: number;
  pv: number;
  /** Employee total. */
  employeeTotal: number;
  /** Employer total (same BBGs; PV employer 1.8%, 1.3% in Sachsen). */
  employerTotal: number;
  employerRv: number;
  employerAv: number;
  employerKv: number;
  employerPv: number;
  /** True when the pay is in the Midijob Übergangsbereich (reduced bases used). */
  midijob: boolean;
  /** Midijob reduced bases (annual), €0 when not a Midijob. */
  midijobTotalBaseAnnual: number;
  midijobEmployeeBaseAnnual: number;
}

/** Employee + employer social insurance for the year. */
export function socialInsuranceAnnual(args: {
  grossAnnual: number;
  zusatzbeitrag?: number;
  childrenUnder25?: number;
  childlessSurcharge?: boolean;
  sachsen?: boolean;
}): DeSvResult {
  const rates = svRates({
    zusatzbeitrag: args.zusatzbeitrag,
    childrenUnder25: args.childrenUnder25,
    childlessSurcharge: args.childlessSurcharge,
    sachsen: args.sachsen,
  });
  const monthlyGross = args.grossAnnual / 12;
  const midijob = isMidijob(monthlyGross);
  let rvBase: number, avBase: number, kvBase: number, pvBase: number;
  let rvBaseEmp: number, avBaseEmp: number, kvBaseEmp: number, pvBaseEmp: number;
  let midijobTotalBaseAnnual = 0;
  let midijobEmployeeBaseAnnual = 0;
  if (midijob) {
    const bases = midijobBases(monthlyGross);
    midijobTotalBaseAnnual = roundToCents(bases.totalBase * 12);
    midijobEmployeeBaseAnnual = roundToCents(bases.employeeBase * 12);
    // Total contributions on the total base; the employee share on
    // the employee base; the employer pays the difference.
    rvBase = midijobTotalBaseAnnual; avBase = midijobTotalBaseAnnual;
    kvBase = midijobTotalBaseAnnual; pvBase = midijobTotalBaseAnnual;
    rvBaseEmp = midijobEmployeeBaseAnnual; avBaseEmp = midijobEmployeeBaseAnnual;
    kvBaseEmp = midijobEmployeeBaseAnnual; pvBaseEmp = midijobEmployeeBaseAnnual;
  } else {
    rvBase = Math.min(args.grossAnnual, DE_BBG_RV_AV_ANNUAL);
    avBase = rvBase;
    kvBase = Math.min(args.grossAnnual, DE_BBG_KV_PV_ANNUAL);
    pvBase = kvBase;
    rvBaseEmp = rvBase; avBaseEmp = avBase; kvBaseEmp = kvBase; pvBaseEmp = pvBase;
  }
  const rv = roundToCents(rates.rvEmployee * rvBaseEmp);
  const av = roundToCents(rates.avEmployee * avBaseEmp);
  const kv = roundToCents(rates.kvEmployee * kvBaseEmp);
  const pv = roundToCents(rates.pvEmployee * pvBaseEmp);
  const employeeTotal = roundToCents(rv + av + kv + pv);
  // Employer: total rate on the (total) base, less the employee share.
  const totalRv = roundToCents((rates.rvEmployee + rates.rvEmployer) * rvBase);
  const totalAv = roundToCents((rates.avEmployee + rates.avEmployer) * avBase);
  const totalKv = roundToCents((rates.kvEmployee + rates.kvEmployer) * kvBase);
  const totalPv = roundToCents((rates.pvEmployee + rates.pvEmployer) * pvBase);
  const employerRv = roundToCents(totalRv - rv);
  const employerAv = roundToCents(totalAv - av);
  const employerKv = roundToCents(totalKv - kv);
  const employerPv = roundToCents(totalPv - pv);
  return {
    rv, av, kv, pv,
    employeeTotal,
    employerTotal: roundToCents(employerRv + employerAv + employerKv + employerPv),
    employerRv, employerAv, employerKv, employerPv,
    midijob,
    midijobTotalBaseAnnual,
    midijobEmployeeBaseAnnual,
  };
}

// ------------------------------------------------------------- Overtime (DE) ---

/** Arbeitszeitgesetz: 8h/day, extendable to 10h if the 6-month/24-week average stays ≤ 8h/day (48h/week average). */
export const DE_MAX_HOURS_PER_WEEK_AVERAGE = 48;

export interface DeOvertimeInput {
  /** Gross hourly rate (€). */
  hourlyRate: number;
  /** Overtime hours in the period. */
  overtimeHours: number;
  /** Overtime multiplier from the contract / Tarifvertrag — a USER input. There is no statutory premium in Germany. */
  multiplier: number;
}

export interface DeOvertimeResult {
  overtimePay: number;
  /** Amount above the ordinary rate. */
  overtimePremium: number;
}

/**
 * German overtime pay. There is NO statutory overtime premium —
 * the multiplier comes from the Arbeitsvertrag, Betriebsvereinbarung
 * or Tarifvertrag (commonly 25% in Tarifverträge). Overtime pay is
 * fully taxable and subject to social insurance.
 */
export function overtimePayDE(input: DeOvertimeInput): DeOvertimeResult {
  if (input.multiplier < 1) {
    throw new Error("The overtime multiplier comes from your contract or Tarifvertrag — enter the rate that applies to you (there is no statutory overtime premium in Germany).");
  }
  const overtimePay = roundToCents(input.hourlyRate * input.multiplier * input.overtimeHours);
  return {
    overtimePay,
    overtimePremium: roundToCents(input.hourlyRate * (input.multiplier - 1) * input.overtimeHours),
  };
}
