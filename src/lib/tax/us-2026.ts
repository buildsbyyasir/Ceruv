/**
 * United States federal payroll tax rules — tax year 2026.
 *
 * VERIFIED 2026-12-10 from official IRS / DOL sources (see
 * ~/workspace/ceruv/research/tax-2026-verified.md for the full write-up
 * with a source URL per fact). Do NOT change a number here without
 * re-checking it against the cited official source and updating
 * `verifiedAt` + the methodology changelog.
 *
 * Two calculations are kept strictly separate, because the IRS does:
 *   (a) ANNUAL INCOME-TAX LIABILITY — brackets + standard deduction.
 *   (b) PER-PAYCHECK WITHHOLDING — IRS Publication 15-T Worksheet 1A
 *       (Percentage Method). They coincide only in clean cases.
 *
 * Dataset version: us-2026.1
 * Sources:
 *  - Brackets + standard deductions: IRS IR-2025-103 (9 Oct 2025),
 *    Rev. Proc. 2025-32 — https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill
 *  - Withholding tables: IRS Pub. 15-T (2026) — https://www.irs.gov/publications/p15t/index.html
 *  - FICA: IRS Pub. 15 (2026), Topic 751 — https://www.irs.gov/publications/p15 , https://www.irs.gov/taxtopics/tc751
 *  - Additional Medicare Tax: IRS Topic 751 + Q&A — https://www.irs.gov/node/17096
 *  - FLSA overtime: DOL Fact Sheet #23 — https://www.dol.gov/agencies/whd/fact-sheets/23-flsa-overtime-pay
 *  - Qualified overtime deduction: IRS FS-2026-13 (Aug 2026) — https://www.irs.gov/pub/taxpros/fs-2026-13.pdf
 *  - Supplemental wages (bonus): IRS Pub. 15 (2026) §7 — https://www.irs.gov/pub/irs-pdf/p15.pdf
 *    (flat 22%; 37% on supplemental wages over $1M in the calendar year)
 */

import { clamp, mulRate, PERIODS_PER_YEAR, roundToCents, type Frequency } from "../money";

export const US_2026_DATASET_VERSION = "us-2026.1";
export const US_2026_TAX_YEAR = 2026;
export const US_2026_VERIFIED_AT = "2026-12-10";

export const US_2026_SOURCES: { label: string; url: string }[] = [
  { label: "IRS IR-2025-103 — 2026 inflation adjustments (brackets, standard deduction)", url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill" },
  { label: "IRS Publication 15-T (2026) — Federal Income Tax Withholding Methods", url: "https://www.irs.gov/publications/p15t/index.html" },
  { label: "IRS Publication 15 (2026) — Employer's Tax Guide (FICA, supplemental wages §7)", url: "https://www.irs.gov/publications/p15" },
  { label: "IRS Topic 751 — Social Security and Medicare Withholding Rates", url: "https://www.irs.gov/taxtopics/tc751" },
  { label: "IRS — Additional Medicare Tax Q&A", url: "https://www.irs.gov/node/17096" },
  { label: "DOL Fact Sheet #23 — FLSA overtime pay", url: "https://www.dol.gov/agencies/whd/fact-sheets/23-flsa-overtime-pay" },
  { label: "IRS FS-2026-13 — No tax on overtime deduction", url: "https://www.irs.gov/pub/taxpros/fs-2026-13.pdf" },
];

export type FilingStatus = "single" | "married-joint" | "head-of-household" | "married-separate";

export const FILING_STATUS_LABELS: Record<FilingStatus, string> = {
  single: "Single",
  "married-joint": "Married filing jointly",
  "head-of-household": "Head of household",
  "married-separate": "Married filing separately",
};

export const STANDARD_DEDUCTIONS_2026: Record<FilingStatus, number> = {
  single: 16100,
  "married-joint": 32200,
  "head-of-household": 24150,
  "married-separate": 16100,
};

export function standardDeduction(status: FilingStatus): number {
  return STANDARD_DEDUCTIONS_2026[status];
}

/** One progressive-tax threshold row: `rate` applies to income up to `upTo`. */
export interface BracketRow {
  upTo: number; // Infinity for the top row
  rate: number;
}

/** 2026 federal income-tax brackets on TAXABLE income (Rev. Proc. 2025-32 §4.01). */
export const LIABILITY_BRACKETS_2026: Record<FilingStatus, BracketRow[]> = {
  single: [
    { upTo: 12400, rate: 0.1 }, { upTo: 50400, rate: 0.12 }, { upTo: 105700, rate: 0.22 },
    { upTo: 201775, rate: 0.24 }, { upTo: 256225, rate: 0.32 }, { upTo: 640600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  "married-joint": [
    { upTo: 24800, rate: 0.1 }, { upTo: 100800, rate: 0.12 }, { upTo: 211400, rate: 0.22 },
    { upTo: 403550, rate: 0.24 }, { upTo: 512450, rate: 0.32 }, { upTo: 768700, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  "head-of-household": [
    { upTo: 17700, rate: 0.1 }, { upTo: 67450, rate: 0.12 }, { upTo: 105700, rate: 0.22 },
    { upTo: 201750, rate: 0.24 }, { upTo: 256200, rate: 0.32 }, { upTo: 640600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  "married-separate": [
    { upTo: 12400, rate: 0.1 }, { upTo: 50400, rate: 0.12 }, { upTo: 105700, rate: 0.22 },
    { upTo: 201775, rate: 0.24 }, { upTo: 256225, rate: 0.32 }, { upTo: 384350, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
};

/**
 * 2026 Pub. 15-T Percentage Method tables, on ADJUSTED annual wage
 * (Worksheet 1A). These are the liability tables shifted by the Worksheet
 * 1A line-1g amount ($8,600, or $12,900 for married filing jointly) —
 * do NOT present line 1g as the standard deduction.
 */
export const WITHHOLDING_BRACKETS_2026: Record<FilingStatus, BracketRow[]> = {
  single: [
    { upTo: 7500, rate: 0 }, { upTo: 19900, rate: 0.1 }, { upTo: 57900, rate: 0.12 },
    { upTo: 113200, rate: 0.22 }, { upTo: 209275, rate: 0.24 }, { upTo: 263725, rate: 0.32 },
    { upTo: 648100, rate: 0.35 }, { upTo: Infinity, rate: 0.37 },
  ],
  "married-separate": [
    { upTo: 7500, rate: 0 }, { upTo: 19900, rate: 0.1 }, { upTo: 57900, rate: 0.12 },
    { upTo: 113200, rate: 0.22 }, { upTo: 209275, rate: 0.24 }, { upTo: 263725, rate: 0.32 },
    { upTo: 648100, rate: 0.35 }, { upTo: Infinity, rate: 0.37 },
  ],
  "married-joint": [
    { upTo: 19300, rate: 0 }, { upTo: 44100, rate: 0.1 }, { upTo: 120100, rate: 0.12 },
    { upTo: 230700, rate: 0.22 }, { upTo: 422850, rate: 0.24 }, { upTo: 531750, rate: 0.32 },
    { upTo: 788000, rate: 0.35 }, { upTo: Infinity, rate: 0.37 },
  ],
  "head-of-household": [
    { upTo: 15550, rate: 0 }, { upTo: 33250, rate: 0.1 }, { upTo: 83000, rate: 0.12 },
    { upTo: 121250, rate: 0.22 }, { upTo: 217300, rate: 0.24 }, { upTo: 271750, rate: 0.32 },
    { upTo: 656150, rate: 0.35 }, { upTo: Infinity, rate: 0.37 },
  ],
};

/**
 * One row of a Pub. 15-T Percentage Method table, transcribed as printed:
 * `base` is the tentative withholding at the row floor (`upTo` of the
 * previous row), `rate` applies to the excess over that floor. Bases are
 * stored explicitly (not derived by chaining) because the IRS prints two
 * as-printed rounding differences in the Step-2 Single schedule:
 * the 32% base is $20,512.00 (arithmetic chaining gives $20,512.12) and
 * the 37% base is $96,489.63 (chaining from the printed 32% base gives
 * $96,489.45). Transcribed as printed — do NOT "correct" them.
 */
export interface WithholdingTableRow {
  upTo: number; // Infinity for the top row
  base: number; // tentative withholding at the row floor
  rate: number;
}

/**
 * 2026 Pub. 15-T §1 "Form W-4, Step 2, Checkbox" Percentage Method
 * tables, on ADJUSTED annual wage (Worksheet 1A with line 1g = $0).
 * Source: IRS Pub. 15-T (2026) p. 12, transcribed line-by-line in
 * verification 02 (p15t--2026.pdf); cross-checked against #48 dataset §5.
 * Pub. 15-T prints only three schedules — Married Filing Jointly,
 * Single or Married Filing Separately, Head of Household — so MFS
 * shares the Single schedule, exactly as the IRS prints it.
 */
const STEP2_SINGLE_OR_MFS: WithholdingTableRow[] = [
  { upTo: 8050, base: 0, rate: 0 }, { upTo: 14250, base: 0, rate: 0.1 },
  { upTo: 33250, base: 620, rate: 0.12 }, { upTo: 60900, base: 2900, rate: 0.22 },
  { upTo: 108938, base: 8983, rate: 0.24 }, { upTo: 136163, base: 20512, rate: 0.32 },
  { upTo: 328350, base: 29224, rate: 0.35 }, { upTo: Infinity, base: 96489.63, rate: 0.37 },
];
const STEP2_MFJ: WithholdingTableRow[] = [
  { upTo: 16100, base: 0, rate: 0 }, { upTo: 28500, base: 0, rate: 0.1 },
  { upTo: 66500, base: 1240, rate: 0.12 }, { upTo: 121800, base: 5800, rate: 0.22 },
  { upTo: 217875, base: 17966, rate: 0.24 }, { upTo: 272325, base: 41024, rate: 0.32 },
  { upTo: 400450, base: 58448, rate: 0.35 }, { upTo: Infinity, base: 103291.75, rate: 0.37 },
];
const STEP2_HOH: WithholdingTableRow[] = [
  { upTo: 12075, base: 0, rate: 0 }, { upTo: 20925, base: 0, rate: 0.1 },
  { upTo: 45800, base: 885, rate: 0.12 }, { upTo: 64925, base: 3870, rate: 0.22 },
  { upTo: 112950, base: 8077.5, rate: 0.24 }, { upTo: 140175, base: 19603.5, rate: 0.32 },
  { upTo: 332375, base: 28315.5, rate: 0.35 }, { upTo: Infinity, base: 95585.5, rate: 0.37 },
];

export const WITHHOLDING_STEP2_BRACKETS_2026: Record<FilingStatus, WithholdingTableRow[]> = {
  single: STEP2_SINGLE_OR_MFS,
  "married-separate": STEP2_SINGLE_OR_MFS,
  "married-joint": STEP2_MFJ,
  "head-of-household": STEP2_HOH,
};

/** Tentative annual withholding from an explicit-base table (see WithholdingTableRow). */
export function tableWithholding(adjustedAnnualWage: number, rows: WithholdingTableRow[]): number {
  if (adjustedAnnualWage <= 0) return 0;
  let lower = 0;
  for (const row of rows) {
    if (adjustedAnnualWage < row.upTo || row.upTo === Infinity) {
      return roundToCents(row.base + row.rate * (adjustedAnnualWage - lower));
    }
    lower = row.upTo;
  }
  return 0;
}

/** Generic progressive tax on `amount` through a bracket table. */
export function progressiveTax(amount: number, brackets: BracketRow[]): number {
  if (amount <= 0) return 0;
  let tax = 0;
  let lower = 0;
  for (const row of brackets) {
    if (amount <= lower) break;
    const taxableInRow = Math.min(amount, row.upTo) - lower;
    tax += taxableInRow * row.rate;
    lower = row.upTo;
  }
  return roundToCents(tax);
}

/** Marginal (top) rate on the next dollar of taxable income. */
export function marginalRate(taxableIncome: number, brackets: BracketRow[]): number {
  if (taxableIncome < 0) return brackets[0].rate;
  for (const row of brackets) {
    if (taxableIncome < row.upTo) return row.rate;
  }
  return brackets[brackets.length - 1].rate;
}

/**
 * (a) Annual federal income-tax LIABILITY.
 * taxable = gross - standard deduction - additional deductions (e.g. W-4
 * Step 4(b) amount the filer expects to claim, or a qualified-OT deduction).
 */
export function annualFederalLiability(args: {
  grossAnnual: number;
  status: FilingStatus;
  additionalDeductionsAnnual?: number;
}): { taxableIncome: number; liability: number; marginal: number; effectiveOnGross: number } {
  const taxable = Math.max(0, roundToCents(args.grossAnnual - standardDeduction(args.status) - (args.additionalDeductionsAnnual ?? 0)));
  const liability = progressiveTax(taxable, LIABILITY_BRACKETS_2026[args.status]);
  return {
    taxableIncome: taxable,
    liability,
    marginal: marginalRate(taxable, LIABILITY_BRACKETS_2026[args.status]),
    effectiveOnGross: args.grossAnnual > 0 ? roundToCents(liability / args.grossAnnual) : 0,
  };
}

/** Worksheet 1A line-1g amount: $12,900 MFJ, $8,600 otherwise, $0 if Step 2 checked. */
export function worksheet1g(status: FilingStatus, step2Checked: boolean): number {
  if (step2Checked) return 0;
  return status === "married-joint" ? 12900 : 8600;
}

export interface WithholdingInput {
  /** Annualized taxable wages for federal withholding (gross minus pre-tax 401(k) etc.). */
  annualTaxableWages: number;
  status: FilingStatus;
  frequency: Frequency;
  step2Checked?: boolean;
  step4aOtherIncomeAnnual?: number;
  step4bDeductionsAnnual?: number;
  step3CreditsAnnual?: number;
  step4cExtraPerPeriod?: number;
}

/**
 * (b) Per-paycheck federal WITHHOLDING — Pub. 15-T (2026) Worksheet 1A,
 * Percentage Method. Returns the annual withholding and the per-period
 * amount. Per-period amounts are rounded to the cent; the annual figure
 * is authoritative (Pub. 15-T permits whole-dollar rounding by employers,
 * Ceruv uses cents so paychecks sum to the annual total).
 *
 * If Step 2 (two jobs / spouse works) is checked, the separate
 * Step-2-Checkbox tables (Pub. 15-T §1) are used, with line 1g = $0 —
 * an exact lookup, not an approximation. `step2Approximation` is kept
 * for callers and is always false now; it used to be true while the
 * Step-2 tables were not yet in this dataset.
 */
export function federalWithholding(input: WithholdingInput): {
  adjustedAnnualWage: number;
  annualWithholding: number;
  perPeriodWithholding: number;
  step2Approximation: boolean;
} {
  const periods = PERIODS_PER_YEAR[input.frequency];
  const step2 = input.step2Checked ?? false;
  const adjusted = Math.max(
    0,
    roundToCents(
      input.annualTaxableWages +
        (input.step4aOtherIncomeAnnual ?? 0) -
        (input.step4bDeductionsAnnual ?? 0) -
        worksheet1g(input.status, step2),
    ),
  );
  const annual = step2
    ? tableWithholding(adjusted, WITHHOLDING_STEP2_BRACKETS_2026[input.status])
    : progressiveTax(adjusted, WITHHOLDING_BRACKETS_2026[input.status]);
  const perPeriod = Math.max(
    0,
    roundToCents(annual / periods - (input.step3CreditsAnnual ?? 0) / periods + (input.step4cExtraPerPeriod ?? 0)),
  );
  return { adjustedAnnualWage: adjusted, annualWithholding: annual, perPeriodWithholding: perPeriod, step2Approximation: false };
}

// ---------------------------------------------------------------- FICA ---

export const SS_RATE = 0.062;
export const SS_WAGE_BASE_2026 = 184500;
export const SS_MAX_2026 = 11439;
export const MEDICARE_RATE = 0.0145;
export const ADDITIONAL_MEDICARE_RATE = 0.009;
/** Employer WITHHOLDING trigger for Additional Medicare: wages over $200,000 in the year, any filing status. */
export const ADDITIONAL_MEDICARE_WITHHOLDING_THRESHOLD = 200000;
/** Actual LIABILITY thresholds (not indexed): single/HoH $200k, MFJ $250k combined, MFS $125k. */
export const ADDITIONAL_MEDICARE_LIABILITY_THRESHOLDS: Record<FilingStatus, number> = {
  single: 200000,
  "head-of-household": 200000,
  "married-joint": 250000,
  "married-separate": 125000,
};

export interface FicaResult {
  socialSecurity: number;
  medicare: number;
  additionalMedicare: number;
  total: number;
  ssWages: number; // wages subject to Social Security this period/year
}

/** FICA on one paycheck, given YTD wages already paid by this employer. */
export function ficaForPeriod(args: { grossPeriod: number; ytdWagesBefore: number }): FicaResult {
  const ssWages = clamp(args.ytdWagesBefore + args.grossPeriod, 0, SS_WAGE_BASE_2026) - clamp(args.ytdWagesBefore, 0, SS_WAGE_BASE_2026);
  const socialSecurity = mulRate(Math.max(0, ssWages), SS_RATE);
  const medicare = mulRate(args.grossPeriod, MEDICARE_RATE);
  const addlBase =
    Math.max(0, args.ytdWagesBefore + args.grossPeriod - ADDITIONAL_MEDICARE_WITHHOLDING_THRESHOLD) -
    Math.max(0, args.ytdWagesBefore - ADDITIONAL_MEDICARE_WITHHOLDING_THRESHOLD);
  const additionalMedicare = mulRate(Math.max(0, addlBase), ADDITIONAL_MEDICARE_RATE);
  return { socialSecurity, medicare, additionalMedicare, total: roundToCents(socialSecurity + medicare + additionalMedicare), ssWages: roundToCents(Math.max(0, ssWages)) };
}

/** FICA on a full year's wages (ytdBefore = 0). */
export function ficaAnnual(grossAnnual: number): FicaResult {
  return ficaForPeriod({ grossPeriod: grossAnnual, ytdWagesBefore: 0 });
}

/**
 * Which paycheck of the year first hits the Social Security wage-base cap.
 * Returns null if the cap is never reached. Paycheck numbering is 1-based
 * and assumes equal paychecks; YTD wages count toward the cap.
 */
export function ssCapPaycheckIndex(args: { grossPerPeriod: number; periodsPerYear: number; ytdWagesBefore?: number }): number | null {
  const ytd = args.ytdWagesBefore ?? 0;
  if (ytd >= SS_WAGE_BASE_2026 || args.grossPerPeriod <= 0) return null;
  const remaining = SS_WAGE_BASE_2026 - ytd;
  const n = Math.ceil(remaining / args.grossPerPeriod);
  return n >= 1 && n <= args.periodsPerYear ? n : null;
}

// ------------------------------------------------------- FLSA overtime ---

export interface OvertimeInput {
  hourlyRate: number;
  regularHoursPerWeek: number; // usually 40
  overtimeHoursPerWeek: number; // hours over 40 in the workweek
  multiplier?: number; // 1.5 default (FLSA), 2 for double time
  doubleTimeHoursPerWeek?: number;
  nonexempt?: boolean; // FLSA overtime applies only to nonexempt employees
}

export interface OvertimeResult {
  regularPay: number;
  overtimePay: number; // full OT pay at the multiplier (incl. the regular rate)
  overtimePremium: number; // amount ABOVE the regular rate — the only part that can be "qualified OT"
  doubleTimePay: number;
  totalWeekly: number;
  qualifiedPremiumWeekly: number; // FLSA-required premium: OT hours x 1/2 x regular rate
}

/**
 * FLSA overtime (DOL Fact Sheet #23): nonexempt employees, 1.5x the regular
 * rate for hours over 40 in a fixed 168-hour workweek. Exempt employees get
 * no FLSA overtime — the caller must confirm nonexempt status.
 */
export function overtimePay(input: OvertimeInput): OvertimeResult {
  const mult = input.multiplier ?? 1.5;
  const regularPay = roundToCents(input.hourlyRate * input.regularHoursPerWeek);
  const overtimePay = roundToCents(input.hourlyRate * input.overtimeHoursPerWeek * mult);
  const premium = roundToCents(input.hourlyRate * input.overtimeHoursPerWeek * (mult - 1));
  const doubleTimePay = roundToCents(input.hourlyRate * (input.doubleTimeHoursPerWeek ?? 0) * 2);
  // Qualified OT (OBBBA) counts only the FLSA-required "half" of time-and-a-half.
  const qualifiedPremiumWeekly = input.nonexempt === false ? 0 : roundToCents(input.hourlyRate * input.overtimeHoursPerWeek * 0.5);
  return {
    regularPay,
    overtimePay,
    overtimePremium: premium,
    doubleTimePay,
    totalWeekly: roundToCents(regularPay + overtimePay + doubleTimePay),
    qualifiedPremiumWeekly,
  };
}

// ------------------------------------------- Qualified overtime deduction ---

/**
 * Qualified overtime deduction (OBBBA, IRC §225; IRS FS-2026-13).
 * A below-the-line deduction claimed on the ANNUAL return (Schedule 1-A),
 * tax years 2025–2028 only — NOT an exclusion from income, NOT exempt
 * from withholding or FICA. Default engine behaviour: withhold on full
 * wages; show this as an annual-return saving. The filer gets it in the
 * paycheck only by putting the expected deduction on W-4 Step 4(b).
 *
 * Cap: $12,500 per return, $25,000 joint. Phase-out above MAGI $150,000
 * ($300,000 joint).
 *
 * ⚠️ PHASE-OUT RATE FLAG — the $100 lost per full $1,000 of MAGI over the
 * threshold comes from IRC §225(b)(2) as quoted in Schedule 1-A-based
 * references; FS-2026-13 itself states only the thresholds and refers to
 * Schedule 1-A. RE-VERIFY against the final Schedule 1-A instructions
 * before relying on the phase-out in a shipped product. The formula is
 * implemented exactly as documented in the research file so the test
 * vector (Ex. 4) pins it, and the result carries `phaseOutUnverified: true`.
 */
export function qualifiedOTDeduction(args: {
  qualifiedPremiumAnnual: number; // annual FLSA "half" premium (W-2 Box 12, Code TT amount)
  status: FilingStatus;
  magiAnnual: number;
  flsaEligible: boolean;
}): { deductible: number; capped: number; phaseOutReduction: number; eligible: boolean; phaseOutUnverified: boolean; ineligibilityReason?: string } {
  const phaseOutUnverified = true;
  if (!args.flsaEligible) {
    return { deductible: 0, capped: 0, phaseOutReduction: 0, eligible: false, phaseOutUnverified, ineligibilityReason: "Only FLSA overtime-eligible (nonexempt) employees can claim it." };
  }
  if (args.status === "married-separate") {
    return { deductible: 0, capped: 0, phaseOutReduction: 0, eligible: false, phaseOutUnverified, ineligibilityReason: "Married filing separately is not eligible — the return must be filed jointly." };
  }
  const cap = args.status === "married-joint" ? 25000 : 12500;
  const capped = Math.min(Math.max(0, args.qualifiedPremiumAnnual), cap);
  const threshold = args.status === "married-joint" ? 300000 : 150000;
  const excess = Math.max(0, args.magiAnnual - threshold);
  const phaseOutReduction = Math.floor(excess / 1000) * 100;
  const deductible = Math.max(0, capped - phaseOutReduction);
  return { deductible, capped, phaseOutReduction, eligible: true, phaseOutUnverified };
}

/** Annual tax saving from a qualified-OT deduction, at the filer's marginal rate. */
export function qualifiedOTTaxSaving(args: { grossAnnual: number; status: FilingStatus; deductibleOT: number }): number {
  const before = annualFederalLiability({ grossAnnual: args.grossAnnual, status: args.status });
  const after = annualFederalLiability({ grossAnnual: args.grossAnnual, status: args.status, additionalDeductionsAnnual: args.deductibleOT });
  return roundToCents(before.liability - after.liability);
}

// ------------------------------------------------------------- Bonus tax ---

/**
 * Bonus / supplemental-wage withholding — IRS Pub. 15 (2026) §7.
 * Flat method: 22% federal withholding on the bonus (37% on the part of
 * the employee's supplemental wages over $1M in the calendar year).
 * Aggregate method: add the bonus to the regular wages for the pay period,
 * run Worksheet 1A on the total as if it were one regular paycheck, and
 * subtract the withholding already figured on the regular wages.
 * FICA applies to the bonus like any wage (SS cap / Additional Medicare
 * via YTD wages). Withholding is a prepayment only — the bonus is taxed
 * as ordinary income on the annual return.
 */
export function bonusWithholding(args: {
  bonus: number;
  annualSalary: number;
  status: FilingStatus;
  frequency: Frequency;
  ytdWagesBefore?: number;
  ytdSupplementalBefore?: number;
  step4bDeductionsAnnual?: number;
  step2Checked?: boolean;
}): {
  flatFederal: number;
  aggregateFederal: number;
  annualLiabilityOnBonus: number;
  fica: FicaResult;
  netFlat: number;
  netAggregate: number;
} {
  const ytdSupp = args.ytdSupplementalBefore ?? 0;
  const overMillion = Math.max(0, ytdSupp + args.bonus - 1_000_000);
  const underMillion = args.bonus - overMillion;
  const flatFederal = roundToCents(underMillion * 0.22 + overMillion * 0.37);
  const periods = PERIODS_PER_YEAR[args.frequency];
  const regularPerPeriod = args.annualSalary / periods;
  const regularWithholding = federalWithholding({
    annualTaxableWages: args.annualSalary,
    status: args.status,
    frequency: args.frequency,
    step2Checked: args.step2Checked,
    step4bDeductionsAnnual: args.step4bDeductionsAnnual,
  }).perPeriodWithholding;
  const combinedAnnual = (regularPerPeriod + args.bonus) * periods;
  const combinedWithholding = federalWithholding({
    annualTaxableWages: combinedAnnual,
    status: args.status,
    frequency: args.frequency,
    step2Checked: args.step2Checked,
    step4bDeductionsAnnual: args.step4bDeductionsAnnual,
  }).perPeriodWithholding;
  const aggregateFederal = roundToCents(Math.max(0, combinedWithholding - regularWithholding));
  const fica = ficaForPeriod({ grossPeriod: args.bonus, ytdWagesBefore: args.ytdWagesBefore ?? args.annualSalary });
  const liabilityBefore = annualFederalLiability({ grossAnnual: args.annualSalary, status: args.status }).liability;
  const liabilityAfter = annualFederalLiability({ grossAnnual: args.annualSalary + args.bonus, status: args.status }).liability;
  const annualLiabilityOnBonus = roundToCents(liabilityAfter - liabilityBefore);
  return {
    flatFederal,
    aggregateFederal,
    annualLiabilityOnBonus,
    fica,
    netFlat: roundToCents(args.bonus - flatFederal - fica.total),
    netAggregate: roundToCents(args.bonus - aggregateFederal - fica.total),
  };
}
