/**
 * Canada federal + Ontario payroll tax rules — tax year 2026.
 *
 * VERIFIED 2026-12-10 from official CRA / ESDC / Ontario sources (see
 * ~/workspace/ceruv/research/countries/ca.md for the full write-up with a
 * source URL per fact). Do NOT change a number here without re-checking it
 * against the cited official source and updating `verifiedAt`.
 *
 * CRA method (T4127 Option 1), NOT the US method: the employer annualizes
 * the pay-period amount, computes tax on the annualized figure with the
 * R x A - K formula (R = marginal rate, K = bracket constant), subtracts
 * non-refundable credits at the lowest rate, then divides by the number of
 * pay periods. Two calculations are kept separate, like the US engine:
 *   (a) ANNUAL INCOME-TAX LIABILITY — progressive brackets on taxable
 *       income, minus credits at the lowest rate.
 *   (b) PER-PAYCHEQUE WITHHOLDING — CRA T4127 / T4032-ON formula.
 *   They coincide only in clean cases.
 *
 * Dataset version: ca-2026.1
 * Sources:
 *  - Federal brackets + BPA: CRA, "Current year tax rates and income
 *    brackets (2026)" — https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html
 *  - BPA indexation: CRA, "Indexation adjustment for personal income tax
 *    and benefit amounts" — https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html
 *  - Withholding method, constants, CEA, Ontario: CRA T4032-ON (Jan 2026),
 *    "Payroll Deductions Tables — Ontario" — https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables.html
 *  - CPP / CPP2: ESDC/CRA, "Maximum Benefit Amounts and Related Figures —
 *    CPP (2026)" — https://www.canada.ca/en/employment-social-development/programs/pensions/pension/statistics/2026-quarterly-january-march.html
 *  - EI: ESDC/CRA, "2026 maximum insurable earnings and employee premium
 *    rates" — https://www.canada.ca/en/employment-social-development/programs/ei/ei-list/ei-employers/premium-reduction-program/2026-maximum-insurable-earnings.html
 *  - Quebec (NOT implemented — QPP/QPIP/Revenu Québec): CRA, "Calculate
 *    payroll deductions and contributions" (Quebec employee) —
 *    https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/calculating-deductions/determining-tax-treatment/quebec-employee.html
 *  - Ontario overtime (1.5x over 44h/week): Ontario.ca, ESA Part VIII —
 *    https://www.ontario.ca/document/your-guide-employment-standards-act-0/overtime-pay
 *  - Federal overtime (1.5x over 40h/week, federally regulated industries):
 *    Canada Labour Code ss. 169/174; Government of Canada Labour Program,
 *    "Hours of Work and Overtime Pay".
 *
 * CONSTRAINTS — do not ship past these:
 *  - QUEBEC IS NOT IMPLEMENTED. QPP (6.30%), QPIP and Revenu Québec
 *    brackets are a separate module. The adapter throws for Quebec and the
 *    UI says so; rest-of-Canada CPP/EI must never be applied to Quebec.
 *  - ONTARIO IS THE ONLY PROVINCE IMPLEMENTED. Other provinces' brackets
 *    are in the research file, but their surtaxes, health premiums, basic
 *    personal amounts and tax reductions are NOT verified — they return a
 *    federal-only result with a warning, never a provincial estimate.
 *  - BPA PHASE-OUT IS APPROXIMATE. The maximum ($16,452, net income up
 *    to $181,440) and minimum ($14,829, net income at/above $258,482)
 *    are verified; the exact phase-out formula between them was NOT
 *    verified on a CRA page in this pass. This dataset interpolates
 *    linearly between the endpoints and flags every affected result
 *    (`bpaPhaseOutApproximate: true` + a warning). Verify against
 *    T4127/TD1 (or CRA's PDOC) before relying on it.
 *  - Overtime pay is ordinary employment income in Canada — fully taxable,
 *    CPP/EI apply. There is NO Canadian equivalent of the US "no tax on
 *    overtime" deduction. Do not import the US rule.
 */

import { clamp, mulRate, PERIODS_PER_YEAR, roundToCents, type Frequency } from "../money";

export const CA_2026_DATASET_VERSION = "ca-2026.1";
export const CA_2026_TAX_YEAR = 2026;
export const CA_2026_VERIFIED_AT = "2026-12-10";

export const CA_2026_SOURCES: { label: string; url: string }[] = [
  { label: "CRA — Current year tax rates and income brackets (2026)", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html" },
  { label: "CRA — Indexation adjustment for personal income tax and benefit amounts (BPA)", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html" },
  { label: "CRA T4032-ON (Jan 2026) — Payroll Deductions Tables, Ontario (withholding method, constants, CEA)", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables.html" },
  { label: "CRA T4127 — Payroll Deductions Formulas (122nd edition, effective 1 Jan 2026)", url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas.html" },
  { label: "ESDC/CRA — Maximum Benefit Amounts and Related Figures, CPP (2026)", url: "https://www.canada.ca/en/employment-social-development/programs/pensions/pension/statistics/2026-quarterly-january-march.html" },
  { label: "ESDC/CRA — 2026 maximum insurable earnings and employee premium rates (EI)", url: "https://www.canada.ca/en/employment-social-development/programs/ei/ei-list/ei-employers/premium-reduction-program/2026-maximum-insurable-earnings.html" },
  { label: "CRA — Payroll deductions for a Quebec employee (QPP/QPIP — not implemented)", url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/calculating-deductions/determining-tax-treatment/quebec-employee.html" },
  { label: "Ontario.ca — Overtime pay (ESA Part VIII, 1.5x over 44 hours/week)", url: "https://www.ontario.ca/document/your-guide-employment-standards-act-0/overtime-pay" },
];

/** One T4127 row: `rate` applies above the previous threshold; `constant` is the bracket constant K. */
export interface CaBracketRow {
  upTo: number; // Infinity for the top row
  rate: number;
  constant: number; // K: tax = rate x A - constant
}

/** 2026 federal brackets (CRA current-year rates page; K constants from T4032-ON Chart 1). */
export const FEDERAL_BRACKETS_2026: CaBracketRow[] = [
  { upTo: 58523, rate: 0.14, constant: 0 },
  { upTo: 117045, rate: 0.205, constant: 3804 },
  { upTo: 181440, rate: 0.26, constant: 10241 },
  { upTo: 258482, rate: 0.29, constant: 15685 },
  { upTo: Infinity, rate: 0.33, constant: 26024 },
];

export const FEDERAL_LOWEST_RATE = 0.14;

/** Basic personal amount (non-refundable credit, claimed via Form TD1). */
export const BPA_MAX_2026 = 16452;
export const BPA_MIN_2026 = 14829;
/** BPA is at its maximum for net income up to $181,440, at its minimum from $258,482. */
export const BPA_PHASE_OUT_START = 181440;
export const BPA_PHASE_OUT_END = 258482;

/** Canada employment amount — lesser of $1,501 and employment income (T4032-ON). */
export const CEA_MAX_2026 = 1501;

/**
 * Basic personal amount for a given net income (line 23600 proxy).
 * The endpoints are verified; between them the amount is a straight-line
 * interpolation and the result is flagged approximate — see the file
 * header. Net income here is proxied by A (gross minus enhanced CPP and
 * RRSP), which is the same figure the withholding formula annualizes.
 */
export function bpaForNetIncome(netIncome: number): { bpa: number; phaseOutApproximate: boolean } {
  if (netIncome <= BPA_PHASE_OUT_START) return { bpa: BPA_MAX_2026, phaseOutApproximate: false };
  if (netIncome >= BPA_PHASE_OUT_END) return { bpa: BPA_MIN_2026, phaseOutApproximate: false };
  const fraction = (netIncome - BPA_PHASE_OUT_START) / (BPA_PHASE_OUT_END - BPA_PHASE_OUT_START);
  return {
    bpa: roundToCents(BPA_MAX_2026 - (BPA_MAX_2026 - BPA_MIN_2026) * fraction),
    phaseOutApproximate: true,
  };
}

/**
 * Progressive tax on `amount` through a bracket table, by bracket
 * summation. This is the RETURN calculation (Schedule 1). It is NOT the
 * same as R x A − K: the CRA's published K constants are rounded to whole
 * dollars, so R x A − K can differ from bracket summation by up to ~$0.47
 * at a threshold (e.g. at $181,440: R x A − K gives $36,932.60, bracket
 * summation gives $36,932.93). Withholding uses R x A − K (T4127); the
 * annual liability uses this function. Keep them separate.
 */
export function progressiveTaxCA(amount: number, brackets: CaBracketRow[]): number {
  if (amount <= 0) return 0;
  let tax = 0;
  let lower = 0;
  for (const row of brackets) {
    if (amount <= lower) break;
    tax += (Math.min(amount, row.upTo) - lower) * row.rate;
    lower = row.upTo;
  }
  return roundToCents(tax);
}

/** Marginal (top) rate on the next dollar. */
export function marginalRateCA(amount: number, brackets: CaBracketRow[]): number {
  if (amount < 0) return brackets[0].rate;
  for (const row of brackets) {
    if (amount < row.upTo) return row.rate;
  }
  return brackets[brackets.length - 1].rate;
}

/** The T4127 row (R and K) that applies to annualized amount A. */
export function bracketRowFor(amount: number, brackets: CaBracketRow[]): CaBracketRow {
  for (const row of brackets) {
    if (amount <= row.upTo) return row;
  }
  return brackets[brackets.length - 1];
}

// ------------------------------------------------------------------- CPP ---

export const CPP_YMPE_2026 = 74600; // Year's Maximum Pensionable Earnings
export const CPP_YAMPE_2026 = 85000; // Year's Additional Maximum Pensionable Earnings
export const CPP_YBE_2026 = 3500; // Year's Basic Exemption
/** Maximum contributory earnings (YMPE − YBE) = $71,100. */
export const CPP_MAX_CONTRIBUTORY_EARNINGS_2026 = 71100;
export const CPP_BASE_RATE = 0.0495; // base CPP
export const CPP_FIRST_ADDITIONAL_RATE = 0.01; // first additional CPP (enhanced)
export const CPP_TOTAL_RATE = 0.0595;
export const CPP_MAX_BASE_FIRST_2026 = 4230.45;
export const CPP2_RATE = 0.04;
export const CPP2_MAX_2026 = 416;

export interface CppAnnual {
  base: number; // 4.95% on pensionable earnings above the exemption, to the YMPE
  firstAdditional: number; // 1.00% on the same base (enhanced CPP — deducted from A)
  cpp2: number; // 4.00% on earnings $74,600–$85,000 (enhanced CPP — deducted from A)
  total: number;
  enhanced: number; // firstAdditional + cpp2 — the part deducted from A
}

/** CPP / CPP2 on a full year's wages (employee share, outside Quebec). */
export function cppAnnual(grossAnnual: number): CppAnnual {
  const pensionable = clamp(grossAnnual, 0, CPP_YMPE_2026);
  const contributory = Math.max(0, pensionable - CPP_YBE_2026);
  const base = mulRate(contributory, CPP_BASE_RATE);
  const firstAdditional = mulRate(contributory, CPP_FIRST_ADDITIONAL_RATE);
  const cpp2Base = Math.max(0, Math.min(grossAnnual, CPP_YAMPE_2026) - CPP_YMPE_2026);
  const cpp2 = mulRate(cpp2Base, CPP2_RATE);
  return {
    base,
    firstAdditional,
    cpp2,
    total: roundToCents(base + firstAdditional + cpp2),
    enhanced: roundToCents(firstAdditional + cpp2),
  };
}

export interface CppPeriod {
  base: number;
  firstAdditional: number;
  cpp2: number;
  total: number;
}

/**
 * CPP / CPP2 on one paycheque, given wages already paid this year by this
 * employer. Per-period method (T4127): the year's basic exemption is
 * spread over the pay periods ($3,500 / periods), and each component stops
 * at its annual maximum. Assumes equal paycheques at the current rate for
 * the YTD estimate — see the header note on YTD handling.
 */
export function cppForPeriod(args: {
  grossPeriod: number;
  ytdWagesBefore: number;
  frequency: Frequency;
}): CppPeriod {
  const periods = PERIODS_PER_YEAR[args.frequency];
  const ytd = Math.max(0, args.ytdWagesBefore);
  const gross = Math.max(0, args.grossPeriod);
  const ybePerPeriod = CPP_YBE_2026 / periods;

  // Base + first additional: 5.95% on (pay - YBE/period), capped at $4,230.45/yr.
  const rawBaseFirst = mulRate(Math.max(0, gross - ybePerPeriod), CPP_TOTAL_RATE);
  let paidBaseFirstBefore = 0;
  if (ytd > 0 && gross > 0) {
    // Equal-paycheque estimate of what has already been paid: the YBE
    // applies once a year, spread over the periods already paid.
    const priorPeriods = ytd / gross;
    paidBaseFirstBefore = Math.min(
      CPP_MAX_BASE_FIRST_2026,
      mulRate(Math.max(0, Math.min(ytd, CPP_YMPE_2026) - priorPeriods * ybePerPeriod), CPP_TOTAL_RATE),
    );
  } else if (ytd >= CPP_YMPE_2026) {
    paidBaseFirstBefore = CPP_MAX_BASE_FIRST_2026;
  }
  const baseFirst = Math.max(0, Math.min(rawBaseFirst, CPP_MAX_BASE_FIRST_2026 - paidBaseFirstBefore));
  // Split the capped amount back into base (4.95%) and first additional (1.00%).
  const base = mulRate(baseFirst, CPP_BASE_RATE / CPP_TOTAL_RATE);
  const firstAdditional = roundToCents(baseFirst - base);

  // CPP2: 4% on wages in the $74,600–$85,000 band, capped at $416/yr.
  const cpp2Wages =
    Math.max(0, Math.min(ytd + gross, CPP_YAMPE_2026) - CPP_YMPE_2026) -
    Math.max(0, Math.min(ytd, CPP_YAMPE_2026) - CPP_YMPE_2026);
  const cpp2PaidBefore = mulRate(Math.max(0, Math.min(ytd, CPP_YAMPE_2026) - CPP_YMPE_2026), CPP2_RATE);
  const cpp2 = Math.max(0, Math.min(mulRate(cpp2Wages, CPP2_RATE), CPP2_MAX_2026 - cpp2PaidBefore));

  return { base, firstAdditional, cpp2, total: roundToCents(base + firstAdditional + cpp2) };
}

/**
 * Which paycheque of the year first hits the CPP (base + first additional)
 * cap. Null if never reached. Computed on PENSIONABLE earnings, not wages:
 * under the CRA per-period method the $3,500 exemption is spread over the
 * pay periods, so the $4,230.45 maximum is reached when cumulative
 * pensionable earnings reach $71,100 — for a $120,000 biweekly salary
 * that is paycheque #16, not #17 (a wage-based calculation would say 17).
 * Assumes equal paycheques at the current rate for the YTD estimate.
 */
export function cppCapPaycheckIndex(args: { grossPerPeriod: number; periodsPerYear: number; ytdWagesBefore?: number }): number | null {
  const ytd = args.ytdWagesBefore ?? 0;
  const periods = args.periodsPerYear;
  const ybePerPeriod = CPP_YBE_2026 / periods;
  const perPeriodPensionable = args.grossPerPeriod - ybePerPeriod;
  if (perPeriodPensionable <= 0 || args.grossPerPeriod <= 0) return null;
  const priorPeriods = Math.round(ytd / args.grossPerPeriod);
  const priorPensionable = Math.max(0, Math.min(ytd, CPP_YMPE_2026) - priorPeriods * ybePerPeriod);
  const remaining = CPP_MAX_CONTRIBUTORY_EARNINGS_2026 - priorPensionable;
  if (remaining <= 0) return null;
  const index = priorPeriods + Math.ceil(remaining / perPeriodPensionable);
  return index >= 1 && index <= periods ? index : null;
}

/** Which paycheque first hits the CPP2 cap ($85,000 of wages). Null if never reached. CPP2 has no exemption, so this one is wage-based. */
export function cpp2CapPaycheckIndex(args: { grossPerPeriod: number; periodsPerYear: number; ytdWagesBefore?: number }): number | null {
  const ytd = args.ytdWagesBefore ?? 0;
  if (ytd >= CPP_YAMPE_2026 || args.grossPerPeriod <= 0) return null;
  const priorPeriods = Math.round(ytd / args.grossPerPeriod);
  const index = priorPeriods + Math.ceil((CPP_YAMPE_2026 - ytd) / args.grossPerPeriod);
  return index >= 1 && index <= args.periodsPerYear ? index : null;
}

// -------------------------------------------------------------------- EI ---

export const EI_MIE_2026 = 68900; // Maximum Insurable Earnings (outside Quebec)
export const EI_RATE_2026 = 0.0163; // 1.63% — outside Quebec (Quebec: 1.30%, NOT implemented)
export const EI_MAX_2026 = 1123.07;

/** EI premiums on a full year's wages (employee share, outside Quebec). No exemption — from the first dollar. */
export function eiAnnual(grossAnnual: number): number {
  return mulRate(Math.max(0, Math.min(grossAnnual, EI_MIE_2026)), EI_RATE_2026);
}

/** EI premiums on one paycheque, given YTD wages already paid. */
export function eiForPeriod(args: { grossPeriod: number; ytdWagesBefore: number }): number {
  const ytd = Math.max(0, args.ytdWagesBefore);
  const insurable =
    clamp(ytd + args.grossPeriod, 0, EI_MIE_2026) - clamp(ytd, 0, EI_MIE_2026);
  return mulRate(Math.max(0, insurable), EI_RATE_2026);
}

/** Which paycheque first hits the EI cap ($68,900 insurable). Null if never reached. EI has no exemption, so this is wage-based; the returned index is the paycheque number within the year. */
export function eiCapPaycheckIndex(args: { grossPerPeriod: number; periodsPerYear: number; ytdWagesBefore?: number }): number | null {
  const ytd = args.ytdWagesBefore ?? 0;
  if (ytd >= EI_MIE_2026 || args.grossPerPeriod <= 0) return null;
  const priorPeriods = Math.round(ytd / args.grossPerPeriod);
  const index = priorPeriods + Math.ceil((EI_MIE_2026 - ytd) / args.grossPerPeriod);
  return index >= 1 && index <= args.periodsPerYear ? index : null;
}

// ------------------------------------------- Federal tax (T4127 Option 1) ---

export type Td1ClaimCode = 0 | 1; // 1 = basic personal amount only (default); 0 = no claim (e.g. second job)

export interface FederalTaxInput {
  annualGross: number;
  /** TD1 claim code: 1 = BPA only, 0 = no claim. */
  claimCode?: Td1ClaimCode;
  /** Other TD1 claim amounts (spouse, dependants, etc.), annual — added to the BPA claim. */
  otherTd1ClaimsAnnual?: number;
  /** RRSP contributions (and pension/union dues), annual — reduce A. */
  rrspAnnual?: number;
}

export interface FederalTaxResult {
  /** A: annualized taxable income = gross − enhanced CPP − RRSP. */
  annualizedTaxableIncome: number;
  enhancedCpp: number;
  baseCpp: number;
  ei: number;
  cea: number;
  claimTotal: number; // TD1 claim amount (BPA + other claims)
  bpa: number;
  bpaPhaseOutApproximate: boolean;
  bracketRate: number;
  bracketConstant: number;
  /** Annual federal tax withheld (T4127 formula). */
  annualTax: number;
  perPeriodTax: number;
}

/**
 * (b) Per-paycheque federal WITHHOLDING — CRA T4127 Option 1 / T4032-ON.
 * federal tax = [R x A − K − 14% x (TD1 claim + CEA + base CPP + EI)] ÷ periods,
 * floored at $0. Base CPP and EI are credits at 14%, not deductions from A;
 * only the ENHANCED CPP (first additional + CPP2) reduces A.
 */
export function federalTaxWithholding(input: FederalTaxInput & { frequency: Frequency }): FederalTaxResult {
  const periods = PERIODS_PER_YEAR[input.frequency];
  const cpp = cppAnnual(input.annualGross);
  const ei = eiAnnual(input.annualGross);
  const rrsp = input.rrspAnnual ?? 0;
  const a = Math.max(0, roundToCents(input.annualGross - cpp.enhanced - rrsp));
  const bpaInfo = bpaForNetIncome(a);
  const claimCode = input.claimCode ?? 1;
  const claimTotal = roundToCents(
    (claimCode === 1 ? bpaInfo.bpa : 0) + (input.otherTd1ClaimsAnnual ?? 0),
  );
  const cea = Math.min(CEA_MAX_2026, Math.max(0, input.annualGross));
  const row = bracketRowFor(a, FEDERAL_BRACKETS_2026);
  const credits = mulRate(claimTotal + cea + cpp.base + ei, FEDERAL_LOWEST_RATE);
  const annualTax = Math.max(0, roundToCents(row.rate * a - row.constant - credits));
  return {
    annualizedTaxableIncome: a,
    enhancedCpp: cpp.enhanced,
    baseCpp: cpp.base,
    ei,
    cea,
    claimTotal,
    bpa: claimCode === 1 ? bpaInfo.bpa : 0,
    bpaPhaseOutApproximate: claimCode === 1 && bpaInfo.phaseOutApproximate,
    bracketRate: row.rate,
    bracketConstant: row.constant,
    annualTax,
    perPeriodTax: roundToCents(annualTax / periods),
  };
}

/**
 * (a) Annual federal income-tax LIABILITY on the return: progressive
 * brackets on taxable income (A in the clean case) minus the same
 * non-refundable credits at 14%. Coincides with withholding in clean
 * full-year cases — the two are still computed separately, as the CRA does.
 */
export function annualFederalLiabilityCA(input: FederalTaxInput): {
  taxableIncome: number;
  liability: number;
  marginal: number;
} {
  const cpp = cppAnnual(input.annualGross);
  const ei = eiAnnual(input.annualGross);
  const a = Math.max(0, roundToCents(input.annualGross - cpp.enhanced - (input.rrspAnnual ?? 0)));
  const bpaInfo = bpaForNetIncome(a);
  const claimCode = input.claimCode ?? 1;
  const claimTotal = roundToCents(
    (claimCode === 1 ? bpaInfo.bpa : 0) + (input.otherTd1ClaimsAnnual ?? 0),
  );
  const cea = Math.min(CEA_MAX_2026, Math.max(0, input.annualGross));
  const grossTax = progressiveTaxCA(a, FEDERAL_BRACKETS_2026);
  const credits = mulRate(claimTotal + cea + cpp.base + ei, FEDERAL_LOWEST_RATE);
  return {
    taxableIncome: a,
    liability: Math.max(0, roundToCents(grossTax - credits)),
    marginal: marginalRateCA(a, FEDERAL_BRACKETS_2026),
  };
}

// ---------------------------------------------------------------- Ontario ---

/** Ontario 2026 brackets (T4032-ON Chart 2): V = rate, KP = constant. */
export const ONTARIO_BRACKETS_2026: CaBracketRow[] = [
  { upTo: 53891, rate: 0.0505, constant: 0 },
  { upTo: 107785, rate: 0.0915, constant: 2210 },
  { upTo: 150000, rate: 0.1116, constant: 4376 },
  { upTo: 220000, rate: 0.1216, constant: 5876 },
  { upTo: Infinity, rate: 0.1316, constant: 8076 },
];

export const ONTARIO_BPA_2026 = 12989;
export const ONTARIO_LOWEST_RATE = 0.0505;
export const ONTARIO_SURTAX_FIRST_THRESHOLD = 5818;
export const ONTARIO_SURTAX_SECOND_THRESHOLD = 7446;

/** Ontario Health Premium (OHP) on taxable income A — stepped, capped bands (T4032-ON). */
export function ontarioHealthPremium(taxableIncome: number): number {
  const a = Math.max(0, taxableIncome);
  if (a <= 20000) return 0;
  if (a <= 36000) return Math.min(300, mulRate(a - 20000, 0.06));
  if (a <= 48000) return Math.min(450, roundToCents(300 + (a - 36000) * 0.06));
  if (a <= 72000) return Math.min(600, roundToCents(450 + (a - 48000) * 0.25));
  if (a <= 200000) return Math.min(750, roundToCents(600 + (a - 72000) * 0.25));
  return Math.min(900, roundToCents(750 + (a - 200000) * 0.25));
}

/**
 * Ontario surtax on basic provincial tax: $0 at/below $5,818; 20% of the
 * excess over $5,818 up to $7,446; above $7,446, 20% over $5,818 plus 36%
 * over $7,446 (T4032-ON).
 */
export function ontarioSurtax(basicProvincialTax: number): number {
  const t = Math.max(0, basicProvincialTax);
  if (t <= ONTARIO_SURTAX_FIRST_THRESHOLD) return 0;
  if (t <= ONTARIO_SURTAX_SECOND_THRESHOLD) {
    return roundToCents(0.2 * (t - ONTARIO_SURTAX_FIRST_THRESHOLD));
  }
  return roundToCents(
    0.2 * (t - ONTARIO_SURTAX_FIRST_THRESHOLD) + 0.36 * (t - ONTARIO_SURTAX_SECOND_THRESHOLD),
  );
}

export interface OntarioTaxResult {
  basicTax: number; // V x A − KP − 5.05% x (ON BPA + base CPP + EI)
  surtax: number;
  healthPremium: number;
  taxReduction: number;
  total: number;
  bracketRate: number;
  bracketConstant: number;
}

/**
 * Ontario provincial tax (T4032-ON): basic tax, plus surtax, plus the
 * Ontario Health Premium, minus the Ontario tax reduction.
 * Tax reduction: basic amount $300 (+ $575 per dependant under 18 / with
 * a disability); reduction = 2 x personal amounts − provincial tax before
 * reduction, capped at that tax, $0 when tax exceeds 2 x amounts.
 * NOTE: Ontario credits are BPA + base CPP + EI at 5.05% — the Canada
 * employment amount is NOT an Ontario credit (see the worked examples).
 *
 * ROUNDING CONVENTION: the displayed components (basic tax, surtax,
 * health premium, reduction) are each rounded to the cent, but the TOTAL
 * is rounded once from the unrounded sum. The two can differ by $0.01
 * (Ex. 2: components sum to $9,385.59, the total is $9,385.58) — the
 * worked example in the research file follows the same convention, and
 * the total is what the net-pay vector pins.
 */
export function ontarioTax(args: {
  annualizedTaxableIncome: number;
  baseCpp: number;
  ei: number;
  dependantsUnder18?: number;
}): OntarioTaxResult {
  const a = Math.max(0, args.annualizedTaxableIncome);
  const row = bracketRowFor(a, ONTARIO_BRACKETS_2026);
  // Credits unrounded here: the total is rounded once from the fully
  // unrounded sum (see the rounding-convention note above).
  const creditsUnrounded = (ONTARIO_BPA_2026 + args.baseCpp + args.ei) * ONTARIO_LOWEST_RATE;
  const basicUnrounded = row.rate * a - row.constant - creditsUnrounded;
  const basicTax = Math.max(0, roundToCents(basicUnrounded));
  const surtaxUnrounded =
    basicUnrounded <= ONTARIO_SURTAX_FIRST_THRESHOLD
      ? 0
      : basicUnrounded <= ONTARIO_SURTAX_SECOND_THRESHOLD
        ? 0.2 * (basicUnrounded - ONTARIO_SURTAX_FIRST_THRESHOLD)
        : 0.2 * (basicUnrounded - ONTARIO_SURTAX_FIRST_THRESHOLD) +
          0.36 * (basicUnrounded - ONTARIO_SURTAX_SECOND_THRESHOLD);
  const surtax = roundToCents(surtaxUnrounded);
  const healthPremium = ontarioHealthPremium(a);
  const taxBeforeReductionUnrounded = basicUnrounded + surtaxUnrounded + healthPremium;
  const personalAmounts = 300 + 575 * (args.dependantsUnder18 ?? 0);
  const reductionUnrounded = Math.max(
    0,
    Math.min(taxBeforeReductionUnrounded, 2 * personalAmounts - taxBeforeReductionUnrounded),
  );
  const reduction = roundToCents(reductionUnrounded);
  return {
    basicTax,
    surtax,
    healthPremium,
    taxReduction: reduction,
    total: Math.max(0, roundToCents(taxBeforeReductionUnrounded - reductionUnrounded)),
    bracketRate: row.rate,
    bracketConstant: row.constant,
  };
}

/**
 * Combined marginal rate (federal + Ontario) on the next dollar of
 * ordinary income at annualized taxable income A. Includes the surtax
 * effect (Ontario marginal rate is V x 1.2 in the first surtax band and
 * V x 1.56 above $7,446 of basic tax). The Ontario Health Premium is
 * capped/flat across most bands, so its marginal effect is excluded and
 * noted where it applies.
 */
export function combinedMarginalRate(args: {
  annualizedTaxableIncome: number;
  baseCpp: number;
  ei: number;
}): number {
  const a = Math.max(0, args.annualizedTaxableIncome);
  const fed = marginalRateCA(a, FEDERAL_BRACKETS_2026);
  const onRow = bracketRowFor(a, ONTARIO_BRACKETS_2026);
  const credits = mulRate(ONTARIO_BPA_2026 + args.baseCpp + args.ei, ONTARIO_LOWEST_RATE);
  const basicTax = Math.max(0, roundToCents(onRow.rate * a - onRow.constant - credits));
  let onMarginal = onRow.rate;
  if (basicTax > ONTARIO_SURTAX_SECOND_THRESHOLD) onMarginal = onRow.rate * 1.56;
  else if (basicTax > ONTARIO_SURTAX_FIRST_THRESHOLD) onMarginal = onRow.rate * 1.2;
  // A rate, not dollars — round to 4 decimal places, not to cents.
  return Math.round((fed + onMarginal) * 10000) / 10000;
}

// ---------------------------------------------------------------- Overtime ---

export interface CaOvertimeInput {
  hourlyRate: number;
  regularHoursPerWeek: number;
  overtimeHoursPerWeek: number; // hours over the threshold in the workweek
  multiplier?: number; // 1.5 default
}

export interface CaOvertimeResult {
  regularPay: number;
  overtimePay: number;
  overtimePremium: number; // amount above the regular rate
  totalWeekly: number;
}

/**
 * Overtime pay at 1.5x the regular rate for hours over a weekly threshold.
 * Ontario (ESA Part VIII): over 44 hours/week. Federal (Canada Labour
 * Code, federally regulated industries): over 40 hours/week. Each province
 * sets its own threshold — do not copy Ontario's 44h (or the federal 40h)
 * to another province without verifying it.
 */
export function overtimePayCA(input: CaOvertimeInput): CaOvertimeResult {
  const mult = input.multiplier ?? 1.5;
  const regularPay = roundToCents(input.hourlyRate * input.regularHoursPerWeek);
  const overtimePay = roundToCents(input.hourlyRate * input.overtimeHoursPerWeek * mult);
  return {
    regularPay,
    overtimePay,
    overtimePremium: roundToCents(input.hourlyRate * input.overtimeHoursPerWeek * (mult - 1)),
    totalWeekly: roundToCents(regularPay + overtimePay),
  };
}

/** Ontario overtime: 1.5x over 44 hours in a work week (ESA Part VIII). */
export function ontarioOvertimePay(input: Omit<CaOvertimeInput, "regularHoursPerWeek"> & { regularHoursPerWeek?: number }): CaOvertimeResult {
  return overtimePayCA({ ...input, regularHoursPerWeek: input.regularHoursPerWeek ?? 44 });
}

/** Federal overtime (Canada Labour Code): 1.5x over 40 hours/week, federally regulated industries only. */
export function federalOvertimePay(input: Omit<CaOvertimeInput, "regularHoursPerWeek"> & { regularHoursPerWeek?: number }): CaOvertimeResult {
  return overtimePayCA({ ...input, regularHoursPerWeek: input.regularHoursPerWeek ?? 40 });
}
