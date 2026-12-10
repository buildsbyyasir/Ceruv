/**
 * US overtime — weighted-average regular rate (DOL Fact Sheet #23;
 * 29 CFR 778.115), California daily / double-time overtime
 * (Labor Code §510; DIR DLSE Overtime FAQ), California state-tax
 * figures for the take-home section (FTB rate schedules, EDD Method B
 * supplemental rates, CA SDI), and a shared federal take-home helper.
 *
 * Dataset: usa-50 packages #08 / #39 / #37, v2026.1, verified 2026-12-10.
 *
 * Money: round each output line to the nearest cent, half-up, and only
 * at the end of that line. The weighted-average regular rate is carried
 * UNROUNDED through the premium step — rounding it first changes the
 * answer (see worked-examples #39 Vector 2: exact premium $60.60, not
 * the $60.63 you get by rounding the rate to $9.70 first).
 *
 * Withholding vs annual liability are kept separate: federal withholding
 * here is the Pub. 15-T (2026) Worksheet 1A per-paycheck estimate; the
 * California line is the FTB annual-liability estimate (rate schedules),
 * NOT a per-paycheck withholding figure — the difference settles on
 * Form 540. Where CA taxable income is $100,000 or less, the filed
 * return uses the FTB Tax Table, which is UNVERIFIED for 2026, so those
 * results must carry the footnote (see CA_TAX_TABLE_FOOTNOTE).
 *
 * CRITICAL — separately-paid overtime withholding (CA): overtime paid
 * separately is "other supplemental wages" at 6.6% (EDD DE 44 Rev. 52).
 * The 10.23% flat rate is for bonuses and stock options ONLY. Never
 * show 10.23% as an overtime rate.
 */

import { mulRate, roundToCents, type Frequency } from "../money";
import {
  ficaForPeriod,
  federalWithholding,
  type FilingStatus,
} from "./us-2026";

export const FEDERAL_MIN_WAGE = 7.25;
export const CA_MIN_WAGE_2026 = 16.9;
export const CA_EXEMPT_SALARY_2026 = 70304;
export const SS_WAGE_BASE_2026_OT = 184500;

/** Separately-paid overtime (CA, EDD DE 44): "other supplemental wages". */
export const CA_SUPPLEMENTAL_OVERTIME_RATE = 0.066;
/** Bonuses / stock options paid separately (CA, EDD DE 44). NOT overtime. */
export const CA_SUPPLEMENTAL_BONUS_RATE = 0.1023;
/** Federal supplemental wages paid separately (IRS Pub. 15 §7). */
export const FEDERAL_SUPPLEMENTAL_RATE = 0.22;
export const FEDERAL_SUPPLEMENTAL_RATE_OVER_1M = 0.37;

/** CA SDI 2026: 1.3% of all SDI-subject wages, no wage cap (EDD DE 3395). */
export const CA_SDI_RATE = 0.013;

export const CA_TAX_TABLE_FOOTNOTE =
  "California tax shown uses the FTB rate schedules; on a filed return, taxable income of $100,000 or less uses the FTB Tax Table, which may differ by a few dollars.";

export const FTB_TAX_TABLE_FOOTNOTE = CA_TAX_TABLE_FOOTNOTE;

// ------------------------------------------------- weighted average (FLSA) ---

export interface RateLine {
  label?: string;
  hours: number;
  rate: number;
}

export interface WeightedAverageResult {
  lines: { label: string; hours: number; rate: number; straightPay: number }[];
  straightTotal: number;
  totalHours: number;
  overtimeHours: number;
  /** Unrounded — carry full precision into the premium. */
  regularRate: number;
  regularRateDisplay: number;
  premium: number;
  gross: number;
  comparison: {
    highest: { rate: number; premium: number; total: number };
    lowest: { rate: number; premium: number; total: number };
    simpleAverage: { rate: number; premium: number; total: number };
  };
}

function premiumAt(rate: number, otHours: number, straightTotal: number): { rate: number; premium: number; total: number } {
  const premium = roundToCents(0.5 * rate * otHours);
  return { rate, premium, total: roundToCents(straightTotal + premium) };
}

/**
 * Weighted-average regular rate (DOL FS #23; 29 CFR 778.115).
 * `bonus` is an optional nondiscretionary bonus for the week, which the
 * FLSA requires inside the regular rate. Lines with 0 hours are ignored.
 * Throws on total hours 0, total hours > 168, negative hours/rates, or a
 * rate below $0. A rate below the $7.25 federal minimum is NOT thrown —
 * callers warn and still compute on the entered numbers (#39 N6).
 */
export function weightedAverageOvertime(
  lines: RateLine[],
  bonus = 0,
): WeightedAverageResult {
  const active = lines
    .filter((l) => l.hours > 0)
    .map((l, i) => ({
      label: l.label ?? `Job ${i + 1}`,
      hours: l.hours,
      rate: l.rate,
      straightPay: roundToCents(l.hours * l.rate),
    }));
  if (active.some((l) => l.hours < 0 || l.rate < 0 || !Number.isFinite(l.hours) || !Number.isFinite(l.rate))) {
    throw new Error("Hours and rates must be 0 or more.");
  }
  const totalHours = roundToCents(active.reduce((s, l) => s + l.hours, 0));
  if (totalHours === 0) throw new Error("Enter hours for at least one job.");
  if (totalHours > 168) throw new Error("A workweek is 168 hours. Check your hours.");
  if (bonus < 0) throw new Error("Bonus must be 0 or more.");
  const straightTotal = roundToCents(active.reduce((s, l) => s + l.straightPay, 0) + bonus);
  const overtimeHours = Math.max(0, roundToCents(totalHours - 40));
  const regularRate = straightTotal / totalHours;
  const premium = roundToCents(0.5 * regularRate * overtimeHours);
  const gross = roundToCents(straightTotal + premium);
  const rates = active.map((l) => l.rate);
  const highest = Math.max(...rates);
  const lowest = Math.min(...rates);
  const simpleAverage = rates.reduce((s, r) => s + r, 0) / rates.length;
  return {
    lines: active,
    straightTotal,
    totalHours,
    overtimeHours,
    regularRate,
    regularRateDisplay: roundToCents(regularRate),
    premium,
    gross,
    comparison: {
      highest: premiumAt(highest, overtimeHours, straightTotal),
      lowest: premiumAt(lowest, overtimeHours, straightTotal),
      simpleAverage: premiumAt(simpleAverage, overtimeHours, straightTotal),
    },
  };
}

// ------------------------------------------------ California overtime (§510) ---

export interface CaliforniaDay {
  hours: number;
  regularHours: number;
  overtimeHours: number; // 1.5×
  doubleTimeHours: number; // 2×
  dayPay: number;
}

export interface CaliforniaOvertimeResult {
  rate: number;
  days: CaliforniaDay[];
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
  doubleTimeHours: number;
  regularPay: number;
  overtimePay: number;
  doubleTimePay: number;
  gross: number;
  /** Premium above the regular rate (0.5× OT hours + 1.0× DT hours). */
  totalPremium: number;
  /** FLSA-required premium only — the only part that can count toward the
   *  federal "no tax on overtime" deduction. CA-only daily overtime and
   *  double time above the FLSA requirement do NOT qualify. */
  flsaPremium: number;
  caOnlyPremium: number;
  federalRegularHours: number;
  federalOvertimeHours: number;
  federalGross: number;
  californiaDifference: number;
  seventhDayIndex: number; // -1 when no 7th consecutive day
  triggers: string[];
}

/** DIR Q1: monthly salary × 12 ÷ 52 ÷ 40 = regular hourly rate. */
export function salaryToRegularRate(monthlySalary: number): number {
  if (monthlySalary <= 0) throw new Error("Monthly salary must be more than $0.");
  return (monthlySalary * 12) / 52 / 40;
}

/**
 * California overtime (Labor Code §510). `hoursPerDay` is 7 entries,
 * Day 1 first, in the user's workweek order. Each hour is counted once,
 * at the highest rate that applies to it. Order: (1) daily split per day
 * — first 8 regular, hours 9–12 at 1.5×, over 12 at 2×; on the 7th
 * consecutive day the first 8 are 1.5× and hours over 8 are 2× (the
 * ordinary daily split does not also apply); (2) weekly — regular hours
 * left after the daily split, beyond 40 in the week, move to 1.5×.
 * Paid-but-not-worked time must be entered as 0 hours worked.
 */
export function californiaOvertime(
  rate: number,
  hoursPerDay: number[],
): CaliforniaOvertimeResult {
  if (hoursPerDay.length !== 7) throw new Error("Enter hours for all 7 days of the workweek.");
  if (!Number.isFinite(rate) || rate <= 0) throw new Error("Hourly rate must be more than $0.");
  if (hoursPerDay.some((h) => !Number.isFinite(h) || h < 0 || h > 24)) {
    throw new Error("Hours per day must be between 0 and 24.");
  }
  const totalHours = roundToCents(hoursPerDay.reduce((s, h) => s + h, 0));
  if (totalHours === 0) throw new Error("Enter hours for at least one day.");
  if (totalHours > 168) throw new Error("A workweek is 168 hours. Check your hours.");

  // 7th consecutive day: every day from Day 1 worked, so Day 7 is the 7th.
  let consecutive = 0;
  for (const h of hoursPerDay) {
    if (h > 0) consecutive += 1;
    else break;
  }
  const seventhDayIndex = consecutive === 7 ? 6 : -1;

  const days: CaliforniaDay[] = hoursPerDay.map((h, i) => {
    let reg = 0;
    let ot = 0;
    let dt = 0;
    if (i === seventhDayIndex) {
      ot = Math.min(h, 8);
      dt = Math.max(h - 8, 0);
    } else {
      reg = Math.min(h, 8);
      ot = Math.min(Math.max(h - 8, 0), 4);
      dt = Math.max(h - 12, 0);
    }
    return {
      hours: h,
      regularHours: reg,
      overtimeHours: ot,
      doubleTimeHours: dt,
      dayPay: roundToCents(reg * rate + ot * rate * 1.5 + dt * rate * 2),
    };
  });

  let regularHours = days.reduce((s, d) => s + d.regularHours, 0);
  let overtimeHours = days.reduce((s, d) => s + d.overtimeHours, 0);
  const doubleTimeHours = days.reduce((s, d) => s + d.doubleTimeHours, 0);
  // Weekly overtime: regular hours beyond 40 move to 1.5×.
  if (regularHours > 40) {
    const weeklyOt = roundToCents(regularHours - 40);
    regularHours = 40;
    overtimeHours = roundToCents(overtimeHours + weeklyOt);
  }

  const regularPay = roundToCents(regularHours * rate);
  const overtimePay = roundToCents(overtimeHours * rate * 1.5);
  const doubleTimePay = roundToCents(doubleTimeHours * rate * 2);
  const gross = roundToCents(regularPay + overtimePay + doubleTimePay);

  const federalRegularHours = Math.min(totalHours, 40);
  const federalOvertimeHours = Math.max(0, roundToCents(totalHours - 40));
  const federalGross = roundToCents(federalRegularHours * rate + federalOvertimeHours * rate * 1.5);

  const totalPremium = roundToCents(overtimeHours * rate * 0.5 + doubleTimeHours * rate);
  const flsaPremium = roundToCents(federalOvertimeHours * rate * 0.5);
  const caOnlyPremium = roundToCents(totalPremium - flsaPremium);

  const triggers: string[] = [];
  days.forEach((d, i) => {
    if (i === seventhDayIndex) {
      if (d.overtimeHours > 0) triggers.push(`7th consecutive day: first ${d.overtimeHours} hours at 1.5×.`);
      if (d.doubleTimeHours > 0) triggers.push(`7th consecutive day: ${d.doubleTimeHours} hours over 8 at double time.`);
    } else {
      if (d.doubleTimeHours > 0) triggers.push(`Day ${i + 1}: ${d.doubleTimeHours} hour(s) over 12 at double time.`);
      else if (d.overtimeHours > 0 && d.hours > 8) triggers.push(`Day ${i + 1}: ${d.overtimeHours} hour(s) over 8 at 1.5×.`);
    }
  });
  return {
    rate,
    days,
    totalHours,
    regularHours,
    overtimeHours,
    doubleTimeHours,
    regularPay,
    overtimePay,
    doubleTimePay,
    gross,
    totalPremium,
    flsaPremium,
    caOnlyPremium,
    federalRegularHours,
    federalOvertimeHours,
    federalGross,
    californiaDifference: roundToCents(gross - federalGross),
    seventhDayIndex,
    triggers,
  };
}

// ------------------------------------------- separately-paid supplemental ---

/**
 * California withholding on a supplemental payment made SEPARATELY from
 * regular wages (EDD DE 44 Rev. 52 (1-26)). Overtime, commissions,
 * severance and vacation pay: 6.6%. Bonuses and stock options: 10.23%.
 * The flat rate allows no withholding allowances and is an employer
 * option alongside the aggregate method.
 */
export function caSupplementalWithholding(
  amount: number,
  kind: "overtime" | "bonus",
): { rate: number; withholding: number } {
  const rate = kind === "overtime" ? CA_SUPPLEMENTAL_OVERTIME_RATE : CA_SUPPLEMENTAL_BONUS_RATE;
  return { rate, withholding: mulRate(amount, rate) };
}

/** Federal flat withholding on separately-paid supplemental wages (Pub. 15 §7). */
export function federalSupplementalWithholding(
  amount: number,
  ytdSupplementalBefore = 0,
): { rate: number; withholding: number } {
  const overMillion = Math.max(0, ytdSupplementalBefore + amount - 1_000_000);
  const underMillion = amount - overMillion;
  return {
    rate: overMillion > 0 ? FEDERAL_SUPPLEMENTAL_RATE_OVER_1M : FEDERAL_SUPPLEMENTAL_RATE,
    withholding: roundToCents(underMillion * FEDERAL_SUPPLEMENTAL_RATE + overMillion * FEDERAL_SUPPLEMENTAL_RATE_OVER_1M),
  };
}

// ------------------------------------------------ California state tax -----

// FTB 2026 rate schedules (Form 540; #42 dataset v2026.1, VERIFIED).
// Thresholds are "taxable income over" points; rates apply to the band
// above each threshold. Plus a 1% surtax on taxable income over $1M.
type FtbSchedule = { thresholds: number[]; rates: number[]; bases: number[] };

const FTB_X_SINGLE: FtbSchedule = {
  thresholds: [0, 11456, 27157, 42861, 59498, 75197, 384109, 460927, 768213],
  rates: [0.01, 0.02, 0.04, 0.06, 0.08, 0.093, 0.103, 0.113, 0.123],
  bases: [0, 114.56, 428.58, 1056.74, 2054.96, 3310.88, 32039.7, 39951.95, 74675.27],
};
const FTB_Y_MFJ: FtbSchedule = {
  thresholds: [0, 22912, 54314, 85722, 118996, 150394, 768218, 921854, 1536426],
  rates: [0.01, 0.02, 0.04, 0.06, 0.08, 0.093, 0.103, 0.113, 0.123],
  bases: [0, 229.12, 857.16, 2113.48, 4109.92, 6621.76, 64079.39, 79903.9, 149350.54],
};
const FTB_Z_HOH: FtbSchedule = {
  thresholds: [0, 22927, 54316, 70018, 86654, 102356, 522385, 626864, 1044771],
  rates: [0.01, 0.02, 0.04, 0.06, 0.08, 0.093, 0.103, 0.113, 0.123],
  bases: [0, 229.27, 857.05, 1485.13, 2483.29, 3739.45, 42802.15, 53563.49, 100786.98],
};

export const CA_STANDARD_DEDUCTION_2026: Record<FilingStatus, number> = {
  single: 5900,
  "married-separate": 5900,
  "married-joint": 11800,
  "head-of-household": 11800,
};
export const CA_EXEMPTION_CREDIT_2026: Record<FilingStatus, number> = {
  single: 158,
  "married-separate": 158,
  "head-of-household": 158,
  "married-joint": 316,
};
export const CA_DEPENDENT_CREDIT_2026 = 491;

function ftbTax(taxable: number, schedule: FtbSchedule): number {
  if (taxable <= 0) return 0;
  let i = schedule.thresholds.length - 1;
  while (i > 0 && taxable <= schedule.thresholds[i]) i -= 1;
  let tax = schedule.bases[i] + (taxable - schedule.thresholds[i]) * schedule.rates[i];
  if (taxable > 1_000_000) tax += (taxable - 1_000_000) * 0.01; // 1% surtax (R&TC §17043)
  return roundToCents(tax);
}

/**
 * California ANNUAL income-tax liability estimate (FTB Schedules X/Y/Z,
 * #42 dataset v2026.1). This is the liability on a filed return — NOT
 * per-paycheck withholding (EDD Method B withholds on a different base
 * and usually runs slightly higher; the difference settles on Form 540).
 * `taxableIncome <= 100000` means the filed return uses the FTB Tax
 * Table, which is UNVERIFIED for 2026 — callers must show
 * CA_TAX_TABLE_FOOTNOTE whenever `usesTaxTableFootnote` is true.
 */
export function caAnnualLiability(args: {
  grossAnnual: number;
  status: FilingStatus;
  dependents?: number;
}): {
  taxableIncome: number;
  taxBeforeCredit: number;
  credit: number;
  liability: number;
  usesTaxTableFootnote: boolean;
} {
  const schedule =
    args.status === "married-joint" ? FTB_Y_MFJ : args.status === "head-of-household" ? FTB_Z_HOH : FTB_X_SINGLE;
  const taxableIncome = Math.max(0, roundToCents(args.grossAnnual - CA_STANDARD_DEDUCTION_2026[args.status]));
  const taxBeforeCredit = ftbTax(taxableIncome, schedule);
  const credit =
    CA_EXEMPTION_CREDIT_2026[args.status] + CA_DEPENDENT_CREDIT_2026 * (args.dependents ?? 0);
  const liability = Math.max(0, roundToCents(taxBeforeCredit - credit));
  return {
    taxableIncome,
    taxBeforeCredit,
    credit,
    liability,
    usesTaxTableFootnote: taxableIncome <= 100000,
  };
}

/** CA SDI 2026: 1.3% of wages, no cap. Employee only. */
export function caSDI(grossPeriod: number): number {
  return mulRate(grossPeriod, CA_SDI_RATE);
}

// --------------------------------------------------- shared take-home -----

export interface OvertimeTakeHomeInput {
  grossPeriod: number;
  frequency: Frequency;
  status: FilingStatus;
  step2Checked?: boolean;
  step3CreditsAnnual?: number;
  step4aOtherIncomeAnnual?: number;
  step4bDeductionsAnnual?: number;
  step4cExtraPerPeriod?: number;
  ytdWagesBefore?: number;
}

/**
 * Federal take-home estimate on a week's (or period's) gross: Pub. 15-T
 * Worksheet 1A withholding + FICA. Withholding is a per-paycheck
 * ESTIMATE, not the annual tax liability. If Step 2 is checked the
 * engine uses the separate Step-2-Checkbox tables (Pub. 15-T §1) with
 * line 1g = $0 — an exact lookup, not an approximation
 * (`step2Approximation` is kept for callers and is false).
 */
export function overtimeTakeHome(input: OvertimeTakeHomeInput): {
  annualisedGross: number;
  adjustedAnnualWage: number;
  federalWithholding: number;
  annualFederalWithholding: number;
  socialSecurity: number;
  medicare: number;
  additionalMedicare: number;
  ficaTotal: number;
  net: number;
  step2Approximation: boolean;
} {
  const periods =
    input.frequency === "weekly" ? 52 : input.frequency === "biweekly" ? 26 : input.frequency === "semimonthly" ? 24 : 12;
  const annualisedGross = roundToCents(input.grossPeriod * periods);
  const wh = federalWithholding({
    annualTaxableWages: annualisedGross,
    status: input.status,
    frequency: input.frequency,
    step2Checked: input.step2Checked,
    step4aOtherIncomeAnnual: input.step4aOtherIncomeAnnual,
    step4bDeductionsAnnual: input.step4bDeductionsAnnual,
    step3CreditsAnnual: input.step3CreditsAnnual,
    step4cExtraPerPeriod: input.step4cExtraPerPeriod,
  });
  const fica = ficaForPeriod({ grossPeriod: input.grossPeriod, ytdWagesBefore: input.ytdWagesBefore ?? 0 });
  const net = roundToCents(input.grossPeriod - wh.perPeriodWithholding - fica.total);
  return {
    annualisedGross,
    adjustedAnnualWage: wh.adjustedAnnualWage,
    federalWithholding: wh.perPeriodWithholding,
    annualFederalWithholding: wh.annualWithholding,
    socialSecurity: fica.socialSecurity,
    medicare: fica.medicare,
    additionalMedicare: fica.additionalMedicare,
    ficaTotal: fica.total,
    net,
    step2Approximation: wh.step2Approximation,
  };
}
