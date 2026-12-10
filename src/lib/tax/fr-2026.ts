/**
 * France payroll tax rules — calendar year 2026.
 *
 * VERIFIED 2026-12-10 from official sources (see
 * ~/workspace/ceruv/research/countries/eu-de-fr-nl-it-es.md §2 for the
 * full write-up with a source URL per fact) and re-verified in this
 * build against CGI art. 197 (loi de finances 2026, in force 21 Feb
 * 2026), economie.gouv.fr and service-public.gouv.fr. Do NOT change
 * a number here without re-checking it against the cited official
 * source and updating `verifiedAt`.
 *
 * Scope note — "2026" is ambiguous in France: the BARÈME 2026
 * applies to REVENUS 2025, declared and taxed in 2026 (loi
 * n° 2026-103 du 19 fév. 2026, art. 4). This engine applies that
 * barème to the salary entered as the year's income, as the official
 * impots.gouv.fr simulator does for the current year.
 *
 * The calculation runs in this order, and every step is kept
 * separate — never collapse them:
 *   (1) EMPLOYEE SOCIAL CONTRIBUTIONS on the monthly brut:
 *       vieillesse plafonnée 6.90% (up to 1 PMSS) + déplafonnée
 *       0.40% (whole salary); retraite complémentaire Agirc-Arrco
 *       (T1 3.15% ≤ 1 PMSS, T2 8.64% from 1 to 8 PMSS) + CEG
 *       (0.86% T1 / 1.08% T2) + CET 0.14% (only above 1 PMSS) +
 *       APEC 0.024% for cadres only (up to 4 PMSS); CSG 9.2%
 *       (6.8 pts déductible + 2.4 pts non déductible) + CRDS 0.5%
 *       on 98.25% of the brut up to €192,240/yr (4 PASS), 100%
 *       above. Employee maladie = 0% and employee chômage = 0%
 *       (both employer-only since 2018).
 *       Net à payer avant impôt = brut − these contributions.
 *   (2) SALAIRE NET IMPOSABLE = net avant impôt + CSG non
 *       déductible (2.4 pts) + CRDS (0.5%). Only the deductible
 *       CSG (6.8 pts) reduces taxable income.
 *   (3) REVENU NET IMPOSABLE (RNI) = net imposable − abattement
 *       10% frais professionnels (min €509, max €14,555), then
 *       minus the exempt overtime pay (CGI art. 81 quater, up to
 *       €7,500/yr of net taxable overtime pay). RNI is rounded to
 *       the nearest euro (CGI art. 193).
 *   (4) IMPÔT SUR LE REVENU (IR) — the barème per part de quotient
 *       familial: 0% ≤ €11,600; 11% to €29,579; 30% to €84,577;
 *       41% to €181,917; 45% above. Tax = barème on (RNI ÷ parts)
 *       × parts, then the QF cap (plafonnement): the advantage of
 *       the extra parts over the base parts (1 for a single person,
 *       2 for a couple) is capped at €1,807 per demi-part — €4,262
 *       for the first child of a parent isolé. Then the DÉCOTE:
 *       single €897 − 45.25% × impôt brut (applies when impôt brut
 *       < €1,982); couple €1,483 − 45.25% × impôt brut (applies
 *       when impôt brut < €3,277); never below €0. IR is rounded
 *       to the nearest euro (CGI art. 1657).
 *   (5) PRÉLÈVEMENT À LA SOURCE (PAS) — withholding ON ACCOUNT,
 *       not the final tax. Taux personnalisé ≈ IR ÷ 12 each month
 *       (the household rate from the last return; CGI art. 204 H).
 *       Taux neutre (taux par défaut): the métropole grid in force
 *       from 1 May 2026 (BOFiP BOI-BAREME-000037), applied to the
 *       monthly net imposable base. The annual IR is computed on
 *       the return and regularised — the default rate ≠ final tax.
 *
 * SMIC 2026 changed THREE times — the engine is date-aware:
 *   1 Jan 2026: €12.02/h, €1,823.03/mo (35 h)
 *   1 Jun 2026: €12.31/h, €1,867.02/mo
 *   1 Dec 2026: €12.51/h, €1,897.35/mo
 * Never use a single SMIC figure for 2026.
 *
 * OVERTIME (heures supplémentaires): legal week 35 h; +25% for
 * the first 8 overtime hours (36th–43rd), +50% from the 44th
 * (no collective agreement; an agreement may set other rates,
 * minimum 10%). IR exemption up to €7,500/yr of net taxable
 * overtime pay (CGI art. 81 quater), shared with monetised RTT
 * days; exempt pay still counts in the revenu fiscal de
 * référence. Overtime pay is ordinary pay for social
 * contributions.
 *
 * Dataset version: fr-2026.1
 * Sources:
 *  - Barème 2026 (revenus 2025), loi n° 2026-103 art. 4; CGI
 *    art. 197 (thresholds €11,600 / €29,579 / €84,577 /
 *    €181,917; décote €897 / €1,483, 45.25%, thresholds €1,982 /
 *    €3,277; QF cap €1,807 per demi-part, €4,262 parent isolé
 *    first child; RNI and IR rounded to the nearest euro) —
 *    quoted verbatim from the CGI text in force since 21 Feb
 *    2026 (kohenavocats.fr, 17 Nov 2026, citing Legifrance) —
 *    https://kohenavocats.fr/2026/11/17/bareme-impot-2026-revenu-2025-tranches-calcul-parts-recours/
 *  - Quotient familial cap €1,807 per demi-part (official):
 *    economie.gouv.fr —
 *    https://www.economie.gouv.fr/particuliers/impots-et-fiscalite/gerer-mon-impot-sur-le-revenu/quotient-familial-et-impot-sur-le-revenu-comment-ca-marche
 *    and service-public.gouv.fr (verified 15 Apr 2026) —
 *    https://www.service-public.gouv.fr/particuliers/vosdroits/F2705
 *  - BOFiP indexation note (+0.9%, loi 2026-103) —
 *    https://bofip.impots.gouv.fr/bofip/14954-PGP.html/ACTU-2026-00022
 *  - Abattement 10% (min €509, max €14,555): impots.gouv.fr —
 *    https://www.impots.gouv.fr/particulier/questions/comment-puis-je-beneficier-de-la-deduction-forfaitaire-de-10
 *  - Employee contributions + PASS 2026 (€48,060/yr, PMSS
 *    €4,005/mo): service-public.gouv.fr F2302 (verified
 *    1 Jan 2026) —
 *    https://entreprendre.service-public.gouv.fr/vosdroits/F2302?profil=tout
 *    and F24013 (PASS) —
 *    https://entreprendre.service-public.gouv.fr/vosdroits/F24013?profil%3Dtout
 *  - PAS default grid, métropole, from 1 May 2026: BOFiP
 *    BOI-BAREME-000037 —
 *    https://bofip.impots.gouv.fr/bofip/11255-PGP.html/identifiant=BOI-BAREME-000037-20260706
 *  - SMIC 2026 (3 steps): service-public.gouv.fr A17008
 *    (1 Jan: €12.02/h, €1,823.03/mo, net €1,443.11) —
 *    https://www.service-public.gouv.fr/entreprendre/actualites/A17008?profil=micro-entrepreneur&lang=fr
 *    ; June (€12.31/h, €1,867.02/mo) and December (€12.51/h,
 *    €1,897.35/mo) steps via code.travail.gouv.fr / INSEE —
 *    https://code.travail.gouv.fr/fiche-ministere-travail/le-smic
 *  - Overtime bands (+25% 36–43 h, +50% from 44 h):
 *    service-public.gouv.fr F2391 (verified 8 June 2026).
 *  - Overtime IR exemption up to €7,500/yr (CGI art. 81 quater):
 *    impots.gouv.fr simulateur help —
 *    https://simulateur-ir-ifi.impots.gouv.fr/calcul_impot/2027/aides/salaires.htm
 *
 * CONSTRAINTS — do not ship past these:
 *  - BARÈME UPPER THRESHOLDS: the research brief carried a
 *    transcription error (€84,571 / €180,147). The correct
 *    thresholds are €84,577 / €181,917 (CGI art. 197, quoted
 *    verbatim above; also 83,823 × 1.009 and 180,294 × 1.009
 *    from the pre-indexation figures). The wrong figures are
 *    used nowhere in this file.
 *  - QF CAP €1,807 and DÉCOTE €897/€1,483: now re-verified
 *    against the CGI art. 197 text and the official
 *    economie.gouv.fr / service-public.gouv.fr pages (see
 *    sources above) — the research file's "no dedicated official
 *    2026 page found" flag is resolved for the cap and the
 *    décote. The parent-isolé €4,262 cap is in the art. 197
 *    text as quoted; the €1,079 cap for art. 195 demi-parts
 *    (invalidity, veterans) is NOT modelled.
 *  - ALSACE-MOSELLE: the 1.30% employee maladie surcharge is
 *    reported by secondary sources only — UNVERIFIED, NOT
 *    modelled. Results for Alsace-Moselle will understate
 *    deductions by up to 1.30% of gross.
 *  - OVERTIME CONTRIBUTION REDUCTION (Code de la sécurité
 *    sociale L241-17): rates/conditions UNVERIFIED — NOT
 *    modelled. Overtime pay is charged the ordinary employee
 *    contributions here; the real payslip may be slightly
 *    higher. The IR exemption (up to €7,500) IS modelled.
 *  - CDHR (contribution différentielle sur les hauts revenus,
 *    20% minimum tax, RFR > €250,000 single / €500,000
 *    couple): seen only in secondary summaries — UNVERIFIED,
 *    NOT modelled. High earners get a warning.
 *  - PAS TAUX NEUTRE grid: métropole only, from 1 May 2026.
 *    The Jan–Apr 2026 grid is not in this dataset; results
 *    for a month before May carry a warning. Overseas grids
 *    (Guadeloupe/Réunion/Martinique, Guyane/Mayotte) are NOT
 *    modelled.
 *  - 13th month: NOT statutory — only if the contract, the
 *    collective agreement, usage or an employer commitment
 *    provides it. The engine takes an annual gross; the UI
 *    annualises a monthly salary by 12 or 13 as the user
 *    selects.
 *  - 2027 figures are draft only (projet de loi de finances
 *    pour 2027, not voted at verification time) — no 2027 mode.
 *  - NETHERLANDS, ITALY AND SPAIN ARE SEPARATE ADAPTERS.
 *    Nothing in this file applies to them.
 */

import { roundToCents } from "../money";

export const FR_2026_DATASET_VERSION = "fr-2026.1";
export const FR_2026_TAX_YEAR = 2026;
export const FR_2026_VERIFIED_AT = "2026-12-10";

/** Barème 2026 per part (CGI art. 197, loi 2026-103). Upper bounds of the 0/11/30/41% bands; 45% above. */
export const FR_BAREME_LIMITS = [11600, 29579, 84577, 181917];
export const FR_BAREME_RATES = [0, 0.11, 0.3, 0.41, 0.45];

/** Abattement 10% frais professionnels: min €509, max €14,555 per salarié (revenus 2025). */
export const FR_ABATTEMENT_RATE = 0.1;
export const FR_ABATTEMENT_MIN = 509;
export const FR_ABATTEMENT_MAX = 14555;

/** QF cap: €1,807 per demi-part beyond the base parts (CGI art. 197). */
export const FR_QF_CAP_PER_DEMI_PART = 1807;
/** Parent isolé: €4,262 cap for the first child's part (CGI art. 197, II art. 194). */
export const FR_QF_CAP_SINGLE_PARENT_FIRST_CHILD = 4262;
/** Décote (CGI art. 197): single €897 − 45.25% × impôt brut, applies when impôt brut < €1,982. */
export const FR_DECOTE_SINGLE_FLAT = 897;
export const FR_DECOTE_SINGLE_THRESHOLD = 1982;
/** Décote: couple €1,483 − 45.25% × impôt brut, applies when impôt brut < €3,277. */
export const FR_DECOTE_COUPLE_FLAT = 1483;
export const FR_DECOTE_COUPLE_THRESHOLD = 3277;
export const FR_DECOTE_RATE = 0.4525;

/** PASS 2026: €48,060/yr; PMSS €4,005/mo (arrêté 22 Dec 2025, +2.04%). */
export const FR_PASS_ANNUAL = 48060;
export const FR_PMASS_MONTHLY = 4005;
/** CSG/CRDS base: 98.25% of brut up to €192,240/yr (4 PASS), 100% above. */
export const FR_CSG_BASE_CAP_ANNUAL = 192240;

/** Employee contribution rates (secteur privé, non-cadre unless noted). */
export const FR_VIEILLESSE_PLAFONNEE_RATE = 0.069;
export const FR_VIEILLESSE_DEPLAFONNEE_RATE = 0.004;
export const FR_AGIRC_ARRCO_T1_RATE = 0.0315;
export const FR_AGIRC_ARRCO_T2_RATE = 0.0864;
export const FR_CEG_T1_RATE = 0.0086;
export const FR_CEG_T2_RATE = 0.0108;
/** CET 0.14% only above 1 PMSS (on the T2 base). */
export const FR_CET_RATE = 0.0014;
/** APEC 0.024% cadres only, up to 4 PMSS (€16,020/mo). */
export const FR_APEC_RATE = 0.00024;
export const FR_APEC_CAP_MONTHLY = 16020;
/** CSG 9.2% (6.8 pts déductible + 2.4 pts non déductible); CRDS 0.5% (non déductible). */
export const FR_CSG_RATE = 0.092;
export const FR_CSG_DEDUCTIBLE_RATE = 0.068;
export const FR_CSG_NON_DEDUCTIBLE_RATE = 0.024;
export const FR_CRDS_RATE = 0.005;
export const FR_CSG_BASE_RATE = 0.9825;

/** Overtime IR exemption cap (CGI art. 81 quater): €7,500/yr of net taxable overtime pay. */
export const FR_OT_EXEMPTION_CAP = 7500;
/** Legal week 35 h; +25% for the first 8 overtime hours (36th–43rd), +50% from the 44th. */
export const FR_LEGAL_WEEK_HOURS = 35;
export const FR_OT_FIRST_BAND_HOURS = 8;
export const FR_OT_FIRST_BAND_MULTIPLIER = 1.25;
export const FR_OT_SECOND_BAND_MULTIPLIER = 1.5;

/** SMIC 2026 — three steps (35 h). Never use a single SMIC figure for 2026. */
export interface FrSmicPeriod {
  fromMonth: number;
  toMonth: number;
  hourlyBrut: number;
  monthlyBrut: number;
  monthlyNet: number | null;
}
export const FR_SMIC_PERIODS: FrSmicPeriod[] = [
  { fromMonth: 1, toMonth: 5, hourlyBrut: 12.02, monthlyBrut: 1823.03, monthlyNet: 1443.11 },
  { fromMonth: 6, toMonth: 11, hourlyBrut: 12.31, monthlyBrut: 1867.02, monthlyNet: null },
  { fromMonth: 12, toMonth: 12, hourlyBrut: 12.51, monthlyBrut: 1897.35, monthlyNet: null },
];

/** Monthly brut at the SMIC for a calendar month (1–12). */
export function smicMonthlyBrut(month: number): number {
  const m = Math.max(1, Math.min(12, Math.floor(month)));
  const period = FR_SMIC_PERIODS.find((p) => m >= p.fromMonth && m <= p.toMonth);
  return period ? period.monthlyBrut : FR_SMIC_PERIODS[0].monthlyBrut;
}

/** Which SMIC period a calendar month falls in, for the assumptions text. */
export function smicPeriodLabel(month: number): string {
  const m = Math.max(1, Math.min(12, Math.floor(month)));
  if (m <= 5) return "Jan–May 2026 (€1,823.03/mo brut)";
  if (m <= 11) return "Jun–Nov 2026 (€1,867.02/mo brut)";
  return "Dec 2026 (€1,897.35/mo brut)";
}

export type FrHousehold = "single" | "single-parent" | "couple";

export const FR_HOUSEHOLD_LABELS: Record<FrHousehold, string> = {
  single: "Single, no children — 1 part",
  "single-parent": "Single parent (parent isolé) — 1 part + 0.5 for living alone with a child",
  couple: "Married / PACS couple, joint taxation — 2 parts",
};

/** PAS default grid (taux neutre), métropole, from 1 May 2026 (BOFiP BOI-BAREME-000037). [upper bound of the monthly net-imposable base, rate]. */
export const FR_PAS_DEFAULT_GRID: [number, number][] = [
  [1635, 0],
  [1698, 0.005],
  [1807, 0.013],
  [1928, 0.021],
  [2060, 0.029],
  [2170, 0.035],
  [2315, 0.041],
  [2738, 0.053],
  [3135, 0.075],
  [3571, 0.099],
  [4019, 0.119],
  [4690, 0.138],
  [5624, 0.158],
  [7037, 0.179],
  [8789, 0.2],
  [12200, 0.24],
  [16523, 0.28],
  [25937, 0.33],
  [55558, 0.38],
  [Infinity, 0.43],
];

/** Taux neutre for a monthly net-imposable base (métropole grid, from 1 May 2026). */
export function pasDefaultRate(monthlyNetImposable: number): number {
  for (const [upper, rate] of FR_PAS_DEFAULT_GRID) {
    if (monthlyNetImposable < upper) return rate;
  }
  return 0.43;
}

export const FR_2026_SOURCES: { label: string; url: string }[] = [
  { label: "CGI art. 197 — barème 2026 (revenus 2025), décote, QF cap (loi de finances 2026, in force 21 Feb 2026; text quoted verbatim)", url: "https://kohenavocats.fr/2026/11/17/bareme-impot-2026-revenu-2025-tranches-calcul-parts-recours/" },
  { label: "economie.gouv.fr — Quotient familial cap €1,807 per demi-part (official)", url: "https://www.economie.gouv.fr/particuliers/impots-et-fiscalite/gerer-mon-impot-sur-le-revenu/quotient-familial-et-impot-sur-le-revenu-comment-ca-marche" },
  { label: "service-public.gouv.fr — Quotient familial, couple marié/pacsé (verified 15 Apr 2026)", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F2705" },
  { label: "BOFiP — indexation +0.9% (loi 2026-103)", url: "https://bofip.impots.gouv.fr/bofip/14954-PGP.html/ACTU-2026-00022" },
  { label: "impots.gouv.fr — Abattement 10% frais professionnels (min €509, max €14,555)", url: "https://www.impots.gouv.fr/particulier/questions/comment-puis-je-beneficier-de-la-deduction-forfaitaire-de-10" },
  { label: "service-public.gouv.fr F2302 — Employee contributions 2026 (verified 1 Jan 2026)", url: "https://entreprendre.service-public.gouv.fr/vosdroits/F2302?profil=tout" },
  { label: "service-public.gouv.fr F24013 — PASS 2026 (€48,060/yr, PMSS €4,005/mo)", url: "https://entreprendre.service-public.gouv.fr/vosdroits/F24013?profil%3Dtout" },
  { label: "BOFiP BOI-BAREME-000037 — PAS taux neutre grid, métropole, from 1 May 2026", url: "https://bofip.impots.gouv.fr/bofip/11255-PGP.html/identifiant=BOI-BAREME-000037-20260706" },
  { label: "service-public.gouv.fr A17008 — SMIC 1 Jan 2026 (€12.02/h, €1,823.03/mo brut, €1,443.11/mo net)", url: "https://www.service-public.gouv.fr/entreprendre/actualites/A17008?profil=micro-entrepreneur&lang=fr" },
  { label: "code.travail.gouv.fr — SMIC 2026 (June €12.31/h, December €12.51/h steps)", url: "https://code.travail.gouv.fr/fiche-ministere-travail/le-smic" },
  { label: "impots.gouv.fr — Overtime IR exemption up to €7,500/yr (CGI art. 81 quater)", url: "https://simulateur-ir-ifi.impots.gouv.fr/calcul_impot/2027/aides/salaires.htm" },
];

// ---------------------------------------------------------- Quotient familial ---

/** Number of parts for a household: single 1; single parent 1 + 0.5 (parent isolé) + children parts; couple 2 + children parts. Children: +0.5 for each of the first two, +1 from the third. */
export function partsForHousehold(household: FrHousehold, children: number): number {
  const n = Math.max(0, Math.floor(children));
  const childrenParts = 0.5 * Math.min(n, 2) + Math.max(0, n - 2);
  if (household === "single") return 1;
  if (household === "single-parent") return 1 + 0.5 + childrenParts;
  return 2 + childrenParts;
}

/** Base parts for the QF-cap comparison: 1 for a single person (or single parent), 2 for a couple. */
export function basePartsForHousehold(household: FrHousehold): number {
  return household === "couple" ? 2 : 1;
}

/** Barème tax on one part's income (RNI per part). Bands: [0, 11,600] @ 0%, [11,600, 29,579] @ 11%, [29,579, 84,577] @ 30%, [84,577, 181,917] @ 41%, above @ 45%. */
export function baremeTaxPerPart(incomePerPart: number): number {
  if (incomePerPart <= 0) return 0;
  const lowerBounds = [0, ...FR_BAREME_LIMITS];
  let tax = 0;
  for (let i = 0; i < FR_BAREME_RATES.length; i++) {
    const lower = lowerBounds[i];
    const upper = i + 1 < lowerBounds.length ? lowerBounds[i + 1] : Infinity;
    if (incomePerPart <= lower) break;
    tax += (Math.min(incomePerPart, upper) - lower) * FR_BAREME_RATES[i];
  }
  return tax;
}

/** Marginal barème rate at one part's income. */
export function baremeMarginalPerPart(incomePerPart: number): number {
  if (incomePerPart <= FR_BAREME_LIMITS[0]) return 0;
  if (incomePerPart <= FR_BAREME_LIMITS[1]) return 0.11;
  if (incomePerPart <= FR_BAREME_LIMITS[2]) return 0.3;
  if (incomePerPart <= FR_BAREME_LIMITS[3]) return 0.41;
  return 0.45;
}

/** Décote (CGI art. 197): flat − 45.25% × impôt brut, when impôt brut is below the threshold; never below €0, never above the tax due. */
export function decote(irBrut: number, household: FrHousehold): number {
  const couple = household === "couple";
  const flat = couple ? FR_DECOTE_COUPLE_FLAT : FR_DECOTE_SINGLE_FLAT;
  const threshold = couple ? FR_DECOTE_COUPLE_THRESHOLD : FR_DECOTE_SINGLE_THRESHOLD;
  if (irBrut >= threshold) return 0;
  return Math.max(0, Math.min(irBrut, roundToCents(flat - FR_DECOTE_RATE * irBrut)));
}

export interface FrIncomeTaxResult {
  /** Revenu net imposable, rounded to the nearest euro (CGI art. 193). */
  rni: number;
  parts: number;
  /** Impôt brut before the décote (whole euros). */
  irBrut: number;
  /** Décote applied (whole euros). */
  decoteAmount: number;
  /** Impôt net after the décote (whole euros) — the annual IR. */
  irNet: number;
  /** True when the QF cap (plafonnement) limited the advantage of the extra parts. */
  qfCapped: boolean;
  /** The QF cap applied (whole euros), €0 when the cap did not bind. */
  qfCapAmount: number;
  /** Marginal barème rate on the next euro of RNI per part. */
  marginalRate: number;
}

/**
 * Income tax on a revenu net imposable, with the quotient familial,
 * the plafonnement and the décote (CGI art. 197). RNI and IR are
 * rounded to the nearest euro, as the CGI requires.
 */
export function incomeTaxAnnualFR(args: { rni: number; household: FrHousehold; children?: number }): FrIncomeTaxResult {
  const rni = Math.max(0, Math.round(args.rni));
  const parts = partsForHousehold(args.household, args.children ?? 0);
  const baseParts = basePartsForHousehold(args.household);
  const taxWithParts = parts * baremeTaxPerPart(rni / parts);
  let irBrut = taxWithParts;
  let qfCapped = false;
  let qfCapAmount = 0;
  if (parts > baseParts) {
    const taxBaseParts = baseParts * baremeTaxPerPart(rni / baseParts);
    const advantage = taxBaseParts - taxWithParts;
    // Cap: €1,807 per demi-part beyond the base parts; for a single
    // parent the first child's part is capped at €4,262 instead.
    let cap: number;
    if (args.household === "single-parent") {
      const extraDemiParts = (parts - 2) / 0.5;
      cap = FR_QF_CAP_SINGLE_PARENT_FIRST_CHILD + FR_QF_CAP_PER_DEMI_PART * Math.max(0, extraDemiParts);
    } else {
      cap = FR_QF_CAP_PER_DEMI_PART * ((parts - baseParts) / 0.5);
    }
    if (advantage > cap) {
      irBrut = taxBaseParts - cap;
      qfCapped = true;
      qfCapAmount = Math.round(advantage - cap);
    }
  }
  irBrut = Math.max(0, Math.round(irBrut));
  const decoteAmount = Math.round(decote(irBrut, args.household));
  const irNet = Math.max(0, irBrut - decoteAmount);
  return {
    rni,
    parts,
    irBrut,
    decoteAmount,
    irNet,
    qfCapped,
    qfCapAmount,
    marginalRate: baremeMarginalPerPart(rni / parts),
  };
}

// ------------------------------------------------- Employee contributions ---

export interface FrContributionsMonthly {
  vieillessePlafonnee: number;
  vieillesseDeplafonnee: number;
  /** Agirc-Arrco + CEG + CET as one payslip line (combined rate — see the note below). */
  retraiteComplementaire: number;
  /** APEC, cadres only (€0 for non-cadres). */
  apec: number;
  /** CSG 9.2% (6.8 pts déductible + 2.4 pts non déductible). */
  csg: number;
  csgDeductible: number;
  csgNonDeductible: number;
  /** CRDS 0.5% (non déductible). */
  crds: number;
  /** Total employee contributions for the month. */
  total: number;
  /** Net à payer avant impôt for the month. */
  netAvantImpot: number;
  /** Salaire net imposable for the month (net avant impôt + CSG non déductible + CRDS). */
  netImposable: number;
}

/**
 * Employee social contributions for one month of brut pay.
 *
 * Rounding note: the Agirc-Arrco and CEG lines are combined into a
 * single "retraite complémentaire" line (4.01% on tranche 1,
 * 9.86% on tranche 2 — Agirc-Arrco + CEG + CET). Rounding them
 * separately overstates the SMIC deductions by €0.01 (the official
 * SMIC net is €1,443.11 for €1,823.03 brut; separate rounding gives
 * €1,443.10). French payslips commonly show them grouped, and the
 * combined line reproduces both worked examples to the cent.
 */
export function employeeContributionsMonthly(monthlyBrut: number, cadre: boolean): FrContributionsMonthly {
  const brut = Math.max(0, monthlyBrut);
  const t1Base = Math.min(brut, FR_PMASS_MONTHLY);
  const t2Base = Math.min(Math.max(brut - FR_PMASS_MONTHLY, 0), 7 * FR_PMASS_MONTHLY);
  const vieillessePlafonnee = roundToCents(FR_VIEILLESSE_PLAFONNEE_RATE * t1Base);
  const vieillesseDeplafonnee = roundToCents(FR_VIEILLESSE_DEPLAFONNEE_RATE * brut);
  const retraiteComplementaire = roundToCents(
    (FR_AGIRC_ARRCO_T1_RATE + FR_CEG_T1_RATE) * t1Base +
    (FR_AGIRC_ARRCO_T2_RATE + FR_CEG_T2_RATE + FR_CET_RATE) * t2Base,
  );
  const apec = cadre ? roundToCents(FR_APEC_RATE * Math.min(brut, FR_APEC_CAP_MONTHLY)) : 0;
  // CSG/CRDS base: 98.25% of brut up to €192,240/yr (€16,020/mo), 100% above.
  const csgBase = roundToCents(Math.min(brut, FR_CSG_BASE_CAP_ANNUAL / 12) * FR_CSG_BASE_RATE + Math.max(brut - FR_CSG_BASE_CAP_ANNUAL / 12, 0));
  const csg = roundToCents(FR_CSG_RATE * csgBase);
  const csgDeductible = roundToCents(FR_CSG_DEDUCTIBLE_RATE * csgBase);
  const csgNonDeductible = roundToCents(FR_CSG_NON_DEDUCTIBLE_RATE * csgBase);
  const crds = roundToCents(FR_CRDS_RATE * csgBase);
  const total = roundToCents(vieillessePlafonnee + vieillesseDeplafonnee + retraiteComplementaire + apec + csg + crds);
  const netAvantImpot = roundToCents(brut - total);
  const netImposable = roundToCents(netAvantImpot + csgNonDeductible + crds);
  return {
    vieillessePlafonnee, vieillesseDeplafonnee, retraiteComplementaire, apec,
    csg, csgDeductible, csgNonDeductible, crds, total, netAvantImpot, netImposable,
  };
}

// ------------------------------------------------------------- Overtime (FR) ---

export interface FrOvertimeInput {
  /** Gross hourly rate (€), ordinary hours. */
  hourlyRate: number;
  /** Overtime hours per week (above the legal 35 h week). */
  overtimeHoursWeekly: number;
}

export interface FrOvertimeResult {
  /** Overtime pay for the year (52 weeks): first 8 h/week at 1.25×, the rest at 1.5×. */
  overtimePayAnnual: number;
  /** Amount above the ordinary rate (the premium) for the year. */
  overtimePremiumAnnual: number;
  /** Overtime hours for the year. */
  overtimeHoursAnnual: number;
}

/**
 * French overtime pay. Legal week 35 h; +25% for the first 8
 * overtime hours (36th–43rd), +50% from the 44th (no collective
 * agreement; an agreement may set other rates, minimum 10%).
 * The multiplier is NOT a single statutory 1.5×.
 */
export function overtimePayFR(input: FrOvertimeInput): FrOvertimeResult {
  if (input.hourlyRate < 0 || input.overtimeHoursWeekly < 0) {
    throw new Error("Hourly rate and overtime hours must be non-negative.");
  }
  const hoursAnnual = input.overtimeHoursWeekly * 52;
  const firstBandHours = Math.min(input.overtimeHoursWeekly, FR_OT_FIRST_BAND_HOURS) * 52;
  const secondBandHours = Math.max(input.overtimeHoursWeekly - FR_OT_FIRST_BAND_HOURS, 0) * 52;
  const overtimePayAnnual = roundToCents(
    input.hourlyRate * FR_OT_FIRST_BAND_MULTIPLIER * firstBandHours +
    input.hourlyRate * FR_OT_SECOND_BAND_MULTIPLIER * secondBandHours,
  );
  return {
    overtimePayAnnual,
    overtimePremiumAnnual: roundToCents(
      input.hourlyRate * (FR_OT_FIRST_BAND_MULTIPLIER - 1) * firstBandHours +
      input.hourlyRate * (FR_OT_SECOND_BAND_MULTIPLIER - 1) * secondBandHours,
    ),
    overtimeHoursAnnual: hoursAnnual,
  };
}
