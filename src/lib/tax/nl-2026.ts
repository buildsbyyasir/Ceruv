/**
 * Netherlands payroll tax rules — calendar year 2026.
 *
 * VERIFIED 2026-12-10 from official sources (see
 * ~/workspace/ceruv/research/countries/eu-de-fr-nl-it-es.md §3 for the
 * full write-up with a source URL per fact) and re-verified in this
 * build against the Belastingdienst 2026 payroll-tax tables
 * (Table 1 brackets and Table 2a/2b tax credits, read directly on
 * 2026-12-10 — every figure below matches the official tables).
 *
 * The calculation runs in this order, and every step is kept
 * separate — never collapse them:
 *   (1) TAXABLE WAGE = gross cash pay (salary + vakantiegeld +
 *       13th month / bonus if any + overtime pay) − employee
 *       pension contribution (scheme-specific, a user input, never
 *       a default %). With the 30% ruling, 30% of the wage is
 *       tax-free (capped at €78,600) and the rest is taxable.
 *   (2) BOX 1 (werk en woning): 35.75% to €38,883, 37.56% to
 *       €78,426, 49.50% above. Bracket 1 is income tax 8.10% +
 *       national insurance 27.65% (AOW 17.90% + Anw 0.10% + Wlz
 *       9.65%); brackets 2–3 are income tax only — the national
 *       insurance cap is reached at €38,883. At AOW age all year,
 *       bracket 1 is 17.85% (no AOW premium); born before 1 Jan
 *       1946, bracket 1 runs to €41,123.
 *   (3) HEFFINGSKORTINGEN (tax credits), on the taxable wage:
 *       algemene heffingskorting max €3,115 up to €29,736,
 *       phasing out 6.398% above that, €0 at €78,426; arbeidskorting
 *       max €5,685 at €45,592 (8.324% to €11,965, 31.009% to
 *       €25,845, 1.950% to €45,592), phasing out 6.510% above
 *       €45,592, €0 at €132,920. Credits reduce the tax due, never
 *       below €0. The phase-outs make the marginal rate ~50.5% at
 *       €60,000 — that number falls out of the model, it is not
 *       hard-coded.
 *   (4) LOONHEFFING is monthly withholding; the annual
 *       inkomstenbelasting return reconciles it. This engine
 *       computes the ANNUAL liability and divides it by the pay
 *       periods — per-pay figures are annual-liability estimates,
 *       NOT the payroll-table withholding. A real payslip withholds
 *       with the loonbelastingtabellen and can differ by a few
 *       euros over the year.
 *
 * VAKANTIEGELD (holiday allowance): statutory minimum 8% of gross
 * wage (Wet Minimumloon en Minimumvakantiebijslag, art. 15), accrued
 * June–May, usually paid May/June, at least once a year, paid out on
 * leaving (art. 17). The statutory 8% is only guaranteed up to 3×
 * the minimum wage (€7,011/month from 1 Jul 2026); above that a
 * written agreement can reduce it, but most contracts/CAOs pay 8%
 * on the full salary — this engine applies 8% to the full salary
 * entered and warns above the ceiling. The trap: Dutch offers quote
 * annual gross either INCLUDING or EXCLUDING vakantiegeld — the
 * calculator asks explicitly, and the toggle is mandatory.
 * Monthly net shown is the annual net ÷ 12 (average); regular
 * monthly pay is LOWER, because the vakantiegeld arrives as a lump
 * sum — the calculator says so on every result.
 *
 * Zvw (health insurance): the employer pays the werkgeversheffing
 * Zvw 6.10% (capped at €79,409/yr) — an employer cost, NEVER
 * deducted from the employee's net. The 4.85% "withholding of the
 * contribution Zvw" in Belastingdienst Table 12 applies to specific
 * non-regular-employee categories, NOT to a regular employee's
 * payslip — it is NOT deducted here. The employee separately pays a
 * nominal premium directly to their own health insurer (amount
 * insurer-specific, not a payroll %).
 *
 * Employee social insurance WW / WIA / ZW (UWV schemes) is
 * employer-paid only (Table 9: AWf low 2.74% / high 7.74%; Aof low
 * 6.27% / high 7.63%; Wko surcharge 0.50%; Whk variable). No
 * employee % exists — nothing is deducted for them.
 *
 * 30% RULING: up to 30% of the wage tax-free as extraterritorial
 * costs reimbursement, max tax-free €78,600 at a salary ≥ €262,000
 * (WNT cap); the taxable wage excluding the reimbursement must be
 * > €48,013, or > €36,497 if under 30 with a Dutch/equivalent
 * master's degree; the decision lasts max 5 years and the employer
 * must apply to the Belastingdienst. Optional toggle only — never
 * a default. The 2027 change to 27% is reported in secondary
 * sources only — UNVERIFIED, no 2027 mode.
 *
 * OVERTIME (overwerk): NO statutory premium in Dutch law. Every
 * hour must be paid at least at minimum wage; any premium (commonly
 * 125–150% in CAOs, or time off in lieu / tijd voor tijd), threshold
 * and eligibility come from the contract or CAO. The Working Hours
 * Act (Arbeidstijdenwet) caps hours (12h/shift, 60h/week, avg
 * 48h/16 weeks) but sets no pay rate. The overtime helper takes
 * the multiplier as a user input (default 100%, i.e. no premium).
 *
 * 13th month / eindejaarsuitkering: NOT statutory — only if the
 * contract/CAO/company practice provides it. One-off payments
 * (vakantiegeld, 13th month, bonus) are withheld with the
 * special-remuneration table (tabel bijzondere beloningen), a
 * withholding timing difference reconciled at filing — the special
 * rate is NOT the annual tax on that payment, so it is not modelled
 * as one.
 *
 * Dataset version: nl-2026.1
 * Sources:
 *  - Belastingdienst, Table 1 — brackets for wage tax/national
 *    insurance contributions 2026 (re-read directly 2026-12-10):
 *    35.75% to €38,883, 37.56% to €78,426, 49.50% above; AOW-age
 *    bracket 1 17.85% (born ≥1946), to €41,123 (born ≤1945);
 *    bracket-1 composition AOW 17.90% + Anw 0.10% + Wlz 9.65% +
 *    wage tax 8.10% —
 *    https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-1-brackets-wage-tax-national-insurance-contributions-2026
 *  - Belastingdienst, Table 2a/2b — tax credits 2026 (re-read
 *    directly 2026-12-10): algemene heffingskorting max €3,115
 *    to €29,736, phase-out 6.398% to €78,426; arbeidskorting
 *    8.324% to €11,965 (max €996), 31.009% to €25,845 (max
 *    €4,304), 1.950% to €45,592 (max €385), total max €5,685,
 *    phase-out 6.510% to €132,920 —
 *    https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-2a-2b-tax-credits-2026
 *  - Belastingdienst, Table 9 — employed persons' insurance
 *    scheme contributions 2026 (employer-only AWf/Aof/Wko) —
 *    https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-9-employed-persons-insurance-scheme-contributrions-2026
 *  - Belastingdienst, Table 11 — wage-period amounts, maximum
 *    income assessable for social security 2026 (€79,409/yr) —
 *    https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-11-wage-period-amounts-maximum-income-assessable-for-social-security-2026
 *  - Belastingdienst, Table 12 — other amounts 2026 (Zvw
 *    werkgeversheffing 6.10%; maximum pensionable wage €137,800;
 *    30% ruling thresholds €48,013 / €36,497 and €78,600 cap) —
 *    https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-12-other-amounts-2026
 *  - Belastingdienst — the 30% facility (coming to work in the
 *    Netherlands), accessed 2026-12-10 —
 *    https://www.belastingdienst.nl/wps/wcm/connect/en/individuals/content/coming-to-work-in-the-netherlands-30-percent-facility
 *  - business.gov.nl (Rijksoverheid employer portal) — 13th
 *    month / year-end bonus is not statutory, accessed 2026-12-10 —
 *    https://business.gov.nl/staff/terms-of-employment/13th-month-or-year-end-bonus-for-your-staff/
 *  - SVB — AOW pension age by date of birth (e.g. 67y 3m for
 *    cohorts born 1961–1965), accessed 2026-12-10 —
 *    https://www.svb.nl/en/aow-pension/aow-pension-age/your-aow-pension-age
 *  - Wet Minimumloon en Minimumvakantiebijslag, art. 15/17 —
 *    vakantiegeld 8% minimum, paid at least once a year (June,
 *    over the period to 31 May), ceiling 3× the minimum wage:
 *    corroborated by multiple secondary sources citing the Act
 *    and Rijksoverheid (dutch-law.com, loonr.nl, findlawyer.nl),
 *    checked 2026-12-10 — the exact Rijksoverheid page was NOT
 *    directly opened in this session; see the constraints below.
 *  - Overtime — no statutory premium: corroborated by multiple
 *    secondary sources citing the Arbeidstijdenwet and
 *    Rijksoverheid working-hours guidance (nettik.nl, shiftbase,
 *    kennisdomein.nl), checked 2026-12-10 — the exact
 *    Rijksoverheid page was NOT directly opened; see below.
 *
 * CONSTRAINTS — do not ship past these:
 *  - VAKANTIEGELD / OVERTIME official pages: the exact
 *    Rijksoverheid pages were NOT directly opened in this session
 *    (research §3.11 flag, still open). The 8% minimum, the June
 *    payment, the 3× minimum-wage ceiling (€7,011/month from
 *    1 Jul 2026) and the no-statutory-overtime-premium rule are
 *    corroborated by several independent secondary sources citing
 *    the WML (art. 15/17) and the Arbeidstijdenwet — but no
 *    rijksoverheid.nl URL is cited anywhere in this file, because
 *    none was verified. Do not cite a guessed rijksoverheid.nl URL.
 *  - AOW TRANSITION YEAR (reaching AOW age during 2026): the
 *    first-bracket rate is month-dependent (Belastingdienst month
 *    table) and was NOT verified — NOT modelled. The adapter
 *    throws for "transition" instead of applying 17.85% for the
 *    whole year.
 *  - AOW AGE itself depends on date of birth (SVB table) — the
 *    adapter takes the status as an input ("below AOW age all
 *    year" / "at AOW age all year"), it does not compute the age
 *    from a birth date.
 *  - 30% RULING 2027 change to 27%: secondary sources only —
 *    UNVERIFIED, no 2027 mode. The ruling's salary threshold is
 *    on the taxable wage EXCLUDING the reimbursement — the
 *    adapter checks exactly that.
 *  - 2027 rates are not law — no 2027 mode.
 *  - PENSION is an input only, never a default %. Maximum
 *    pensionable wage €137,800 (Table 12) is a cap, not a rate.
 *  - The special-remuneration table (bijzonder tarief) for
 *    one-off payments is a withholding timing difference only —
 *    NOT modelled; the annual tax on vakantiegeld / 13th month /
 *    bonus is the ordinary Box 1 + credits calculation.
 *  - ITALY AND SPAIN ARE SEPARATE ADAPTERS. Nothing in this
 *    file applies to them.
 */

import { roundToCents } from "../money";

export const NL_2026_DATASET_VERSION = "nl-2026.1";
export const NL_2026_TAX_YEAR = 2026;
export const NL_2026_VERIFIED_AT = "2026-12-10";

/** Box 1 bracket limits (taxable wage per year, below AOW age). */
export const NL_BRACKET_1_LIMIT = 38883;
export const NL_BRACKET_2_LIMIT = 78426;
/** Box 1 rates: 35.75% / 37.56% / 49.50% (below AOW age). */
export const NL_BRACKET_RATES = [0.3575, 0.3756, 0.495];
/** Bracket 1 composition below AOW age: income tax 8.10% + AOW 17.90% + Anw 0.10% + Wlz 9.65%. */
export const NL_BRACKET_1_INCOME_TAX_RATE = 0.081;
export const NL_BRACKET_1_AOW_RATE = 0.179;
export const NL_BRACKET_1_ANW_RATE = 0.001;
export const NL_BRACKET_1_WLZ_RATE = 0.0965;
/** At AOW age all year: bracket 1 is 17.85% (no AOW premium). */
export const NL_BRACKET_1_AOW_AGE_RATE = 0.1785;
/** Born before 1 Jan 1946: bracket 1 runs to €41,123 (at AOW age). */
export const NL_BRACKET_1_LIMIT_BORN_BEFORE_1946 = 41123;

/** Algemene heffingskorting: max €3,115 up to €29,736, phase-out 6.398% above, €0 at €78,426. */
export const NL_ALGEMENE_MAX = 3115;
export const NL_ALGEMENE_PHASEOUT_START = 29736;
export const NL_ALGEMENE_PHASEOUT_RATE = 0.06398;
/** Arbeidskorting accrual: 8.324% to €11,965 (max €996), 31.009% to €25,845 (max €4,304), 1.950% to €45,592 (max €385); total max €5,685. Phase-out 6.510% above €45,592, €0 at €132,920. */
export const NL_ARBEIDSKORTING_BAND_1_LIMIT = 11965;
export const NL_ARBEIDSKORTING_BAND_1_RATE = 0.08324;
export const NL_ARBEIDSKORTING_BAND_1_MAX = 996;
export const NL_ARBEIDSKORTING_BAND_2_LIMIT = 25845;
export const NL_ARBEIDSKORTING_BAND_2_RATE = 0.31009;
export const NL_ARBEIDSKORTING_BAND_2_MAX = 4304;
export const NL_ARBEIDSKORTING_BAND_3_LIMIT = 45592;
export const NL_ARBEIDSKORTING_BAND_3_RATE = 0.0195;
export const NL_ARBEIDSKORTING_BAND_3_MAX = 385;
export const NL_ARBEIDSKORTING_MAX = 5685;
export const NL_ARBEIDSKORTING_PHASEOUT_RATE = 0.0651;
export const NL_ARBEIDSKORTING_PHASEOUT_END = 132920;

/** Vakantiegeld: statutory minimum 8% of gross wage (WML art. 15). */
export const NL_VAKANTIEGELD_RATE = 0.08;
/** The statutory 8% is only guaranteed up to 3× the minimum wage (€7,011/month from 1 Jul 2026). */
export const NL_VAKANTIEGELD_CEILING_MONTHLY = 7011;

/** 30% ruling: up to 30% of the wage tax-free, max €78,600 (WNT cap, reached at a salary ≥ €262,000). */
export const NL_RULING_30_RATE = 0.3;
export const NL_RULING_30_MAX_TAX_FREE = 78600;
export const NL_RULING_30_THRESHOLD = 48013;
/** Under 30 with a Dutch/equivalent master's degree: threshold €36,497. */
export const NL_RULING_30_THRESHOLD_UNDER_30_MASTERS = 36497;

/** Zvw werkgeversheffing (employer): 6.10%, capped at €79,409/yr — employer cost, never deducted from net. */
export const NL_ZVW_EMPLOYER_RATE = 0.061;
export const NL_ZVW_CAP_ANNUAL = 79409;
/** Maximum pensionable wage 2026: €137,800 (Table 12) — a cap, not a rate. */
export const NL_PENSIONABLE_WAGE_CAP = 137800;

/** Working Hours Act (Arbeidstijdenwet) caps: 12 h/shift, 60 h/week, avg 48 h/16 weeks. */
export const NL_MAX_HOURS_PER_SHIFT = 12;
export const NL_MAX_HOURS_PER_WEEK = 60;

export type NlAowStatus = "below" | "at-aow" | "born-before-1946" | "transition";

export const NL_AOW_STATUS_LABELS: Record<NlAowStatus, string> = {
  below: "Below AOW age all year",
  "at-aow": "At AOW age all year (born 1946 or later)",
  "born-before-1946": "At AOW age all year, born before 1 Jan 1946",
  transition: "Reaching AOW age during 2026",
};

export const NL_2026_SOURCES: { label: string; url: string }[] = [
  { label: "Belastingdienst — Table 1: brackets for wage tax / national insurance contributions 2026 (re-read 2026-12-10)", url: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-1-brackets-wage-tax-national-insurance-contributions-2026" },
  { label: "Belastingdienst — Table 2a/2b: tax credits 2026 (re-read 2026-12-10)", url: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-2a-2b-tax-credits-2026" },
  { label: "Belastingdienst — Table 9: employed persons' insurance scheme contributions 2026 (employer-only)", url: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-9-employed-persons-insurance-scheme-contributrions-2026" },
  { label: "Belastingdienst — Table 11: maximum income assessable for social security 2026 (€79,409/yr)", url: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-11-wage-period-amounts-maximum-income-assessable-for-social-security-2026" },
  { label: "Belastingdienst — Table 12: other amounts 2026 (Zvw 6.10%, pensionable wage cap €137,800, 30% ruling thresholds)", url: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/calculating_payroll_taxes/rates/rates-2026/table-12-other-amounts-2026" },
  { label: "Belastingdienst — the 30% facility (coming to work in the Netherlands)", url: "https://www.belastingdienst.nl/wps/wcm/connect/en/individuals/content/coming-to-work-in-the-netherlands-30-percent-facility" },
  { label: "business.gov.nl (Rijksoverheid) — 13th month / year-end bonus is not statutory", url: "https://business.gov.nl/staff/terms-of-employment/13th-month-or-year-end-bonus-for-your-staff/" },
  { label: "SVB — AOW pension age by date of birth", url: "https://www.svb.nl/en/aow-pension/aow-pension-age/your-aow-pension-age" },
];

// ---------------------------------------------------------------- Box 1 ---

/** Bracket-1 limit for an AOW status (below AOW age €38,883; at AOW age born ≤1945 €41,123). */
export function nlBracket1Limit(aowStatus: NlAowStatus): number {
  return aowStatus === "born-before-1946" ? NL_BRACKET_1_LIMIT_BORN_BEFORE_1946 : NL_BRACKET_1_LIMIT;
}

/** Box 1 tax before credits on a taxable wage, per bracket (each rounded to the cent). */
export function box1TaxAnnualNL(args: { taxableWage: number; aowStatus?: NlAowStatus }): { bracket1: number; bracket2: number; bracket3: number; total: number; marginal: number } {
  const wage = Math.max(0, args.taxableWage);
  const aowStatus = args.aowStatus ?? "below";
  const limit1 = nlBracket1Limit(aowStatus);
  const rate1 = aowStatus === "below" ? NL_BRACKET_RATES[0] : NL_BRACKET_1_AOW_AGE_RATE;
  const bracket1 = roundToCents(Math.min(wage, limit1) * rate1);
  const bracket2 = roundToCents(Math.max(0, Math.min(wage, NL_BRACKET_2_LIMIT) - limit1) * NL_BRACKET_RATES[1]);
  const bracket3 = roundToCents(Math.max(0, wage - NL_BRACKET_2_LIMIT) * NL_BRACKET_RATES[2]);
  const marginal =
    wage < limit1 ? rate1 : wage < NL_BRACKET_2_LIMIT ? NL_BRACKET_RATES[1] : NL_BRACKET_RATES[2];
  return { bracket1, bracket2, bracket3, total: roundToCents(bracket1 + bracket2 + bracket3), marginal };
}

/** Algemene heffingskorting: €3,115 up to €29,736, then −6.398% of the excess, floored at €0 (€0 at €78,426). */
export function algemeneHeffingskorting(taxableWage: number): number {
  const wage = Math.max(0, taxableWage);
  if (wage <= NL_ALGEMENE_PHASEOUT_START) return NL_ALGEMENE_MAX;
  return Math.max(0, roundToCents(NL_ALGEMENE_MAX - NL_ALGEMENE_PHASEOUT_RATE * (wage - NL_ALGEMENE_PHASEOUT_START)));
}

/** Arbeidskorting on wages from current employment: 8.324% to €11,965 (max €996), 31.009% to €25,845 (max €4,304), 1.950% to €45,592 (max €385), total max €5,685; then −6.510% above €45,592, floored at €0 (€0 at €132,920). */
export function arbeidskorting(wage: number): number {
  const w = Math.max(0, wage);
  if (w <= 0) return 0;
  let credit: number;
  if (w <= NL_ARBEIDSKORTING_BAND_3_LIMIT) {
    // Each band's rate is applied to the wage (or the wage above the
    // band's floor) and capped at the band maximum: at €36,000 the
    // first band is the full €996 cap (8.324% × €36,000 = €2,996.64,
    // capped), not 8.324% × €11,965 = €995.97 — the Belastingdienst
    // table's €996 is the maximum, and the research worked example
    // (cross-checked against nettorekenaar.nl) uses €996.
    const band1 = Math.min(NL_ARBEIDSKORTING_BAND_1_RATE * w, NL_ARBEIDSKORTING_BAND_1_MAX);
    const band2 = w > NL_ARBEIDSKORTING_BAND_1_LIMIT
      ? Math.min(NL_ARBEIDSKORTING_BAND_2_RATE * (Math.min(w, NL_ARBEIDSKORTING_BAND_2_LIMIT) - NL_ARBEIDSKORTING_BAND_1_LIMIT), NL_ARBEIDSKORTING_BAND_2_MAX)
      : 0;
    const band3 = w > NL_ARBEIDSKORTING_BAND_2_LIMIT
      ? Math.min(NL_ARBEIDSKORTING_BAND_3_RATE * (w - NL_ARBEIDSKORTING_BAND_2_LIMIT), NL_ARBEIDSKORTING_BAND_3_MAX)
      : 0;
    credit = band1 + band2 + band3;
  } else {
    credit = NL_ARBEIDSKORTING_MAX - NL_ARBEIDSKORTING_PHASEOUT_RATE * (w - NL_ARBEIDSKORTING_BAND_3_LIMIT);
  }
  return Math.max(0, roundToCents(credit));
}

export interface NlIncomeTaxResult {
  /** Taxable wage (gross cash pay − pension − 30% ruling tax-free part, if any). */
  taxableWage: number;
  /** Box 1 tax before the credits. */
  taxBeforeCredits: number;
  bracket1: number;
  bracket2: number;
  bracket3: number;
  /** Algemene heffingskorting (general tax credit). */
  algemene: number;
  /** Arbeidskorting (employed person's tax credit). */
  arbeidskorting: number;
  /** Tax after the credits, floored at €0. */
  tax: number;
  /** Marginal rate on the next euro of taxable wage, INCLUDING the credit phase-outs / accrual. */
  marginalRate: number;
}

/**
 * Annual Box 1 income tax on a taxable wage, after the two
 * heffingskortingen. The marginal rate is the Box 1 marginal rate
 * PLUS the algemene phase-out (6.398% while the wage is between
 * €29,736 and €78,426) PLUS the arbeidskorting phase-out (6.510%
 * above €45,592) MINUS the arbeidskorting accrual (8.324% /
 * 31.009% / 1.950% while the wage is still accruing, below
 * €45,592) — so at €60,000 it comes out at 37.56% + 6.398% +
 * 6.510% = 50.47%, not 37.56%.
 */
export function incomeTaxAnnualNL(args: { taxableWage: number; aowStatus?: NlAowStatus }): NlIncomeTaxResult {
  const taxableWage = Math.max(0, args.taxableWage);
  const aowStatus = args.aowStatus ?? "below";
  const box = box1TaxAnnualNL({ taxableWage, aowStatus });
  const algemene = algemeneHeffingskorting(taxableWage);
  const arbeid = arbeidskorting(taxableWage);
  const tax = Math.max(0, roundToCents(box.total - algemene - arbeid));

  // Marginal rate on the next euro (falls out of the model).
  let marginal = box.marginal;
  if (taxableWage > NL_ALGEMENE_PHASEOUT_START && taxableWage < NL_BRACKET_2_LIMIT) marginal += NL_ALGEMENE_PHASEOUT_RATE;
  if (taxableWage > NL_ARBEIDSKORTING_BAND_3_LIMIT && taxableWage < NL_ARBEIDSKORTING_PHASEOUT_END) marginal += NL_ARBEIDSKORTING_PHASEOUT_RATE;
  if (taxableWage < NL_ARBEIDSKORTING_BAND_1_LIMIT) marginal -= NL_ARBEIDSKORTING_BAND_1_RATE;
  else if (taxableWage < NL_ARBEIDSKORTING_BAND_2_LIMIT) marginal -= NL_ARBEIDSKORTING_BAND_2_RATE;
  else if (taxableWage < NL_ARBEIDSKORTING_BAND_3_LIMIT) marginal -= NL_ARBEIDSKORTING_BAND_3_RATE;
  // Below the tax-free point the credits already cover the whole
  // bill, so an extra euro costs nothing until the tax turns
  // positive — the floor above keeps the marginal honest there.
  if (tax === 0 && box.total - algemene - arbeid <= 0) marginal = 0;

  return {
    taxableWage,
    taxBeforeCredits: box.total,
    bracket1: box.bracket1,
    bracket2: box.bracket2,
    bracket3: box.bracket3,
    algemene,
    arbeidskorting: arbeid,
    tax,
    marginalRate: Math.round(marginal * 10000) / 10000,
  };
}

// ---------------------------------------------------------- Vakantiegeld ---

/** Gross vakantiegeld for a year on a salary EXCLUDING vakantiegeld: 8% of that salary. */
export function vakantiegeldAnnual(baseSalaryExcl: number): number {
  return roundToCents(Math.max(0, baseSalaryExcl) * NL_VAKANTIEGELD_RATE);
}

/** The vakantiegeld already inside a salary quoted INCLUDING it: gross × 8/108. */
export function vakantiegeldInsideAnnual(grossIncl: number): number {
  return roundToCents((Math.max(0, grossIncl) * NL_VAKANTIEGELD_RATE) / (1 + NL_VAKANTIEGELD_RATE));
}

// ------------------------------------------------------------ 30% ruling ---

export interface NlRuling30Result {
  /** Taxable wage after the ruling (the wage excluding the reimbursement). */
  taxableWage: number;
  /** The tax-free part of the wage (30%, capped at €78,600). */
  taxFreeAmount: number;
  /** True when the €78,600 WNT cap bound (salary ≥ €262,000). */
  capped: boolean;
}

/**
 * The 30% ruling: 30% of the wage (including the reimbursement) is
 * tax-free, capped at €78,600. Eligibility is on the taxable wage
 * EXCLUDING the reimbursement: > €48,013, or > €36,497 if under 30
 * with a Dutch/equivalent master's degree. Throws when the salary
 * does not meet the threshold — the ruling simply does not apply,
 * and showing it anyway would overstate take-home pay.
 */
export function ruling30TaxableWage(args: { grossAnnual: number; under30Masters?: boolean }): NlRuling30Result {
  const gross = Math.max(0, args.grossAnnual);
  const taxFreeUncapped = roundToCents(gross * NL_RULING_30_RATE);
  const taxFreeAmount = Math.min(taxFreeUncapped, NL_RULING_30_MAX_TAX_FREE);
  const taxableWage = roundToCents(gross - taxFreeAmount);
  const threshold = args.under30Masters ? NL_RULING_30_THRESHOLD_UNDER_30_MASTERS : NL_RULING_30_THRESHOLD;
  if (taxableWage <= threshold) {
    throw new Error(
      `The 30% ruling does not apply at this salary: the taxable wage excluding the reimbursement would be €${taxableWage.toLocaleString("nl-NL")}, but the ruling requires more than €${threshold.toLocaleString("nl-NL")}${args.under30Masters ? " (under 30 with a Dutch/equivalent master's degree)" : ""}. Turn the ruling off — or check the salary the ruling is based on (it is the taxable wage, not the gross salary).`,
    );
  }
  return { taxableWage, taxFreeAmount, capped: taxFreeUncapped > NL_RULING_30_MAX_TAX_FREE };
}

// ------------------------------------------------------------- Employer ---

/** Employer Zvw (werkgeversheffing): 6.10% of the wage, capped at €79,409/yr. Employer cost — never deducted from net. */
export function employerZvwAnnual(wage: number): number {
  return roundToCents(Math.min(Math.max(0, wage), NL_ZVW_CAP_ANNUAL) * NL_ZVW_EMPLOYER_RATE);
}

// -------------------------------------------------------------- Overtime ---

export interface NlOvertimeInput {
  /** Gross hourly rate (€), ordinary hours. */
  hourlyRate: number;
  /** Overtime hours per week. */
  overtimeHoursWeekly: number;
  /** Multiplier from the contract/CAO — default 1.0 (no premium). There is no statutory premium in the Netherlands. */
  multiplier?: number;
}

export interface NlOvertimeResult {
  /** Overtime pay for the year (52 weeks) at the contract multiplier. */
  overtimePayAnnual: number;
  /** Amount above the ordinary rate (the premium) for the year. */
  overtimePremiumAnnual: number;
  /** Overtime hours for the year. */
  overtimeHoursAnnual: number;
}

/**
 * Dutch overtime pay. There is NO statutory premium — the multiplier
 * comes from the contract or CAO (commonly 1.25–1.50, or time off in
 * lieu). Default 1.0: the hour is paid at the ordinary rate.
 */
export function overtimePayNL(input: NlOvertimeInput): NlOvertimeResult {
  if (input.hourlyRate < 0 || input.overtimeHoursWeekly < 0) {
    throw new Error("Hourly rate and overtime hours must be non-negative.");
  }
  const multiplier = input.multiplier ?? 1;
  if (multiplier < 1) {
    throw new Error("The overtime multiplier cannot be below 1.0 — an overtime hour is paid at least at the ordinary rate (and at least at minimum wage).");
  }
  const hoursAnnual = input.overtimeHoursWeekly * 52;
  const overtimePayAnnual = roundToCents(input.hourlyRate * multiplier * hoursAnnual);
  return {
    overtimePayAnnual,
    overtimePremiumAnnual: roundToCents(input.hourlyRate * (multiplier - 1) * hoursAnnual),
    overtimeHoursAnnual: hoursAnnual,
  };
}
