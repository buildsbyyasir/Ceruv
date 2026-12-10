/**
 * US state paycheck engines — Tier A states, tax year 2026.
 *
 * States: California (#42), Michigan (#21), Maryland (#22), Missouri (#25),
 * Oklahoma (#30). Dataset version: us-states-b-2026.1. Verified 2026-12-10.
 *
 * FEDERAL figures are imported from ./us-2026 (already verified: standard
 * deductions $16,100/$32,200/$24,150, SS wage base $184,500) — they are NOT
 * duplicated here. Each state function returns BOTH the annual federal
 * income-tax LIABILITY and the per-paycheck federal WITHHOLDING (IRS Pub.
 * 15-T Worksheet 1A, Percentage Method), kept separate and labelled, plus
 * the state tax, FICA, net pay, breakdown lines and warnings.
 *
 * MONEY RULES (same as the rest of the repo): every annual line is rounded
 * half-up to the cent at the line level; per-paycheck lines are annual ÷
 * pay periods, rounded half-up to the cent. Net per paycheck is computed
 * from the rounded per-paycheck lines (gross per paycheck minus the sum of
 * the per-paycheck lines), so the displayed lines always add up exactly;
 * that can differ by $0.01 from net-annual ÷ periods — a documented
 * rounding drift, not an error.
 *
 * ADDITIONAL MEDICARE: two different thresholds are kept apart.
 *  - Liability: 0.9% on wages over $200,000 (single/HoH), $250,000 (MFJ),
 *    $125,000 (MFS) — verified by verification 03 (IRS Q&A + Pub. 505).
 *  - Withholding: the employer withholds 0.9% once wages pass $200,000 in
 *    the year, regardless of filing status (IRS Topic 751 / Pub. 15 §9).
 * The annual-liability model uses the liability thresholds; the withholding
 * view uses the $200,000 trigger. `ficaAnnual` from us-2026 is NOT used for
 * the Additional Medicare line because it applies the withholding trigger.
 *
 * PRE-TAX DEDUCTIONS: the single `preTaxAnnual` input is treated as a
 * 401(k)-type elective deferral — it reduces federal and state income-tax
 * wages but does NOT reduce Social Security/Medicare wages (the same
 * convention as `preTax401kAnnual` in ./engine). This matches the verified
 * Missouri Vector B (401(k) $200/paycheck reduces income-tax wages only).
 * Section 125 health premiums would also reduce FICA wages; v1 does not
 * model that distinction and says so on the page.
 *
 * VERIFICATION LABELS used in this file:
 *  - VERIFIED: read directly on the official source page, 2026-12-10.
 *  - CORROBORATED: official page could not be fetched (exact error in the
 *    verification files); figure agrees across multiple independent sources
 *    citing the same named official document. A direct re-read is still
 *    owed before publication; the UI labels these lines as corroborated.
 *  - UNVERIFIED: no usable source — never shipped as a number.
 *
 * Sources (full URLs in each state's dataset const below):
 *  - CA: FTB 2026 Tax Rate Schedules (Form 540); FTB indexing memo Sep 2026;
 *    EDD DE 3395 Rev. 69 (SDI 1.3%); EDD 2026 Method B schedules (26methb.pdf,
 *    read directly, all 10 pp.); EDD DE 44 Rev. 52 (bonus 10.23% / other
 *    supplemental 6.6% — official-PDF excerpt, full-PDF re-read still owed).
 *    FTB Tax Table ≤ $100,000 is UNVERIFIED — every CA result at/below
 *    $100,000 of CA taxable income carries the mandatory footnote.
 *  - MI: flat 4.25% VERIFIED (Treasury letter 15 Apr 2026, MCL 206.51);
 *    $5,900 exemption CORROBORATED (Treasury Form 446 Rev. 02-26,
 *    michigan.gov HTTP 403); Detroit 2.4%/1.2% VERIFIED (U-M Finance form
 *    2/16/2026); Grand Rapids 1.5%/0.75% VERIFIED (same form); Detroit
 *    $600 exemption CORROBORATED (Form 5469, michigan.gov HTTP 403).
 *  - MD: Comptroller Withholding Tax Facts Jan–Dec 2026 (COM RAD 098) and
 *    2026 Payment Voucher Worksheet — schedules I/II, standard deduction
 *    $3,350/$6,700, exemption $3,200 + phase-out, all 24 county rates
 *    VERIFIED (direct read). MD withholding tables/formula UNVERIFIED —
 *    the state line is the annualised return schedule, labelled as such;
 *    the 4.75% withholding floor is noted, not applied to the liability.
 *  - MO: DOR 2026 Withholding Tax Formula PDF (direct read) — graduated
 *    table (DOR rounded-bracket base $263 + 4.7% over $9,436), standard
 *    deduction $16,100/$32,200/$24,150, whole-dollar per-paycheck rounding,
 *    supplemental flat 4.7%. St. Louis + Kansas City earnings tax 1.0%
 *    each VERIFIED (City of St. Louis Comptroller page). MO-1040 annual
 *    table NOT separately verified — the DOR withholding formula is used
 *    and labelled as withholding.
 *  - OK: HB 2764 rates 0%/2.5%/3.5%/4.5% CORROBORATED (OTC 2025
 *    Legislative Update, direct open failed 429); standard deduction
 *    $6,350/$9,350/$12,700 and $1,000 exemption CORROBORATED (Form 511
 *    packet as cited); OW-2 Table 7 withholding CORROBORATED (Packet OW-2
 *    Rev. 11-2025, eff. 1 Jan 2026; $1,000/allowance; whole-dollar
 *    per-period rounding). No local income tax: NOT directly verified —
 *    no local-tax line is shown and the page says so.
 */

import {
  ADDITIONAL_MEDICARE_LIABILITY_THRESHOLDS,
  ADDITIONAL_MEDICARE_RATE,
  annualFederalLiability,
  federalWithholding,
  FILING_STATUS_LABELS,
  MEDICARE_RATE,
  SS_RATE,
  SS_WAGE_BASE_2026,
  type BracketRow,
  type FilingStatus,
} from "./us-2026";
import { mulRate, PERIODS_PER_YEAR, perPeriod, roundToCents, type Frequency } from "../money";
import type { PaycheckLineItem } from "./engine";

export const US_STATES_B_DATASET_VERSION = "us-states-b-2026.1";
export const US_STATES_B_TAX_YEAR = 2026;
export const US_STATES_B_VERIFIED_AT = "2026-12-10";

/** One progressive-tax row with the published cumulative base tax. */
export interface ScheduleRow {
  /** Lower bound of the band (taxable income over this amount). */
  lower: number;
  /** Upper bound of the band (Infinity for the top band). */
  upper: number;
  /** Cumulative tax at `lower`, as published. */
  base: number;
  rate: number;
}

/** Progressive tax through a schedule table (base + rate × excess). */
export function scheduleTax(taxableIncome: number, rows: ScheduleRow[]): number {
  if (taxableIncome <= 0) return 0;
  for (const row of rows) {
    if (taxableIncome > row.lower && taxableIncome <= row.upper) {
      return roundToCents(row.base + (taxableIncome - row.lower) * row.rate);
    }
  }
  const last = rows[rows.length - 1];
  return roundToCents(last.base + (taxableIncome - last.lower) * last.rate);
}

/** Marginal (top) rate on the next dollar of taxable income. */
export function scheduleMarginalRate(taxableIncome: number, rows: ScheduleRow[]): number {
  if (taxableIncome < 0) return rows[0].rate;
  for (const row of rows) {
    if (taxableIncome < row.upper) return row.rate;
  }
  return rows[rows.length - 1].rate;
}

/** Progressive tax through a plain BracketRow table (no published bases). */
export function bracketTax(taxableIncome: number, brackets: BracketRow[]): number {
  if (taxableIncome <= 0) return 0;
  let tax = 0;
  let lower = 0;
  for (const row of brackets) {
    if (taxableIncome <= lower) break;
    tax += (Math.min(taxableIncome, row.upTo) - lower) * row.rate;
    lower = row.upTo;
  }
  return roundToCents(tax);
}

export interface StatePaycheckInput {
  /** Annual gross wages (salary, or annualised hourly pay) before deductions. */
  grossAnnual: number;
  status: FilingStatus;
  frequency: Frequency;
  /** 401(k)-type pre-tax deductions, annual. Reduces income-tax wages, NOT FICA wages. */
  preTaxAnnual?: number;
  /** Post-tax deductions, annual. Reduce take-home only, never taxable wages. */
  postTaxAnnual?: number;
  /** Number of dependents claimed (for per-dependent credits/exemptions). */
  dependents?: number;
}

export interface ExtraLine {
  label: string;
  amountAnnual: number;
  amountPerPeriod: number;
  note?: string;
}

export interface StatePaycheckResult {
  grossAnnual: number;
  grossPerPeriod: number;
  periods: number;
  /** Annual federal income-tax LIABILITY (brackets on taxable income). */
  federalLiabilityAnnual: number;
  federalLiabilityPerPeriod: number;
  /** Annual federal WITHHOLDING (IRS Pub. 15-T Worksheet 1A, Percentage Method). */
  federalWithholdingAnnual: number;
  federalWithholdingPerPeriod: number;
  /** State income tax (annual-liability model unless the label says withholding). */
  stateTaxAnnual: number;
  stateTaxPerPeriod: number;
  stateTaxLabel: string;
  /** State WITHHOLDING where the state publishes a withholding method (null = same as state tax line). */
  stateWithholdingAnnual: number | null;
  stateWithholdingPerPeriod: number | null;
  stateWithholdingLabel: string | null;
  socialSecurityAnnual: number;
  socialSecurityPerPeriod: number;
  medicareAnnual: number;
  medicarePerPeriod: number;
  /** Additional Medicare Tax on the ANNUAL-LIABILITY thresholds (status-specific). */
  additionalMedicareAnnual: number;
  additionalMedicarePerPeriod: number;
  /** Additional Medicare Tax as WITHHELD (0.9% over $200,000 regardless of status). */
  additionalMedicareWithheldAnnual: number;
  extraLines: ExtraLine[];
  preTaxAnnual: number;
  postTaxAnnual: number;
  netAnnual: number;
  netPerPeriod: number;
  marginalFederalRate: number;
  marginalStateRate: number;
  effectiveRate: number;
  warnings: string[];
  lines: PaycheckLineItem[];
  datasetVersion: string;
  verifiedAt: string;
  taxYear: number;
  sources: { label: string; url: string }[];
}

interface BuiltCommon {
  grossAnnual: number;
  periods: number;
  grossPerPeriod: number;
  incomeTaxWages: number; // gross − pre-tax (401k-type)
  ficaWages: number; // gross (401k does not reduce FICA wages)
  preTaxAnnual: number;
  postTaxAnnual: number;
  fedLiability: ReturnType<typeof annualFederalLiability>;
  fedWithholding: ReturnType<typeof federalWithholding>;
  socialSecurity: number;
  medicare: number;
  additionalMedicareLiability: number;
  additionalMedicareWithheld: number;
}

function buildCommon(input: StatePaycheckInput): BuiltCommon {
  const periods = PERIODS_PER_YEAR[input.frequency];
  const grossAnnual = roundToCents(Math.max(0, input.grossAnnual));
  const preTaxAnnual = roundToCents(Math.min(Math.max(0, input.preTaxAnnual ?? 0), grossAnnual));
  const postTaxAnnual = roundToCents(Math.max(0, input.postTaxAnnual ?? 0));
  const incomeTaxWages = roundToCents(grossAnnual - preTaxAnnual);
  const ficaWages = grossAnnual;
  const fedLiability = annualFederalLiability({ grossAnnual: incomeTaxWages, status: input.status });
  const fedWithholding = federalWithholding({
    annualTaxableWages: incomeTaxWages,
    status: input.status,
    frequency: input.frequency,
  });
  const socialSecurity = mulRate(Math.min(ficaWages, SS_WAGE_BASE_2026), SS_RATE);
  const medicare = mulRate(ficaWages, MEDICARE_RATE);
  const additionalMedicareLiability = mulRate(
    Math.max(0, ficaWages - ADDITIONAL_MEDICARE_LIABILITY_THRESHOLDS[input.status]),
    ADDITIONAL_MEDICARE_RATE,
  );
  const additionalMedicareWithheld = mulRate(Math.max(0, ficaWages - 200000), ADDITIONAL_MEDICARE_RATE);
  return {
    grossAnnual,
    periods,
    grossPerPeriod: perPeriod(grossAnnual, input.frequency),
    incomeTaxWages,
    ficaWages,
    preTaxAnnual,
    postTaxAnnual,
    fedLiability,
    fedWithholding,
    socialSecurity,
    medicare,
    additionalMedicareLiability,
    additionalMedicareWithheld,
  };
}

function finishResult(args: {
  input: StatePaycheckInput;
  common: BuiltCommon;
  stateTaxAnnual: number;
  stateTaxPerPeriod: number;
  stateTaxLabel: string;
  stateWithholdingAnnual: number | null;
  stateWithholdingPerPeriod: number | null;
  stateWithholdingLabel: string | null;
  extraLines: ExtraLine[];
  marginalStateRate: number;
  warnings: string[];
  sources: { label: string; url: string }[];
}): StatePaycheckResult {
  const { input, common } = args;
  const federalLiabilityPerPeriod = perPeriod(common.fedLiability.liability, input.frequency);
  const federalWithholdingPerPeriod = perPeriod(common.fedWithholding.annualWithholding, input.frequency);
  const ssPerPeriod = perPeriod(common.socialSecurity, input.frequency);
  const medPerPeriod = perPeriod(common.medicare, input.frequency);
  const addlPerPeriod = perPeriod(common.additionalMedicareLiability, input.frequency);
  const preTaxPerPeriod = perPeriod(common.preTaxAnnual, input.frequency);
  const postTaxPerPeriod = perPeriod(common.postTaxAnnual, input.frequency);

  const lines: PaycheckLineItem[] = [
    { label: "Gross pay", amountAnnual: common.grossAnnual, amountPerPeriod: common.grossPerPeriod, kind: "gross" },
    {
      label: "Federal income tax (annual liability)",
      amountAnnual: common.fedLiability.liability,
      amountPerPeriod: federalLiabilityPerPeriod,
      kind: "tax",
      note: "2026 brackets on taxable income after the standard deduction, divided by pay periods. This is your annual tax estimate — not the amount your employer withholds (see the withholding box below).",
    },
    {
      label: args.stateTaxLabel,
      amountAnnual: args.stateTaxAnnual,
      amountPerPeriod: args.stateTaxPerPeriod,
      kind: "tax",
    },
    {
      label: "Social Security (6.2% up to $184,500)",
      amountAnnual: common.socialSecurity,
      amountPerPeriod: ssPerPeriod,
      kind: "tax",
      note: common.ficaWages >= SS_WAGE_BASE_2026 ? "Wage-base cap reached — Social Security stops at $184,500 of wages for the year." : undefined,
    },
    {
      label: "Medicare (1.45% of all wages)",
      amountAnnual: common.medicare,
      amountPerPeriod: medPerPeriod,
      kind: "tax",
    },
  ];
  if (common.additionalMedicareLiability > 0) {
    lines.push({
      label: "Additional Medicare Tax (0.9%)",
      amountAnnual: common.additionalMedicareLiability,
      amountPerPeriod: addlPerPeriod,
      kind: "tax",
      note: `Applies to wages over the ${FILING_STATUS_LABELS[input.status]} liability threshold of $${ADDITIONAL_MEDICARE_LIABILITY_THRESHOLDS[input.status].toLocaleString("en-US")}. Your employer withholds it once wages pass $200,000, regardless of filing status.`,
    });
  }
  for (const e of args.extraLines) {
    lines.push({ label: e.label, amountAnnual: e.amountAnnual, amountPerPeriod: e.amountPerPeriod, kind: "tax", note: e.note });
  }
  if (common.preTaxAnnual > 0) {
    lines.push({
      label: "Pre-tax deductions (401(k)-type)",
      amountAnnual: common.preTaxAnnual,
      amountPerPeriod: preTaxPerPeriod,
      kind: "deduction",
      note: "Reduces income-tax wages. Still subject to Social Security and Medicare.",
    });
  }
  if (common.postTaxAnnual > 0) {
    lines.push({
      label: "Post-tax deductions",
      amountAnnual: common.postTaxAnnual,
      amountPerPeriod: postTaxPerPeriod,
      kind: "deduction",
      note: "Reduce take-home only — they do not lower taxable wages.",
    });
  }

  const totalAnnualDeductions =
    common.fedLiability.liability +
    args.stateTaxAnnual +
    common.socialSecurity +
    common.medicare +
    common.additionalMedicareLiability +
    args.extraLines.reduce((s, e) => s + e.amountAnnual, 0) +
    common.preTaxAnnual +
    common.postTaxAnnual;
  const netAnnual = roundToCents(common.grossAnnual - totalAnnualDeductions);
  const totalPerPeriodDeductions =
    federalLiabilityPerPeriod +
    args.stateTaxPerPeriod +
    ssPerPeriod +
    medPerPeriod +
    addlPerPeriod +
    args.extraLines.reduce((s, e) => s + e.amountPerPeriod, 0) +
    preTaxPerPeriod +
    postTaxPerPeriod;
  const netPerPeriod = roundToCents(common.grossPerPeriod - totalPerPeriodDeductions);
  const totalTaxAnnual =
    common.fedLiability.liability +
    args.stateTaxAnnual +
    common.socialSecurity +
    common.medicare +
    common.additionalMedicareLiability +
    args.extraLines.reduce((s, e) => s + e.amountAnnual, 0);

  return {
    grossAnnual: common.grossAnnual,
    grossPerPeriod: common.grossPerPeriod,
    periods: common.periods,
    federalLiabilityAnnual: common.fedLiability.liability,
    federalLiabilityPerPeriod,
    federalWithholdingAnnual: common.fedWithholding.annualWithholding,
    federalWithholdingPerPeriod,
    stateTaxAnnual: args.stateTaxAnnual,
    stateTaxPerPeriod: args.stateTaxPerPeriod,
    stateTaxLabel: args.stateTaxLabel,
    stateWithholdingAnnual: args.stateWithholdingAnnual,
    stateWithholdingPerPeriod: args.stateWithholdingPerPeriod,
    stateWithholdingLabel: args.stateWithholdingLabel,
    socialSecurityAnnual: common.socialSecurity,
    socialSecurityPerPeriod: ssPerPeriod,
    medicareAnnual: common.medicare,
    medicarePerPeriod: medPerPeriod,
    additionalMedicareAnnual: common.additionalMedicareLiability,
    additionalMedicarePerPeriod: addlPerPeriod,
    additionalMedicareWithheldAnnual: common.additionalMedicareWithheld,
    extraLines: args.extraLines,
    preTaxAnnual: common.preTaxAnnual,
    postTaxAnnual: common.postTaxAnnual,
    netAnnual,
    netPerPeriod,
    marginalFederalRate: common.fedLiability.marginal,
    marginalStateRate: args.marginalStateRate,
    effectiveRate: common.grossAnnual > 0 ? roundToCents(totalTaxAnnual / common.grossAnnual) : 0,
    warnings: args.warnings,
    lines,
    datasetVersion: US_STATES_B_DATASET_VERSION,
    verifiedAt: US_STATES_B_VERIFIED_AT,
    taxYear: US_STATES_B_TAX_YEAR,
    sources: args.sources,
  };
}

// =====================================================================
// CALIFORNIA (#42)
// =====================================================================

export const CA_DATASET = {
  version: "ca-2026.1",
  verifiedAt: "2026-12-10",
  /** FTB Tax Table for CA taxable income ≤ $100,000 is UNVERIFIED. */
  taxTableFootnote:
    "California tax shown uses the FTB rate schedules. If your California taxable income is $100,000 or less, your filed return uses the FTB Tax Table instead — the result may differ by a few dollars.",
  sources: [
    { label: "FTB 2026 California Tax Rate Schedules (Form 540)", url: "https://www.ftb.ca.gov/forms/2026/2026-540-tax-rate-schedules.pdf" },
    { label: "FTB 2026 indexing memorandum (Sep 3, 2026) — standard deduction & exemption credits", url: "https://www.caltax.org/regulatory-issues/ftb/2026-PIT-Indexing-Memo.pdf" },
    { label: "EDD 2026 Withholding Schedules — Method B (26methb.pdf)", url: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/26methb.pdf" },
    { label: "EDD DE 3395 Rev. 69 (1-26) — SDI 1.3%, no wage limit", url: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/de3395.pdf" },
    { label: "EDD DE 44 Rev. 52 (1-26) — supplemental wages 10.23% bonuses / 6.6% other", url: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/de44.pdf" },
    { label: "IRS IR-2025-103 — 2026 federal inflation adjustments", url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill" },
    { label: "IRS Publication 15-T (2026) — Federal Income Tax Withholding Methods", url: "https://www.irs.gov/publications/p15t/index.html" },
  ],
} as const;

/** FTB Schedule X — Single / Married filing separately. VERIFIED (FTB 2026 rate schedules PDF). */
export const CA_SCHEDULE_X: ScheduleRow[] = [
  { lower: 0, upper: 11456, base: 0, rate: 0.01 },
  { lower: 11456, upper: 27157, base: 114.56, rate: 0.02 },
  { lower: 27157, upper: 42861, base: 428.58, rate: 0.04 },
  { lower: 42861, upper: 59498, base: 1056.74, rate: 0.06 },
  { lower: 59498, upper: 75197, base: 2054.96, rate: 0.08 },
  { lower: 75197, upper: 384109, base: 3310.88, rate: 0.093 },
  { lower: 384109, upper: 460927, base: 32039.7, rate: 0.103 },
  { lower: 460927, upper: 768213, base: 39951.95, rate: 0.113 },
  { lower: 768213, upper: Infinity, base: 74675.27, rate: 0.123 },
];

/** FTB Schedule Y — Married filing jointly / qualifying surviving spouse. VERIFIED. */
export const CA_SCHEDULE_Y: ScheduleRow[] = [
  { lower: 0, upper: 22912, base: 0, rate: 0.01 },
  { lower: 22912, upper: 54314, base: 229.12, rate: 0.02 },
  { lower: 54314, upper: 85722, base: 857.16, rate: 0.04 },
  { lower: 85722, upper: 118996, base: 2113.48, rate: 0.06 },
  { lower: 118996, upper: 150394, base: 4109.92, rate: 0.08 },
  { lower: 150394, upper: 768218, base: 6621.76, rate: 0.093 },
  { lower: 768218, upper: 921854, base: 64079.39, rate: 0.103 },
  { lower: 921854, upper: 1536426, base: 79903.9, rate: 0.113 },
  { lower: 1536426, upper: Infinity, base: 149350.54, rate: 0.123 },
];

/** FTB Schedule Z — Head of household. VERIFIED. */
export const CA_SCHEDULE_Z: ScheduleRow[] = [
  { lower: 0, upper: 22927, base: 0, rate: 0.01 },
  { lower: 22927, upper: 54316, base: 229.27, rate: 0.02 },
  { lower: 54316, upper: 70018, base: 857.05, rate: 0.04 },
  { lower: 70018, upper: 86654, base: 1485.13, rate: 0.06 },
  { lower: 86654, upper: 102356, base: 2483.29, rate: 0.08 },
  { lower: 102356, upper: 522385, base: 3739.45, rate: 0.093 },
  { lower: 522385, upper: 626864, base: 42802.15, rate: 0.103 },
  { lower: 626864, upper: 1044771, base: 53563.49, rate: 0.113 },
  { lower: 1044771, upper: Infinity, base: 100786.98, rate: 0.123 },
];

export const CA_STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  single: 5900,
  "married-separate": 5900,
  "married-joint": 11800,
  "head-of-household": 11800,
};

export const CA_EXEMPTION_CREDIT: Record<FilingStatus, number> = {
  single: 158,
  "married-separate": 158,
  "head-of-household": 158,
  "married-joint": 316,
};

/** Dependent exemption credit, per dependent. VERIFIED (FTB indexing memo). */
export const CA_DEPENDENT_CREDIT = 491;
/** 1% Behavioral Health Services Tax on CA taxable income over $1,000,000 (R&TC §17043; threshold not indexed). */
export const CA_MILLIONAIRE_SURTAX_THRESHOLD = 1000000;
export const CA_MILLIONAIRE_SURTAX_RATE = 0.01;
/** CA SDI rate 2026, no wage limit (EDD DE 3395 Rev. 69). VERIFIED. */
export const CA_SDI_RATE = 0.013;

// --- EDD Method B withholding (VERIFIED from 26methb.pdf, read directly) ---

/** Low-income exemption, annual (Table 1): $18,896 single / married 0–1 allowance; $37,791 married 2+ / HoH. */
export const CA_METHOD_B_LIE_LOW = 18896;
export const CA_METHOD_B_LIE_HIGH = 37791;
/** Withholding standard deduction, annual (Table 3): $5,706 / $11,412. Withholding figure only. */
export const CA_METHOD_B_STD_DED_LOW = 5706;
export const CA_METHOD_B_STD_DED_HIGH = 11412;
/** Exemption allowance credit, per regular allowance per year (Table 4). */
export const CA_METHOD_B_CREDIT_PER_ALLOWANCE = 168.3;
/** Table 2: each additional allowance for estimated deductions subtracts $1,000/year. */
export const CA_METHOD_B_EST_DED_PER_ALLOWANCE = 1000;

/** EDD Method B Table 5 — Single / dual-income married / married with multiple employers (annual). VERIFIED. */
export const CA_METHOD_B_TABLE_SINGLE: ScheduleRow[] = [
  { lower: 0, upper: 11079, base: 0, rate: 0.011 },
  { lower: 11079, upper: 26264, base: 121.87, rate: 0.022 },
  { lower: 26264, upper: 41452, base: 455.94, rate: 0.044 },
  { lower: 41452, upper: 57542, base: 1124.21, rate: 0.066 },
  { lower: 57542, upper: 72724, base: 2186.15, rate: 0.088 },
  { lower: 72724, upper: 371479, base: 3522.17, rate: 0.1023 },
  { lower: 371479, upper: 445771, base: 34084.81, rate: 0.1133 },
  { lower: 445771, upper: 742953, base: 42502.09, rate: 0.1243 },
  { lower: 742953, upper: 1000000, base: 79441.81, rate: 0.1353 },
  { lower: 1000000, upper: Infinity, base: 114220.27, rate: 0.1463 },
];

/** EDD Method B Table 6 — Married persons (annual). VERIFIED. */
export const CA_METHOD_B_TABLE_MARRIED: ScheduleRow[] = [
  { lower: 0, upper: 22158, base: 0, rate: 0.011 },
  { lower: 22158, upper: 52528, base: 243.74, rate: 0.022 },
  { lower: 52528, upper: 82904, base: 911.88, rate: 0.044 },
  { lower: 82904, upper: 115084, base: 2248.42, rate: 0.066 },
  { lower: 115084, upper: 145448, base: 4372.3, rate: 0.088 },
  { lower: 145448, upper: 742958, base: 7044.33, rate: 0.1023 },
  { lower: 742958, upper: 891542, base: 68169.6, rate: 0.1133 },
  { lower: 891542, upper: 1000000, base: 85004.17, rate: 0.1243 },
  { lower: 1000000, upper: 1485906, base: 98485.5, rate: 0.1353 },
  { lower: 1485906, upper: Infinity, base: 164228.58, rate: 0.1463 },
];

/** EDD Method B Table 7 — Unmarried / head of household (annual). VERIFIED. */
export const CA_METHOD_B_TABLE_HOH: ScheduleRow[] = [
  { lower: 0, upper: 22173, base: 0, rate: 0.011 },
  { lower: 22173, upper: 52530, base: 243.9, rate: 0.022 },
  { lower: 52530, upper: 67716, base: 911.75, rate: 0.044 },
  { lower: 67716, upper: 83805, base: 1579.93, rate: 0.066 },
  { lower: 83805, upper: 98990, base: 2641.8, rate: 0.088 },
  { lower: 98990, upper: 505208, base: 3978.08, rate: 0.1023 },
  { lower: 505208, upper: 606251, base: 45534.18, rate: 0.1133 },
  { lower: 606251, upper: 1000000, base: 56982.35, rate: 0.1243 },
  { lower: 1000000, upper: 1010417, base: 105925.35, rate: 0.1353 },
  { lower: 1010417, upper: Infinity, base: 107334.77, rate: 0.1463 },
];

/** Supplemental wages paid separately (DE 44 Rev. 52): bonuses/stock options 10.23%; other supplemental (incl. overtime) 6.6%. */
export const CA_SUPPLEMENTAL_BONUS_RATE = 0.1023;
export const CA_SUPPLEMENTAL_OTHER_RATE = 0.066;

export function caSchedule(status: FilingStatus): ScheduleRow[] {
  if (status === "married-joint") return CA_SCHEDULE_Y;
  if (status === "head-of-household") return CA_SCHEDULE_Z;
  return CA_SCHEDULE_X;
}

/** California annual income-tax LIABILITY (FTB Schedules X/Y/Z, less exemption credits, plus the 1% over-$1M surtax). */
export function californiaLiability(args: {
  incomeTaxWages: number;
  status: FilingStatus;
  dependents?: number;
}): { taxableIncome: number; taxBeforeCredits: number; credits: number; surtax: number; liability: number } {
  const taxableIncome = Math.max(0, roundToCents(args.incomeTaxWages - CA_STANDARD_DEDUCTION[args.status]));
  const taxBeforeCredits = scheduleTax(taxableIncome, caSchedule(args.status));
  const credits = CA_EXEMPTION_CREDIT[args.status] + CA_DEPENDENT_CREDIT * Math.max(0, args.dependents ?? 0);
  const surtax =
    taxableIncome > CA_MILLIONAIRE_SURTAX_THRESHOLD
      ? mulRate(taxableIncome - CA_MILLIONAIRE_SURTAX_THRESHOLD, CA_MILLIONAIRE_SURTAX_RATE)
      : 0;
  const liability = roundToCents(Math.max(0, taxBeforeCredits - credits) + surtax);
  return { taxableIncome, taxBeforeCredits, credits, surtax, liability };
}

export interface CaliforniaWithholdingInput {
  /** Annual wages subject to CA withholding (gross − pre-tax deductions). */
  annualWages: number;
  status: FilingStatus;
  frequency: Frequency;
  /** Regular withholding allowances (DE 4). */
  regularAllowances?: number;
  /** Additional allowances for estimated deductions (DE 4 Worksheet B). No credit is earned on these. */
  estimatedDeductionAllowances?: number;
}

/**
 * EDD Method B withholding (Exact Calculation Method), annualised.
 * 5-step sequence (26methb.pdf p.2): (1) Table 1 low-income exemption test;
 * (2) subtract Table 2 estimated-deduction amount ($1,000/allowance/year);
 * (3) subtract Table 3 withholding standard deduction ($5,706/$11,412);
 * (4) apply the annual rate table (Tables 5–7); (5) subtract the Table 4
 * exemption-allowance credit ($168.30 per regular allowance/year).
 * Per-period Tables 8–28 were read but not transcribed row-by-row; this
 * implementation annualises (as in EDD Examples E/F) and divides by periods.
 * Married filers use Table 6 (confirmed by EDD Example F: $57,000 married,
 * 4 allowances → $7.17/month). Married with 0–1 allowance uses the $5,706
 * deduction / $18,896 exemption; 2+ allowances uses $11,412 / $37,791.
 */
export function californiaMethodBWithholding(input: CaliforniaWithholdingInput): {
  annualWithholding: number;
  perPeriodWithholding: number;
  lowIncomeExempt: boolean;
  withholdingTaxableIncome: number;
} {
  const regular = Math.max(0, Math.floor(input.regularAllowances ?? 0));
  const estDed = Math.max(0, Math.floor(input.estimatedDeductionAllowances ?? 0));
  const totalAllowances = regular + estDed;
  const highBand = input.status === "head-of-household" || (input.status === "married-joint" && totalAllowances >= 2);
  const lie = highBand ? CA_METHOD_B_LIE_HIGH : CA_METHOD_B_LIE_LOW;
  if (input.annualWages <= lie) {
    return { annualWithholding: 0, perPeriodWithholding: 0, lowIncomeExempt: true, withholdingTaxableIncome: 0 };
  }
  const stdDed = highBand ? CA_METHOD_B_STD_DED_HIGH : CA_METHOD_B_STD_DED_LOW;
  const withholdingTaxableIncome = Math.max(
    0,
    roundToCents(input.annualWages - estDed * CA_METHOD_B_EST_DED_PER_ALLOWANCE - stdDed),
  );
  const table =
    input.status === "married-joint"
      ? CA_METHOD_B_TABLE_MARRIED
      : input.status === "head-of-household"
        ? CA_METHOD_B_TABLE_HOH
        : CA_METHOD_B_TABLE_SINGLE;
  const taxBeforeCredit = scheduleTax(withholdingTaxableIncome, table);
  const credit = roundToCents(regular * CA_METHOD_B_CREDIT_PER_ALLOWANCE);
  const annualWithholding = Math.max(0, roundToCents(taxBeforeCredit - credit));
  return {
    annualWithholding,
    perPeriodWithholding: perPeriod(annualWithholding, input.frequency),
    lowIncomeExempt: false,
    withholdingTaxableIncome,
  };
}

export interface CaliforniaInput extends StatePaycheckInput {
  /** DE 4 regular withholding allowances (withholding view only). Default 1 — stated as an assumption on the page. */
  de4Allowances?: number;
  /** DE 4 additional allowances for estimated deductions (withholding view only). */
  de4EstimatedDeductionAllowances?: number;
}

export function calculateCaliforniaPaycheck(input: CaliforniaInput): StatePaycheckResult & {
  caTaxableIncome: number;
  caSurtaxAnnual: number;
  methodB: ReturnType<typeof californiaMethodBWithholding>;
} {
  const common = buildCommon(input);
  const liability = californiaLiability({
    incomeTaxWages: common.incomeTaxWages,
    status: input.status,
    dependents: input.dependents,
  });
  const sdiAnnual = mulRate(common.ficaWages, CA_SDI_RATE);
  const sdiPerPeriod = perPeriod(sdiAnnual, input.frequency);
  const methodB = californiaMethodBWithholding({
    annualWages: common.incomeTaxWages,
    status: input.status,
    frequency: input.frequency,
    regularAllowances: input.de4Allowances ?? 1,
    estimatedDeductionAllowances: input.de4EstimatedDeductionAllowances ?? 0,
  });
  const warnings: string[] = [
    "Estimate for tax year 2026. Your employer's withholding (IRS Pub 15-T / EDD Method B) may differ slightly; the difference is settled when you file.",
    "This is not tax advice.",
  ];
  if (liability.taxableIncome <= 100000) {
    warnings.push(CA_DATASET.taxTableFootnote);
  }
  if (common.ficaWages >= SS_WAGE_BASE_2026) {
    warnings.push(
      "Social Security stops at $184,500 of wages for the year. CA SDI has no cap — it is charged on every dollar. The annual model spreads the capped Social Security total evenly across paychecks; on real pay stubs Social Security stops once year-to-date pay passes $184,500 and later paychecks are larger.",
    );
  }
  if (liability.surtax > 0) {
    warnings.push(
      "The 1% Behavioral Health Services Tax applies to California taxable income over $1,000,000 and is shown as a separate line inside the California tax total.",
    );
  }
  const result = finishResult({
    input,
    common,
    stateTaxAnnual: liability.liability,
    stateTaxPerPeriod: perPeriod(liability.liability, input.frequency),
    stateTaxLabel: "California income tax (annual liability)",
    stateWithholdingAnnual: methodB.annualWithholding,
    stateWithholdingPerPeriod: methodB.perPeriodWithholding,
    stateWithholdingLabel: "California income tax (withholding — EDD Method B)",
    extraLines: [
      {
        label: "California SDI (1.3%, no cap)",
        amountAnnual: sdiAnnual,
        amountPerPeriod: sdiPerPeriod,
        note: "State Disability Insurance — covers Disability Insurance and Paid Family Leave. There is no separate PFL deduction. No wage limit since Jan 1, 2024.",
      },
    ],
    marginalStateRate: scheduleMarginalRate(liability.taxableIncome, caSchedule(input.status)),
    warnings,
    sources: [...CA_DATASET.sources],
  });
  return { ...result, caTaxableIncome: liability.taxableIncome, caSurtaxAnnual: liability.surtax, methodB };
}

// =====================================================================
// MICHIGAN (#21)
// =====================================================================

export const MI_DATASET = {
  version: "mi-2026.1",
  verifiedAt: "2026-12-10",
  sources: [
    { label: "Michigan Treasury — 2026 income tax rate letter (15 Apr 2026), flat 4.25% (MCL 206.51)", url: "https://content.govdelivery.com/attachments/MITREAS/2026/04/15/file_attachments/3619120/FY%202026%20Income%20Tax%20Rate%20Letter.pdf" },
    { label: "Treasury Form 446, 2026 MI Income Tax Withholding Guide (Rev. 02-26) — $5,900 exemption (corroborated; michigan.gov returned HTTP 403)", url: "https://www.michigan.gov/treasury" },
    { label: "University of Michigan Finance — Michigan City Tax Form (2/16/2026) — Detroit 2.4%/1.2%, Grand Rapids 1.5%/0.75%", url: "https://finance.umich.edu/sites/default/files/2026-02/Michigan%20City%20Tax%20Form%20Updated%202.16.26.pdf" },
    { label: "IRS IR-2025-103 — 2026 federal inflation adjustments", url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill" },
    { label: "IRS Publication 15-T (2026) — Federal Income Tax Withholding Methods", url: "https://www.irs.gov/publications/p15t/index.html" },
  ],
} as const;

/** Michigan flat individual income-tax rate, tax year 2026. VERIFIED (Treasury letter, MCL 206.51). */
export const MI_FLAT_RATE = 0.0425;
/**
 * Michigan personal exemption, $5,900 per person (self / spouse / each
 * dependent). CORROBORATED ONLY — Treasury Form 446 (Rev. 02-26) could not
 * be read directly (michigan.gov HTTP 403). Labelled as such on the page.
 */
export const MI_PERSONAL_EXEMPTION = 5900;
/** Detroit city income tax: resident 2.4%, nonresident 1.2%. VERIFIED (U-M Finance form 2/16/2026). */
export const MI_DETROIT_RESIDENT_RATE = 0.024;
export const MI_DETROIT_NONRESIDENT_RATE = 0.012;
/** Detroit exemption, $600 per exemption per year (Form 5527). CORROBORATED ONLY (Form 5469, michigan.gov HTTP 403). */
export const MI_DETROIT_EXEMPTION = 600;
/** Grand Rapids city income tax: resident 1.5%, nonresident 0.75%. VERIFIED (U-M Finance form 2/16/2026). */
export const MI_GRAND_RAPIDS_RESIDENT_RATE = 0.015;
export const MI_GRAND_RAPIDS_NONRESIDENT_RATE = 0.0075;

export type MichiganCity = "none" | "detroit" | "grand-rapids";
export type MichiganCityResidency = "resident" | "nonresident";

export interface MichiganInput extends StatePaycheckInput {
  city?: MichiganCity;
  cityResidency?: MichiganCityResidency;
}

/** Michigan state tax: 4.25% × (federal AGI − $5,900 × exemptions), floored at $0. */
export function michiganTax(args: {
  incomeTaxWages: number;
  status: FilingStatus;
  dependents?: number;
}): { taxableBase: number; exemptions: number; tax: number } {
  const exemptions = (args.status === "married-joint" ? 2 : 1) + Math.max(0, args.dependents ?? 0);
  const taxableBase = Math.max(0, roundToCents(args.incomeTaxWages - MI_PERSONAL_EXEMPTION * exemptions));
  return { taxableBase, exemptions, tax: mulRate(taxableBase, MI_FLAT_RATE) };
}

/** Michigan city income tax. Detroit applies its $600/exemption (corroborated); Grand Rapids has no verified exemption amount, so none is applied and the page says so. */
export function michiganCityTax(args: {
  incomeTaxWages: number;
  status: FilingStatus;
  dependents?: number;
  city: MichiganCity;
  residency: MichiganCityResidency;
}): { tax: number; rate: number; label: string } {
  if (args.city === "detroit") {
    const rate = args.residency === "resident" ? MI_DETROIT_RESIDENT_RATE : MI_DETROIT_NONRESIDENT_RATE;
    const exemptions = (args.status === "married-joint" ? 2 : 1) + Math.max(0, args.dependents ?? 0);
    const base = Math.max(0, roundToCents(args.incomeTaxWages - MI_DETROIT_EXEMPTION * exemptions));
    return { tax: mulRate(base, rate), rate, label: `Detroit city income tax (${args.residency}, ${rate * 100}%)` };
  }
  if (args.city === "grand-rapids") {
    const rate = args.residency === "resident" ? MI_GRAND_RAPIDS_RESIDENT_RATE : MI_GRAND_RAPIDS_NONRESIDENT_RATE;
    return {
      tax: mulRate(args.incomeTaxWages, rate),
      rate,
      label: `Grand Rapids city income tax (${args.residency}, ${rate * 100}%)`,
    };
  }
  return { tax: 0, rate: 0, label: "City income tax" };
}

export function calculateMichiganPaycheck(input: MichiganInput): StatePaycheckResult & {
  miTaxableBase: number;
  miExemptions: number;
  cityTaxAnnual: number;
} {
  const common = buildCommon(input);
  const mi = michiganTax({ incomeTaxWages: common.incomeTaxWages, status: input.status, dependents: input.dependents });
  const city = michiganCityTax({
    incomeTaxWages: common.incomeTaxWages,
    status: input.status,
    dependents: input.dependents,
    city: input.city ?? "none",
    residency: input.cityResidency ?? "resident",
  });
  const extraLines: ExtraLine[] = [];
  if (city.tax > 0) {
    extraLines.push({
      label: city.label,
      amountAnnual: city.tax,
      amountPerPeriod: perPeriod(city.tax, input.frequency),
      note:
        input.city === "detroit"
          ? "Detroit exemption $600 per person — corroborated only (Treasury Form 5469 could not be read directly; michigan.gov returned HTTP 403)."
          : "Grand Rapids exemption amount is unverified, so no exemption is applied — the rate is applied to full wages.",
    });
  }
  const warnings: string[] = [
    "Estimate for tax year 2026. The federal line is the annual liability divided by pay periods; your employer's Pub. 15-T withholding may differ slightly. This is not tax advice.",
    "Michigan's $5,900 personal exemption is corroborated only — Treasury Form 446 could not be read directly (michigan.gov returned HTTP 403). Re-check before relying on the state line for filing.",
    "Michigan has no standard deduction: taxable income starts from federal AGI, minus exemptions. City income tax is optional and off by default — it only applies if you select a city.",
  ];
  const result = finishResult({
    input,
    common,
    stateTaxAnnual: mi.tax,
    stateTaxPerPeriod: perPeriod(mi.tax, input.frequency),
    stateTaxLabel: "Michigan income tax (4.25% flat)",
    // Michigan withholding is the same direct-percentage computation (Form 446): 4.25% after the prorated exemption.
    stateWithholdingAnnual: mi.tax,
    stateWithholdingPerPeriod: perPeriod(mi.tax, input.frequency),
    stateWithholdingLabel: "Michigan income tax (withholding — Form 446 direct percentage)",
    extraLines,
    marginalStateRate: MI_FLAT_RATE,
    warnings,
    sources: [...MI_DATASET.sources],
  });
  return { ...result, miTaxableBase: mi.taxableBase, miExemptions: mi.exemptions, cityTaxAnnual: city.tax };
}

// =====================================================================
// MARYLAND (#22)
// =====================================================================

export const MD_DATASET = {
  version: "md-2026.1",
  verifiedAt: "2026-12-10",
  sources: [
    { label: "Maryland Comptroller — Withholding Tax Facts, Jan–Dec 2026 (COM RAD 098)", url: "https://www.marylandcomptroller.gov/content/dam/mdcomp/tax/legal-publications/facts/withholding-tax-facts-2026.pdf" },
    { label: "Maryland Comptroller — 2026 Payment Voucher Worksheet (standard deduction, exemptions, schedules)", url: "https://www.marylandtaxes.gov/content/dam/mdcomp/tax/forms/worksheets/2026-pv-worksheet.pdf" },
    { label: "IRS IR-2025-103 — 2026 federal inflation adjustments", url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill" },
    { label: "IRS Publication 15-T (2026) — Federal Income Tax Withholding Methods", url: "https://www.irs.gov/publications/p15t/index.html" },
  ],
} as const;

/** Maryland Schedule I — Single / MFS / dependent taxpayers. VERIFIED (Comptroller, S1+S2). */
export const MD_SCHEDULE_I: ScheduleRow[] = [
  { lower: 0, upper: 1000, base: 0, rate: 0.02 },
  { lower: 1000, upper: 2000, base: 20, rate: 0.03 },
  { lower: 2000, upper: 3000, base: 50, rate: 0.04 },
  { lower: 3000, upper: 100000, base: 90, rate: 0.0475 },
  { lower: 100000, upper: 125000, base: 4697.5, rate: 0.05 },
  { lower: 125000, upper: 150000, base: 5947.5, rate: 0.0525 },
  { lower: 150000, upper: 250000, base: 7260, rate: 0.055 },
  { lower: 250000, upper: 500000, base: 12760, rate: 0.0575 },
  { lower: 500000, upper: 1000000, base: 27135, rate: 0.0625 },
  { lower: 1000000, upper: Infinity, base: 58385, rate: 0.065 },
];

/** Maryland Schedule II — MFJ / HoH / qualifying surviving spouse. VERIFIED. */
export const MD_SCHEDULE_II: ScheduleRow[] = [
  { lower: 0, upper: 1000, base: 0, rate: 0.02 },
  { lower: 1000, upper: 2000, base: 20, rate: 0.03 },
  { lower: 2000, upper: 3000, base: 50, rate: 0.04 },
  { lower: 3000, upper: 150000, base: 90, rate: 0.0475 },
  { lower: 150000, upper: 175000, base: 7072.5, rate: 0.05 },
  { lower: 175000, upper: 225000, base: 8322.5, rate: 0.0525 },
  { lower: 225000, upper: 300000, base: 10947.5, rate: 0.055 },
  { lower: 300000, upper: 600000, base: 15072.5, rate: 0.0575 },
  { lower: 600000, upper: 1200000, base: 32322.5, rate: 0.0625 },
  { lower: 1200000, upper: Infinity, base: 69822.5, rate: 0.065 },
];

export const MD_STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  single: 3350,
  "married-separate": 3350,
  "married-joint": 6700,
  "head-of-household": 6700,
};

/** Maryland personal exemption, $3,200 per person. VERIFIED (Comptroller PVW). */
export const MD_EXEMPTION = 3200;
/** Nonresident additional state tax rate (no local tax for nonresidents). VERIFIED. */
export const MD_NONRESIDENT_RATE = 0.0225;

export type MarylandCounty =
  | "none"
  | "allegany"
  | "anne-arundel"
  | "baltimore-city"
  | "baltimore-county"
  | "calvert"
  | "caroline"
  | "carroll"
  | "cecil"
  | "charles"
  | "dorchester"
  | "frederick"
  | "garrett"
  | "harford"
  | "howard"
  | "kent"
  | "montgomery"
  | "prince-georges"
  | "queen-annes"
  | "somerset"
  | "st-marys"
  | "talbot"
  | "washington"
  | "wicomico"
  | "worcester"
  | "nonresident";

/** 2026 county/local income-tax rates. VERIFIED 24/24 (Comptroller Withholding Tax Facts + PVW). */
export const MD_COUNTY_RATES: Record<Exclude<MarylandCounty, "none" | "anne-arundel" | "frederick" | "nonresident">, number> = {
  allegany: 0.032,
  "baltimore-city": 0.032,
  "baltimore-county": 0.032,
  calvert: 0.032,
  caroline: 0.032,
  carroll: 0.0303,
  cecil: 0.0274,
  charles: 0.0303,
  dorchester: 0.033,
  garrett: 0.0265,
  harford: 0.0306,
  howard: 0.032,
  kent: 0.033,
  montgomery: 0.032,
  "prince-georges": 0.032,
  "queen-annes": 0.032,
  somerset: 0.032,
  "st-marys": 0.032,
  talbot: 0.024,
  washington: 0.0295,
  wicomico: 0.032,
  worcester: 0.0225,
};

export const MD_COUNTY_LABELS: Record<MarylandCounty, string> = {
  none: "No county selected",
  allegany: "Allegany County",
  "anne-arundel": "Anne Arundel County",
  "baltimore-city": "Baltimore City",
  "baltimore-county": "Baltimore County",
  calvert: "Calvert County",
  caroline: "Caroline County",
  carroll: "Carroll County",
  cecil: "Cecil County",
  charles: "Charles County",
  dorchester: "Dorchester County",
  frederick: "Frederick County",
  garrett: "Garrett County",
  harford: "Harford County",
  howard: "Howard County",
  kent: "Kent County",
  montgomery: "Montgomery County",
  "prince-georges": "Prince George's County",
  "queen-annes": "Queen Anne's County",
  somerset: "Somerset County",
  "st-marys": "St. Mary's County",
  talbot: "Talbot County",
  washington: "Washington County",
  wicomico: "Wicomico County",
  worcester: "Worcester County",
  nonresident: "Nonresident (work in Maryland, live elsewhere)",
};

export function mdSchedule(status: FilingStatus): ScheduleRow[] {
  return status === "single" || status === "married-separate" ? MD_SCHEDULE_I : MD_SCHEDULE_II;
}

/**
 * Maryland exemption amount per person, phased out by federal AGI.
 * Single/MFS: $3,200 ≤ $100k; $1,600 $100–125k; $800 $125–150k; $0 above.
 * Joint/HoH/QSS: $3,200 ≤ $150k; $1,600 $150–175k; $800 $175–200k; $0 above.
 * VERIFIED (Comptroller 2026 PVW phase-out chart).
 */
export function marylandExemptionPerPerson(federalAgi: number, status: FilingStatus): number {
  const joint = status === "married-joint" || status === "head-of-household";
  if (joint) {
    if (federalAgi <= 150000) return 3200;
    if (federalAgi <= 175000) return 1600;
    if (federalAgi <= 200000) return 800;
    return 0;
  }
  if (federalAgi <= 100000) return 3200;
  if (federalAgi <= 125000) return 1600;
  if (federalAgi <= 150000) return 800;
  return 0;
}

/**
 * Maryland county/local tax rate for a jurisdiction. Anne Arundel and
 * Frederick are TIERED: the stated rate applies to the WHOLE Maryland
 * taxable net income in the band (flat rate per band, not marginal slices),
 * with different bands for Single/MFS vs MFJ/HoH. VERIFIED (Comptroller).
 */
export function marylandCountyRate(county: MarylandCounty, taxableNetIncome: number, status: FilingStatus): number {
  if (county === "anne-arundel") {
    const joint = status === "married-joint" || status === "head-of-household";
    if (joint) {
      if (taxableNetIncome <= 75000) return 0.027;
      if (taxableNetIncome <= 480000) return 0.0294;
      return 0.032;
    }
    if (taxableNetIncome <= 50000) return 0.027;
    if (taxableNetIncome <= 400000) return 0.0294;
    return 0.032;
  }
  if (county === "frederick") {
    const joint = status === "married-joint" || status === "head-of-household";
    if (joint) {
      if (taxableNetIncome <= 25000) return 0.0225;
      if (taxableNetIncome <= 100000) return 0.0275;
      if (taxableNetIncome <= 250000) return 0.0296;
      return 0.032;
    }
    if (taxableNetIncome <= 25000) return 0.0225;
    if (taxableNetIncome <= 50000) return 0.0275;
    if (taxableNetIncome <= 150000) return 0.0296;
    return 0.032;
  }
  if (county === "none" || county === "nonresident") return 0;
  return MD_COUNTY_RATES[county];
}

export interface MarylandInput extends StatePaycheckInput {
  county?: MarylandCounty;
}

/** Maryland taxable net income = federal AGI − standard deduction − exemptions (phase-out by FAGI). */
export function marylandTaxableIncome(args: {
  incomeTaxWages: number;
  status: FilingStatus;
  dependents?: number;
}): { taxableNetIncome: number; exemptions: number; exemptionPerPerson: number } {
  const exemptionPerPerson = marylandExemptionPerPerson(args.incomeTaxWages, args.status);
  const exemptions = (args.status === "married-joint" ? 2 : 1) + Math.max(0, args.dependents ?? 0);
  const taxableNetIncome = Math.max(
    0,
    roundToCents(args.incomeTaxWages - MD_STANDARD_DEDUCTION[args.status] - exemptionPerPerson * exemptions),
  );
  return { taxableNetIncome, exemptions, exemptionPerPerson };
}

export function calculateMarylandPaycheck(input: MarylandInput): StatePaycheckResult & {
  mdTaxableNetIncome: number;
  countyRate: number;
  countyTaxAnnual: number;
} {
  const common = buildCommon(input);
  const md = marylandTaxableIncome({
    incomeTaxWages: common.incomeTaxWages,
    status: input.status,
    dependents: input.dependents,
  });
  const stateTax = scheduleTax(md.taxableNetIncome, mdSchedule(input.status));
  const county = input.county ?? "none";
  const countyRate = marylandCountyRate(county, md.taxableNetIncome, input.status);
  const countyTax = mulRate(md.taxableNetIncome, countyRate);
  const nonresidentExtra =
    county === "nonresident" ? mulRate(md.taxableNetIncome, MD_NONRESIDENT_RATE) : 0;
  const extraLines: ExtraLine[] = [];
  if (county !== "none" && county !== "nonresident" && countyTax > 0) {
    extraLines.push({
      label: `Maryland county tax — ${MD_COUNTY_LABELS[county]} (${(countyRate * 100).toFixed(2)}%)`,
      amountAnnual: countyTax,
      amountPerPeriod: perPeriod(countyTax, input.frequency),
      note:
        county === "anne-arundel" || county === "frederick"
          ? "Tiered rate: this rate applies to your whole Maryland taxable net income in the band (not marginal slices)."
          : "Local tax is a percentage of the same Maryland taxable net income as the state tax. Rate is set by your county of residence.",
    });
  }
  if (county === "nonresident") {
    extraLines.push({
      label: "Maryland nonresident additional tax (2.25%)",
      amountAnnual: nonresidentExtra,
      amountPerPeriod: perPeriod(nonresidentExtra, input.frequency),
      note: "Nonresidents pay no county tax; an additional state tax is withheld at the lowest local rate, 2.25%.",
    });
  }
  const warnings: string[] = [
    "Estimate for tax year 2026. The Maryland state and county lines are the annual return schedules (Schedules I/II) annualised and divided by pay periods — not the Comptroller's per-period withholding tables, which are not yet verified. Your employer's withholding may differ. This is not tax advice.",
    "Maryland law does not permit a withholding rate below 4.75% for withholding purposes; the 2%–4% schedule rows apply on the filed return, not in withholding.",
    county === "none"
      ? "No county selected — local tax is not included. Pick your county of residence above to add it."
      : `County tax uses ${MD_COUNTY_LABELS[county]} at ${(countyRate * 100).toFixed(2)}%. Change the county above and the result updates.`,
  ];
  const result = finishResult({
    input,
    common,
    stateTaxAnnual: stateTax,
    stateTaxPerPeriod: perPeriod(stateTax, input.frequency),
    stateTaxLabel: "Maryland state income tax (annual liability)",
    // No verified MD withholding table — withholding view reuses the annualised schedule and says so.
    stateWithholdingAnnual: null,
    stateWithholdingPerPeriod: null,
    stateWithholdingLabel: null,
    extraLines,
    marginalStateRate: scheduleMarginalRate(md.taxableNetIncome, mdSchedule(input.status)),
    warnings,
    sources: [...MD_DATASET.sources],
  });
  return { ...result, mdTaxableNetIncome: md.taxableNetIncome, countyRate, countyTaxAnnual: countyTax + nonresidentExtra };
}

// =====================================================================
// MISSOURI (#25)
// =====================================================================

export const MO_DATASET = {
  version: "mo-2026.1",
  verifiedAt: "2026-12-10",
  sources: [
    { label: "Missouri DOR — 2026 Missouri Withholding Tax Formula (graduated table, standard deductions, whole-dollar rounding)", url: "https://dor.mo.gov/forms/Withholding Formula_2026.pdf" },
    { label: "City of St. Louis Comptroller — earnings tax 1.0% (St. Louis and Kansas City)", url: "https://www.stlouis-mo.gov/government/departments/comptroller/initiatives/us-cities-that-levy-earnings-taxes.cfm" },
    { label: "IRS IR-2025-103 — 2026 federal inflation adjustments", url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill" },
    { label: "IRS Publication 15-T (2026) — Federal Income Tax Withholding Methods", url: "https://www.irs.gov/publications/p15t/index.html" },
  ],
} as const;

/** Missouri standard deduction (MO W-4 Line 1 status). VERIFIED (DOR 2026 formula; federal-conforming). */
export const MO_STANDARD_DEDUCTION_SINGLE = 16100;
export const MO_STANDARD_DEDUCTION_SPOUSE_NOT_WORKING = 32200;
export const MO_STANDARD_DEDUCTION_HOH = 24150;
/** DOR rounded-bracket cumulative tax at $9,436 (top of the 4.5% band). VERIFIED (DOR formula + worked example). */
export const MO_TABLE_BASE_AT_9436 = 263;
export const MO_TABLE_TOP_BAND_START = 9436;
export const MO_TABLE_TOP_RATE = 0.047;
/** Supplemental pay paid separately may be withheld at a flat 4.7%. VERIFIED (DOR formula). */
export const MO_SUPPLEMENTAL_FLAT_RATE = 0.047;
/** St. Louis and Kansas City earnings tax, 1.0% each. VERIFIED (City of St. Louis Comptroller page). */
export const MO_EARNINGS_TAX_RATE = 0.01;

export type MissouriEarningsCity = "none" | "st-louis" | "kansas-city";

/**
 * Missouri withholding (DOR 2026 formula). The DOR rounds each full
 * bracket's tax to a whole dollar ($27/$34/$40/$47/$54/$61 = $263 at
 * $9,436), so the annual tax is $263 + 4.7% × (taxable − $9,436) above
 * $9,436. Below $9,436 the same per-band rounding is applied. Cross-checked
 * against the DOR's own example: $35,000 married-spouse-works → $707.81/yr.
 */
export function missouriWithholdingAnnual(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;
  const bands: { width: number; rate: number }[] = [
    { width: 1348, rate: 0 },
    { width: 1348, rate: 0.02 },
    { width: 1348, rate: 0.025 },
    { width: 1348, rate: 0.03 },
    { width: 1348, rate: 0.035 },
    { width: 1348, rate: 0.04 },
    { width: 1348, rate: 0.045 },
  ];
  let remaining = taxableIncome;
  let tax = 0;
  for (const band of bands) {
    if (remaining <= 0) break;
    const inBand = Math.min(remaining, band.width);
    // Full bands use the DOR's whole-dollar rounding; a partial final band is exact.
    tax += inBand >= band.width ? Math.round(band.width * band.rate) : roundToCents(inBand * band.rate);
    remaining -= inBand;
  }
  if (remaining > 0) tax += roundToCents(remaining * MO_TABLE_TOP_RATE);
  return roundToCents(tax);
}

/** Missouri per-paycheck withholding: annual ÷ periods, rounded to the nearest whole dollar (DOR rule). */
export function missouriWithholdingPerPeriod(annual: number, frequency: Frequency): number {
  return Math.round(annual / PERIODS_PER_YEAR[frequency]);
}

export function missouriStandardDeduction(status: FilingStatus, spouseWorks: boolean): number {
  if (status === "married-joint") return spouseWorks ? MO_STANDARD_DEDUCTION_SINGLE : MO_STANDARD_DEDUCTION_SPOUSE_NOT_WORKING;
  if (status === "head-of-household") return MO_STANDARD_DEDUCTION_HOH;
  return MO_STANDARD_DEDUCTION_SINGLE;
}

export interface MissouriInput extends StatePaycheckInput {
  /** MFJ only: does the spouse work? Drives the MO standard deduction ($16,100 vs $32,200). */
  spouseWorks?: boolean;
  earningsCity?: MissouriEarningsCity;
}

export function calculateMissouriPaycheck(input: MissouriInput): StatePaycheckResult & {
  moTaxableIncome: number;
  moWithholdingAnnual: number;
  earningsTaxAnnual: number;
} {
  const common = buildCommon(input);
  const spouseWorks = input.spouseWorks ?? true;
  const moDeduction = missouriStandardDeduction(input.status, spouseWorks);
  const moTaxableIncome = Math.max(0, roundToCents(common.incomeTaxWages - moDeduction));
  const moAnnual = missouriWithholdingAnnual(moTaxableIncome);
  const moPerPeriod = missouriWithholdingPerPeriod(moAnnual, input.frequency);
  const earningsCity = input.earningsCity ?? "none";
  const earningsTaxAnnual =
    earningsCity === "none" ? 0 : mulRate(common.ficaWages, MO_EARNINGS_TAX_RATE);
  const extraLines: ExtraLine[] = [];
  if (earningsTaxAnnual > 0) {
    extraLines.push({
      label: `${earningsCity === "st-louis" ? "St. Louis" : "Kansas City"} earnings tax (1.0%)`,
      amountAnnual: earningsTaxAnnual,
      amountPerPeriod: perPeriod(earningsTaxAnnual, input.frequency),
      note: "City earnings tax on gross wages — 1.0% for both St. Louis and Kansas City. No other Missouri city is verified as levying one.",
    });
  }
  const warnings: string[] = [
    "Estimate for tax year 2026. The federal line in the main result is the ANNUAL LIABILITY divided by pay periods — it is not Pub. 15-T withholding (see the withholding box below). Missouri withholding follows the DOR formula and is rounded to the nearest whole dollar per paycheck. This is not tax advice.",
    "The Missouri annual-liability (MO-1040) table was not separately verified — the DOR withholding formula is used and labelled as withholding.",
    earningsCity === "none"
      ? "Local earnings tax is not included. If you live or work in St. Louis or Kansas City, add the 1.0% earnings tax above."
      : "Earnings tax is included above. Other Missouri localities are not verified as levying an earnings tax.",
  ];
  // Primary result uses the DOR withholding (whole-dollar per paycheck) for
  // the state line, matching the verified vectors; the annual state figure
  // is the DOR annual amount. Federal stays the annual liability, labelled.
  const result = finishResult({
    input,
    common,
    stateTaxAnnual: moAnnual,
    // Per-period state line is the DOR whole-dollar amount, not annual ÷ periods.
    stateTaxPerPeriod: moPerPeriod,
    stateTaxLabel: "Missouri income tax (withholding — DOR formula)",
    stateWithholdingAnnual: moAnnual,
    stateWithholdingPerPeriod: moPerPeriod,
    stateWithholdingLabel: "Missouri income tax (withholding — DOR formula)",
    extraLines,
    marginalStateRate: moTaxableIncome > MO_TABLE_TOP_BAND_START ? MO_TABLE_TOP_RATE : 0.045,
    warnings,
    sources: [...MO_DATASET.sources],
  });
  return { ...result, moTaxableIncome, moWithholdingAnnual: moAnnual, earningsTaxAnnual };
}

// =====================================================================
// OKLAHOMA (#30)
// =====================================================================

export const OK_DATASET = {
  version: "ok-2026.1",
  verifiedAt: "2026-12-10",
  sources: [
    { label: "OTC 2025 Legislative Update — 2026 bracket table, HB 2764 (corroborated; direct open failed 429)", url: "https://oklahoma.gov/content/dam/ok/en/tax/documents/resources/publications/legislation/2025LegislativeUpdate.pdf" },
    { label: "Oklahoma Tax Commission — Packet OW-2, Rev. 11-2025, eff. 1 Jan 2026 (corroborated via USDA NFC bulletin)", url: "https://help.nfc.usda.gov/bulletins/2026/1773324603.htm" },
    { label: "IRS IR-2025-103 — 2026 federal inflation adjustments", url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill" },
    { label: "IRS Publication 15-T (2026) — Federal Income Tax Withholding Methods", url: "https://www.irs.gov/publications/p15t/index.html" },
  ],
} as const;

/** Oklahoma annual-liability brackets (HB 2764, 68 O.S. § 2355). CORROBORATED. */
export const OK_LIABILITY_SINGLE: ScheduleRow[] = [
  { lower: 0, upper: 3750, base: 0, rate: 0 },
  { lower: 3750, upper: 4900, base: 0, rate: 0.025 },
  { lower: 4900, upper: 7200, base: 28.75, rate: 0.035 },
  { lower: 7200, upper: Infinity, base: 109.25, rate: 0.045 },
];
export const OK_LIABILITY_JOINT: ScheduleRow[] = [
  { lower: 0, upper: 7500, base: 0, rate: 0 },
  { lower: 7500, upper: 9800, base: 0, rate: 0.025 },
  { lower: 9800, upper: 14400, base: 57.5, rate: 0.035 },
  { lower: 14400, upper: Infinity, base: 218.5, rate: 0.045 },
];

/** Oklahoma standard deduction (Form 511). CORROBORATED. */
export const OK_STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  single: 6350,
  "married-separate": 6350,
  "head-of-household": 9350,
  "married-joint": 12700,
};
/** Oklahoma personal exemption, $1,000 per exemption. CORROBORATED (Form 511 packet). */
export const OK_EXEMPTION = 1000;
/** OW-2 withholding: each OK-W-4 allowance = $1,000/year off wages before the table. CORROBORATED. */
export const OK_ALLOWANCE_AMOUNT = 1000;

/** OW-2 annual withholding Table 7, Single (incl. "Married, withhold at higher Single rate"). CORROBORATED. */
export const OK_WITHHOLDING_SINGLE: ScheduleRow[] = [
  { lower: 0, upper: 10100, base: 0, rate: 0 },
  { lower: 10100, upper: 11250, base: 0, rate: 0.025 },
  { lower: 11250, upper: 13550, base: 28.75, rate: 0.035 },
  { lower: 13550, upper: Infinity, base: 109.25, rate: 0.045 },
];
/** OW-2 annual withholding Table 7, Married. CORROBORATED. */
export const OK_WITHHOLDING_MARRIED: ScheduleRow[] = [
  { lower: 0, upper: 20200, base: 0, rate: 0 },
  { lower: 20200, upper: 22500, base: 0, rate: 0.025 },
  { lower: 22500, upper: 27100, base: 57.5, rate: 0.035 },
  { lower: 27100, upper: Infinity, base: 218.5, rate: 0.045 },
];

/** Oklahoma minimum wage, $7.25/hour (federal rate by reference). CORROBORATED — validation floor only. */
export const OK_MINIMUM_WAGE = 7.25;

export function okLiabilityTable(status: FilingStatus): ScheduleRow[] {
  return status === "single" || status === "married-separate" ? OK_LIABILITY_SINGLE : OK_LIABILITY_JOINT;
}

export function okWithholdingTable(status: FilingStatus, withholdAtSingleRate: boolean): ScheduleRow[] {
  if (status === "married-joint" && !withholdAtSingleRate) return OK_WITHHOLDING_MARRIED;
  return OK_WITHHOLDING_SINGLE;
}

export interface OklahomaInput extends StatePaycheckInput {
  /** OK-W-4 allowances (default 0, as in the worked vectors). Each = $1,000/year off wages before the withholding table. */
  okAllowances?: number;
  /** OK-W-4 "Married, but withhold at higher Single rate" box. */
  withholdAtSingleRate?: boolean;
}

export function calculateOklahomaPaycheck(input: OklahomaInput): StatePaycheckResult & {
  okTaxableIncome: number;
  okLiabilityAnnual: number;
  okWithholdingAnnual: number;
} {
  const common = buildCommon(input);
  const exemptions = (input.status === "married-joint" ? 2 : 1) + Math.max(0, input.dependents ?? 0);
  const okTaxableIncome = Math.max(
    0,
    roundToCents(common.incomeTaxWages - OK_STANDARD_DEDUCTION[input.status] - OK_EXEMPTION * exemptions),
  );
  const okLiability = scheduleTax(okTaxableIncome, okLiabilityTable(input.status));
  const allowances = Math.max(0, Math.floor(input.okAllowances ?? 0));
  const withholdingBase = Math.max(0, roundToCents(common.incomeTaxWages - allowances * OK_ALLOWANCE_AMOUNT));
  const okWithholdingAnnual = scheduleTax(
    withholdingBase,
    okWithholdingTable(input.status, input.withholdAtSingleRate ?? false),
  );
  const okWithholdingPerPeriod = perPeriod(okWithholdingAnnual, input.frequency);
  const warnings: string[] = [
    "Estimate for tax year 2026. The Oklahoma line is OW-2 withholding (Packet OW-2, Rev. 11-2025) — your annual Oklahoma liability (Form 511) is shown separately below and may differ. This is not tax advice.",
    "Oklahoma figures are corroborated, not directly verified: the OTC pages returned HTTP 429 in the verification pass. A direct re-read of Packet OW-2 and the Form 511 packet is still owed before publication.",
    "OW-2 rounds per-period withholding to the nearest whole dollar. This calculator shows the unrounded per-period figure so the annual total reconciles exactly; the rounded figure would differ by at most $0.50 per paycheck.",
    "No local income tax is shown for Oklahoma — no Oklahoma city or county has been directly verified as levying one, so none is modelled.",
  ];
  // Primary result is the WITHHOLDING model (federal Pub. 15-T + OK OW-2),
  // matching the verified vectors. The federal liability is returned
  // separately in the result and shown in the withholding-vs-liability box.
  const result = finishResult({
    input,
    common,
    stateTaxAnnual: okWithholdingAnnual,
    stateTaxPerPeriod: okWithholdingPerPeriod,
    stateTaxLabel: "Oklahoma income tax (withholding — OW-2)",
    stateWithholdingAnnual: okWithholdingAnnual,
    stateWithholdingPerPeriod: okWithholdingPerPeriod,
    stateWithholdingLabel: "Oklahoma income tax (withholding — OW-2)",
    extraLines: [],
    marginalStateRate: scheduleMarginalRate(okTaxableIncome, okLiabilityTable(input.status)),
    warnings,
    sources: [...OK_DATASET.sources],
  });
  // The shared finishResult puts the federal LIABILITY in the breakdown.
  // Oklahoma's primary model is withholding, so swap the federal line to
  // withholding and keep the liability as a labelled info line.
  const lines = result.lines.map((l) =>
    l.label.startsWith("Federal income tax")
      ? {
          ...l,
          label: "Federal income tax (withholding — Pub. 15-T)",
          amountAnnual: result.federalWithholdingAnnual,
          amountPerPeriod: result.federalWithholdingPerPeriod,
          note: "IRS Publication 15-T Worksheet 1A, Percentage Method. Withholding is a prepayment — your annual federal liability is shown below and is settled when you file.",
        }
      : l,
  );
  const netAnnual = roundToCents(
    result.grossAnnual -
      (result.federalWithholdingAnnual +
        okWithholdingAnnual +
        result.socialSecurityAnnual +
        result.medicareAnnual +
        result.additionalMedicareAnnual +
        result.preTaxAnnual +
        result.postTaxAnnual),
  );
  const netPerPeriod = roundToCents(
    result.grossPerPeriod -
      (result.federalWithholdingPerPeriod +
        okWithholdingPerPeriod +
        result.socialSecurityPerPeriod +
        result.medicarePerPeriod +
        result.additionalMedicarePerPeriod +
        perPeriod(result.preTaxAnnual, input.frequency) +
        perPeriod(result.postTaxAnnual, input.frequency)),
  );
  lines.push({
    label: `Federal income tax (annual liability — for comparison)`,
    amountAnnual: result.federalLiabilityAnnual,
    amountPerPeriod: result.federalLiabilityPerPeriod,
    kind: "info",
    note: "2026 brackets on taxable income after the standard deduction. Not deducted twice — shown for comparison only.",
  });
  lines.push({
    label: "Oklahoma income tax (annual liability — Form 511, for comparison)",
    amountAnnual: okLiability,
    amountPerPeriod: perPeriod(okLiability, input.frequency),
    kind: "info",
    note: "HB 2764 rates (0%/2.5%/3.5%/4.5%) on Oklahoma taxable income after the standard deduction and $1,000 per exemption. Not deducted twice — shown for comparison only.",
  });
  return {
    ...result,
    lines,
    netAnnual,
    netPerPeriod,
    okTaxableIncome,
    okLiabilityAnnual: okLiability,
    okWithholdingAnnual,
  };
}
