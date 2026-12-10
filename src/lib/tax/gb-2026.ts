/**
 * United Kingdom PAYE payroll tax rules — tax year 2026/27
 * (6 April 2026 – 5 April 2027).
 *
 * VERIFIED 2026-12-10 from official gov.uk sources (see
 * ~/workspace/ceruv/research/countries/gb-ie.md §1 for the full write-up
 * with a source URL per fact). Do NOT change a number here without
 * re-checking it against the cited official source and updating
 * `verifiedAt`.
 *
 * Two calculations are kept strictly separate, because HMRC does:
 *   (a) INCOME TAX — CUMULATIVE across the tax year. Annual tax on
 *       taxable income (gross minus Personal Allowance, tapered above
 *       £100,000), through the rUK or Scottish bands, divided by the
 *       number of pay periods for the per-period figure.
 *   (b) NATIONAL INSURANCE — PER PAY PERIOD, non-cumulative. Class 1
 *       Category A on the pay in that period only, against that
 *       period's Primary Threshold / Upper Earnings Limit. This is why
 *       the per-period method and the annual-threshold method differ
 *       by a few pounds: for £45,000 paid monthly the per-period NI is
 *       £2,593.92/yr, while 8% × (£45,000 − £12,570) = £2,594.40 —
 *       a £0.48 difference that is a method difference, not an error.
 *       The engine uses the HMRC per-period thresholds, like a payslip.
 *
 * Dataset version: gb-2026.1
 * Sources:
 *  - Income Tax rates (rUK + Scotland) + Personal Allowance taper:
 *    GOV.UK, "Income Tax rates" — https://www.gov.uk/income-tax-rates
 *  - PAYE bands (rUK + Scotland), NI thresholds + rates, NLW:
 *    GOV.UK, "Rates and thresholds for employers: 2026 to 2027" —
 *    https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
 *  - Student loan thresholds + rates: GOV.UK, "Repaying your student
 *    loan" — https://www.gov.uk/repaying-your-student-loan/how-much-you-repay
 *    (read directly on gov.uk 2026-12-10; thresholds verified there, not
 *    from secondary sources)
 *  - Overtime is contractual, no statutory premium: GOV.UK,
 *    "Overtime: your rights" — https://www.gov.uk/overtime-your-rights
 *  - Workplace pension (auto-enrolment, qualifying earnings
 *    £6,240–£50,270, minimum total 8% / employer ≥3% / employee
 *    typically 5%): GOV.UK, "Workplace pensions" —
 *    https://www.gov.uk/workplace-pensions
 *
 * CONSTRAINTS — do not ship past these:
 *  - SCOTLAND IS A SEPARATE BRANCH. rUK bands applied to a Scottish
 *    salary are wrong (£1,750.05 too little tax at £60,000). The
 *    engine branches on nation, never on a shared table.
 *  - WALES USES THE rUK RATES (Welsh rate set at 10p in each band,
 *    parity maintained in 2026/27) and Northern Ireland uses the rUK
 *    rates. Only Scotland differs.
 *  - NI CATEGORY A ONLY. Other category letters (B, J, M, H, V, C …)
 *    change the rates — v1 models A only and labels others as
 *    unsupported, never silently applies A.
 *  - STUDENT LOAN is per pay period against the period threshold on
 *    a real payslip, and HMRC's deduction tables round the deduction
 *    down to whole pounds. This engine computes it annually (rate ×
 *    income above the annual threshold) and divides by the periods,
 *    so a payslip can differ by a few pounds — documented, not hidden.
 *  - PENSION is an OPTIONAL input only, never a default %. The %
 *    applies to QUALIFYING EARNINGS (£6,240–£50,270), not to gross
 *    pay, and the arrangement matters: salary sacrifice reduces
 *    taxable pay AND NI-able pay; net-pay arrangement reduces taxable
 *    pay only; relief at source reduces neither (the contribution
 *    comes out of net pay, with basic-rate relief added by the scheme,
 *    so the employee's cost is 80% of the gross contribution).
 *  - OVERTIME IS CONTRACTUAL. There is no statutory 1.5× in the UK.
 *    The multiplier is always a user input — never a default 1.5×.
 *    The overtime helper takes the multiplier as a required argument.
 *  - IRELAND IS A SEPARATE ADAPTER. Nothing in this file applies to
 *    Ireland (different tax year, credits not allowances, USC/PRSI).
 */

import { clamp, mulRate, PERIODS_PER_YEAR, roundToCents, type Frequency } from "../money";

export const GB_2026_DATASET_VERSION = "gb-2026.1";
/** Tax year as a number for the shared engine contract: 2026 = 2026/27. */
export const GB_2026_TAX_YEAR = 2026;
export const GB_2026_TAX_YEAR_LABEL = "2026/27";
export const GB_2026_VERIFIED_AT = "2026-12-10";

export const GB_2026_SOURCES: { label: string; url: string }[] = [
  { label: "GOV.UK — Income Tax rates (rUK + Scotland, Personal Allowance taper)", url: "https://www.gov.uk/income-tax-rates" },
  { label: "GOV.UK — Rates and thresholds for employers: 2026 to 2027 (PAYE bands, NI thresholds and rates, National Living Wage)", url: "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027" },
  { label: "GOV.UK — Repaying your student loan (thresholds and rates by plan)", url: "https://www.gov.uk/repaying-your-student-loan/how-much-you-repay" },
  { label: "GOV.UK — Overtime: your rights (no statutory premium)", url: "https://www.gov.uk/overtime-your-rights" },
  { label: "GOV.UK — Workplace pensions (auto-enrolment, qualifying earnings)", url: "https://www.gov.uk/workplace-pensions" },
];

export type GbNation = "england" | "wales" | "northern-ireland" | "scotland";

export const GB_NATION_LABELS: Record<GbNation, string> = {
  england: "England",
  wales: "Wales",
  "northern-ireland": "Northern Ireland",
  scotland: "Scotland",
};

/** One progressive-tax row: `rate` applies to taxable income up to `upTo`. */
export interface GbBracketRow {
  upTo: number; // Infinity for the top row
  rate: number;
}

/**
 * rUK (England, Wales, Northern Ireland) bands on TAXABLE income
 * (income above the Personal Allowance). Basic 20% to £37,700 of
 * taxable income (£50,270 total), higher 40% to £125,140 total,
 * additional 45% above. GOV.UK employers rates page 2026/27.
 */
export const RUK_BRACKETS_2026: GbBracketRow[] = [
  { upTo: 37700, rate: 0.2 },
  { upTo: 125140, rate: 0.4 },
  { upTo: Infinity, rate: 0.45 },
];

/**
 * Scotland bands on TAXABLE income (above the same £12,570 Personal
 * Allowance). Starter 19% to £3,967, basic 20% to £16,956,
 * intermediate 21% to £31,092, higher 42% to £62,430, advanced 45%
 * to £125,140, top 48% above. GOV.UK employers rates page 2026/27 —
 * read directly on gov.uk, not from secondary sources.
 */
export const SCOTLAND_BRACKETS_2026: GbBracketRow[] = [
  { upTo: 3967, rate: 0.19 },
  { upTo: 16956, rate: 0.2 },
  { upTo: 31092, rate: 0.21 },
  { upTo: 62430, rate: 0.42 },
  { upTo: 125140, rate: 0.45 },
  { upTo: Infinity, rate: 0.48 },
];

export function bracketsForNation(nation: GbNation): GbBracketRow[] {
  return nation === "scotland" ? SCOTLAND_BRACKETS_2026 : RUK_BRACKETS_2026;
}

// ------------------------------------------------------- Personal Allowance ---

export const PERSONAL_ALLOWANCE_2026 = 12570;
export const ALLOWANCE_TAPER_START = 100000;
/** Allowance falls by £1 for every £2 of adjusted net income above £100,000; zero at £125,140. */
export const ALLOWANCE_TAPER_RATE = 0.5;

/**
 * Personal Allowance after the taper. `adjustedNetIncome` is proxied by
 * gross pay less any salary-sacrifice pension (the figure HMRC uses is
 * adjusted net income; other adjustments such as Gift Aid are out of
 * scope and the proxy is stated wherever the result is shown).
 */
export function personalAllowance(adjustedNetIncome: number, taxCodeAllowance: number = PERSONAL_ALLOWANCE_2026): number {
  const excess = Math.max(0, adjustedNetIncome - ALLOWANCE_TAPER_START);
  return Math.max(0, roundToCents(taxCodeAllowance - excess * ALLOWANCE_TAPER_RATE));
}

export interface ParsedTaxCode {
  /** Allowance in £ (digits × £10). */
  allowance: number;
  /** Nation implied by the code prefix: S = Scotland, C = Wales, none = England/NI. */
  prefixNation: "scotland" | "wales" | "england";
  raw: string;
}

/**
 * Parse a standard cumulative tax code such as 1257L or S1257L.
 * The digits are the allowance in tens of pounds (1257 → £12,570);
 * 0T parses to a £0 allowance, which is what that code means.
 * Non-standard codes (BR, D0, K codes) have no digits to parse and
 * throw — v1 does not guess at them. Week-1/month-1 suffixes (W1/M1/X)
 * are not modelled: a W1/M1 code is taxed non-cumulatively, so the
 * annual figure here would not match a payslip on that code.
 */
export function parseTaxCode(raw: string): ParsedTaxCode {
  const code = raw.trim().toUpperCase().replace(/\s+/g, "");
  const match = /^([SC]?)(\d+)([LMNT])?$/.exec(code);
  if (!match) {
    throw new Error(
      `Tax code "${raw}" is not a standard cumulative code (for example 1257L or S1257L). BR, D0 and K codes are not supported yet — check the code on your payslip or P45.`,
    );
  }
  const prefix = match[1];
  const digits = Number(match[2]);
  return {
    allowance: digits * 10,
    prefixNation: prefix === "S" ? "scotland" : prefix === "C" ? "wales" : "england",
    raw: code,
  };
}

/** Default tax code for a nation: S1257L in Scotland, 1257L elsewhere. */
export function defaultTaxCode(nation: GbNation): string {
  return nation === "scotland" ? "S1257L" : "1257L";
}

// ------------------------------------------------------------- Income Tax ---

/** Generic progressive tax on `amount` through a bracket table. */
export function progressiveTaxGB(amount: number, brackets: GbBracketRow[]): number {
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

/** Marginal (top) rate on the next pound of taxable income. */
export function marginalRateGB(taxableIncome: number, brackets: GbBracketRow[]): number {
  if (taxableIncome < 0) return brackets[0].rate;
  for (const row of brackets) {
    if (taxableIncome < row.upTo) return row.rate;
  }
  return brackets[brackets.length - 1].rate;
}

/**
 * (a) Annual Income Tax (cumulative). Taxable income = gross pay less
 * any pension contribution that reduces taxable pay (salary sacrifice
 * or net-pay arrangement) less the tapered Personal Allowance.
 */
export function incomeTaxAnnual(args: {
  grossAnnual: number;
  nation: GbNation;
  taxCodeAllowance?: number;
  pensionReducingTaxablePay?: number;
}): { taxableIncome: number; allowance: number; tax: number; marginal: number } {
  const pension = args.pensionReducingTaxablePay ?? 0;
  const adjustedNetIncome = Math.max(0, args.grossAnnual - pension);
  const allowance = personalAllowance(adjustedNetIncome, args.taxCodeAllowance ?? PERSONAL_ALLOWANCE_2026);
  const taxable = Math.max(0, roundToCents(adjustedNetIncome - allowance));
  const brackets = bracketsForNation(args.nation);
  return {
    taxableIncome: taxable,
    allowance,
    tax: progressiveTaxGB(taxable, brackets),
    marginal: marginalRateGB(taxable, brackets),
  };
}

// ------------------------------------------------- National Insurance (NI) ---

export const NI_PT_ANNUAL = 12570;
export const NI_UEL_ANNUAL = 50270;
export const NI_RATE_MAIN = 0.08; // PT → UEL
export const NI_RATE_ABOVE_UEL = 0.02; // above UEL
export const NI_LEL_ANNUAL = 6708; // earnings between LEL and PT count toward State Pension, cost nothing

/**
 * HMRC per-period Class 1 thresholds (Category A), 2026/27.
 * Weekly and monthly are published on the GOV.UK employers rates page
 * (£242/£967 weekly, £1,048/£4,189 monthly). Fortnightly and 4-weekly
 * are the weekly thresholds × 2 and × 4 — HMRC's published convention
 * for those pay periods (2 × £242 = £484, 4 × £242 = £968;
 * 2 × £967 = £1,934, 4 × £967 = £3,868).
 */
export const NI_THRESHOLDS_PER_PERIOD: Record<Frequency, { pt: number; uel: number }> = {
  weekly: { pt: 242, uel: 967 },
  fortnightly: { pt: 484, uel: 1934 },
  biweekly: { pt: 484, uel: 1934 },
  "four-weekly": { pt: 968, uel: 3868 },
  monthly: { pt: 1048, uel: 4189 },
  semimonthly: { pt: 0, uel: 0 }, // not a UK pay frequency — the adapter rejects it
};

/**
 * (b) Employee National Insurance (Class 1, Category A) on ONE pay
 * period: 8% on pay above the Primary Threshold up to the Upper
 * Earnings Limit, 2% above the UEL, 0% below the PT. Non-cumulative —
 * each period stands alone, so a bonus week pays NI on that week's pay.
 * `niablePayPeriod` is the pay in the period after any salary-sacrifice
 * pension (other pension arrangements do not reduce NI).
 */
export function niForPeriod(args: { grossPeriod: number; frequency: Frequency }): number {
  const thresholds = NI_THRESHOLDS_PER_PERIOD[args.frequency];
  if (!thresholds || thresholds.pt === 0) {
    throw new Error(
      `Pay frequency "${args.frequency}" is not a UK pay frequency. Use weekly, fortnightly, 4-weekly or monthly.`,
    );
  }
  const gross = Math.max(0, args.grossPeriod);
  const mainBand = Math.max(0, Math.min(gross, thresholds.uel) - thresholds.pt);
  const aboveUel = Math.max(0, gross - thresholds.uel);
  return roundToCents(mainBand * NI_RATE_MAIN + aboveUel * NI_RATE_ABOVE_UEL);
}

/** NI on a full year at even pay: per-period NI × periods. */
export function niAnnual(grossAnnual: number, frequency: Frequency): number {
  const periods = PERIODS_PER_YEAR[frequency];
  return roundToCents(niForPeriod({ grossPeriod: grossAnnual / periods, frequency }) * periods);
}

/** NI marginal rate on the next pound in this period (8% below the UEL, 2% above, 0% below the PT). */
export function niMarginalRate(grossPeriod: number, frequency: Frequency): number {
  const thresholds = NI_THRESHOLDS_PER_PERIOD[frequency];
  if (!thresholds || thresholds.pt === 0) return 0;
  if (grossPeriod <= thresholds.pt) return 0;
  if (grossPeriod <= thresholds.uel) return NI_RATE_MAIN;
  return NI_RATE_ABOVE_UEL;
}

// ------------------------------------------------------------ Student loan ---

export type StudentLoanPlan = "none" | "plan-1" | "plan-2" | "plan-4" | "plan-5";

export const STUDENT_LOAN_PLANS: Record<Exclude<StudentLoanPlan, "none">, { threshold: number; rate: number; label: string }> = {
  "plan-1": { threshold: 26900, rate: 0.09, label: "Plan 1" },
  "plan-2": { threshold: 29385, rate: 0.09, label: "Plan 2" },
  "plan-4": { threshold: 33795, rate: 0.09, label: "Plan 4 (Scotland)" },
  "plan-5": { threshold: 25000, rate: 0.09, label: "Plan 5" },
};

export const POSTGRADUATE_LOAN_THRESHOLD = 21000;
export const POSTGRADUATE_LOAN_RATE = 0.06;

/**
 * Student loan repayment for a full year: 9% of income above the plan
 * threshold (6% above £21,000 for a Postgraduate Loan, charged ON TOP
 * of any undergraduate plan). Thresholds verified directly on gov.uk
 * 2026-12-10. Repayment is on gross income before tax and other
 * deductions, and does not reduce taxable income or NI.
 * Note: on a real payslip this is worked out per pay period against
 * the period threshold and rounded down to whole pounds, so a payslip
 * can differ from this annual figure by a few pounds.
 */
export function studentLoanAnnual(args: {
  grossAnnual: number;
  plan: StudentLoanPlan;
  postgraduateLoan?: boolean;
}): { planRepayment: number; postgraduateRepayment: number; total: number } {
  const gross = Math.max(0, args.grossAnnual);
  let planRepayment = 0;
  if (args.plan !== "none") {
    const p = STUDENT_LOAN_PLANS[args.plan];
    planRepayment = mulRate(Math.max(0, gross - p.threshold), p.rate);
  }
  const postgraduateRepayment = args.postgraduateLoan
    ? mulRate(Math.max(0, gross - POSTGRADUATE_LOAN_THRESHOLD), POSTGRADUATE_LOAN_RATE)
    : 0;
  return { planRepayment, postgraduateRepayment, total: roundToCents(planRepayment + postgraduateRepayment) };
}

// ------------------------------------------------------- Workplace pension ---

export const PENSION_QUALIFYING_EARNINGS_LOWER = 6240;
export const PENSION_QUALIFYING_EARNINGS_UPPER = 50270;
/** Auto-enrolment minimums: total 8% of qualifying earnings, employer at least 3%, employee typically 5%. */
export const PENSION_MIN_TOTAL_RATE = 0.08;
export const PENSION_MIN_EMPLOYER_RATE = 0.03;

export type PensionArrangement = "relief-at-source" | "net-pay" | "salary-sacrifice";

export const PENSION_ARRANGEMENT_LABELS: Record<PensionArrangement, string> = {
  "relief-at-source": "Relief at source (from net pay)",
  "net-pay": "Net pay arrangement (before tax)",
  "salary-sacrifice": "Salary sacrifice (before tax and NI)",
};

/** Qualifying earnings for auto-enrolment: pay between £6,240 and £50,270. */
export function qualifyingEarnings(grossAnnual: number): number {
  return clamp(Math.min(Math.max(0, grossAnnual), PENSION_QUALIFYING_EARNINGS_UPPER) - PENSION_QUALIFYING_EARNINGS_LOWER, 0, PENSION_QUALIFYING_EARNINGS_UPPER - PENSION_QUALIFYING_EARNINGS_LOWER);
}

/**
 * Workplace pension from an employee % of QUALIFYING EARNINGS.
 * Returns the gross contribution, the amount that reduces taxable pay
 * (salary sacrifice and net-pay only), the amount that reduces NI-able
 * pay (salary sacrifice only), and the cost to the employee's take-home
 * pay (relief at source: 80% of the gross contribution, because the
 * scheme adds basic-rate relief; the other arrangements: the full
 * contribution, with the tax/NI saving already reflected in the tax
 * and NI figures).
 */
export function pensionAnnual(args: {
  grossAnnual: number;
  employeePercent: number; // e.g. 5 for 5% — an OPTIONAL user input, never a default
  arrangement: PensionArrangement;
}): {
  grossContribution: number;
  reducesTaxablePay: number;
  reducesNiPay: number;
  employeeCost: number;
} {
  const grossContribution = mulRate(qualifyingEarnings(args.grossAnnual), args.employeePercent / 100);
  const reducesTaxablePay = args.arrangement === "relief-at-source" ? 0 : grossContribution;
  const reducesNiPay = args.arrangement === "salary-sacrifice" ? grossContribution : 0;
  const employeeCost = args.arrangement === "relief-at-source"
    ? roundToCents(grossContribution * 0.8)
    : grossContribution;
  return { grossContribution, reducesTaxablePay, reducesNiPay, employeeCost };
}

// ------------------------------------------------------------- Overtime (GB) ---

export interface GbOvertimeInput {
  hourlyRate: number;
  regularHoursPerWeek: number;
  overtimeHoursPerWeek: number;
  /** Contractual multiplier — REQUIRED. There is no statutory 1.5× in the UK. */
  multiplier: number;
}

export interface GbOvertimeResult {
  regularPay: number;
  overtimePay: number;
  overtimePremium: number; // amount above the regular rate
  totalWeekly: number;
}

/**
 * UK overtime pay: the multiplier comes from the employment contract
 * or collective agreement, not from statute. There is no UK equivalent
 * of the US FLSA 1.5× over 40 hours — the caller must supply the
 * contractual multiplier (commonly 1.5×, but it is a contract term).
 * Overtime is ordinary pay for tax and NI: no separate overtime rate.
 */
export function overtimePayGB(input: GbOvertimeInput): GbOvertimeResult {
  if (!Number.isFinite(input.multiplier) || input.multiplier < 1) {
    throw new Error("Overtime multiplier is a contractual term — enter the rate from your contract (for example 1.5 for time-and-a-half).");
  }
  const regularPay = roundToCents(input.hourlyRate * input.regularHoursPerWeek);
  const overtimePay = roundToCents(input.hourlyRate * input.overtimeHoursPerWeek * input.multiplier);
  return {
    regularPay,
    overtimePay,
    overtimePremium: roundToCents(input.hourlyRate * input.overtimeHoursPerWeek * (input.multiplier - 1)),
    totalWeekly: roundToCents(regularPay + overtimePay),
  };
}
