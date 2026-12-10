/**
 * Australia payroll tax rules — financial year 2025–26
 * (1 July 2025 – 30 June 2026).
 *
 * VERIFIED 2026-12-10 from official ATO / Fair Work sources (see
 * ~/workspace/ceruv/research/countries/au-sg.md §AU for the full
 * write-up with a source URL per fact). Do NOT change a number here
 * without re-checking it against the cited official source and
 * updating `verifiedAt`.
 *
 * Australia is an ANNUAL-LIABILITY system. The ATO works out tax on
 * the year's taxable income; employers withhold per pay period using
 * the ATO PAYG withholding schedules (NAT 1005 / 3539). This engine
 * computes the ANNUAL LIABILITY and divides it by the pay periods.
 * Per-pay figures are therefore annual-liability estimates, NOT
 * payslip PAYG withholding — the UI must say so. Do not present
 * annual tax ÷ 26 as "your payslip withholding" without the label.
 *
 * Four components, kept separate:
 *   (1) INCOME TAX — progressive on taxable income (gross less
 *       deductions such as salary sacrifice). Full-year residents
 *       get the $18,200 tax-free threshold; foreign residents pay
 *       30% from the first dollar and get no threshold, no LITO
 *       and no Medicare levy.
 *   (2) LITO — Low Income Tax Offset, automatic and non-refundable:
 *       $700 up to $37,500, tapering to $0 at $66,667. Residents
 *       only.
 *   (3) MEDICARE LEVY — 2% of taxable income for residents, with a
 *       shade-in for low incomes (levy = min(2% of income, 10% of
 *       income above the lower threshold)). Foreign residents pay
 *       no Medicare levy.
 *   (4) HELP / HECS — NEW MARGINAL system from 2025–26: nothing up
 *       to $67,000 of repayment income, then 15% of the income
 *       ABOVE $67,000 (not 15% of the total). The pre-2025–26
 *       system (threshold $54,435, 1%–10% of TOTAL repayment
 *       income) is dead — never use it.
 *
 * Superannuation Guarantee (12% of ordinary time earnings, from
 * 1 July 2025) is EMPLOYER-PAID and DISPLAY-ONLY: it is never a
 * deduction from take-home pay. The maximum super contribution base
 * is $62,500 per quarter ($250,000 a year); SG is generally not paid
 * on overtime.
 *
 * Dataset version: au-2026.1
 * Sources:
 *  - Resident + foreign-resident income tax rates 2025–26 / 2026–27:
 *    ATO, "Tax rates – Australian residents" —
 *    https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents
 *  - Medicare levy reduction (low-income thresholds, shade-in):
 *    ATO, "Medicare levy reduction for low-income earners" —
 *    https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-for-low-income-earners
 *    (family thresholds: same ATO section, family-income page)
 *  - Medicare Levy Surcharge thresholds and rates: ATO, "Medicare
 *    levy surcharge – income, thresholds and rates" —
 *    https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy-surcharge/medicare-levy-surcharge-income,-thresholds-and-rates
 *    (MLS itself is NOT modelled — see constraints.)
 *  - Low Income Tax Offset: ATO, "Low income tax offset" —
 *    https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/tax-offsets-a-m/low-income-tax-offset
 *  - HELP repayment thresholds and rates (marginal system):
 *    ATO, "Study and training loan repayment thresholds and rates" —
 *    https://www.ato.gov.au/tax-rates-and-codes/study-and-training-loan-minimum-repayment-income-and-rates
 *    and ATO, "Study and training loans – what's new" —
 *    https://www.ato.gov.au/individuals-and-families/study-and-training-support-loans/study-and-training-loans-what-s-new
 *  - Superannuation Guarantee 12% / maximum base $62,500/quarter:
 *    ATO, "How much super to pay" —
 *    https://www.ato.gov.au/businesses-and-organisations/super-for-employers/quarterly-super-to-30-june-2026/how-much-super-to-pay
 *  - National minimum wage $24.95/hr from 1 July 2025 / 38-hour
 *    week (National Employment Standards): Fair Work Ombudsman /
 *    Treasury media release 3 June 2025 —
 *    https://ministers.treasury.gov.au/ministers/jim-chalmers-2022/media-releases/national-minimum-wage-rise-35-cent-following-annual-wage
 *
 * CONSTRAINTS — do not ship past these:
 *  - TAX YEAR: this file is FY 2025–26 ONLY (taxYear 2025 in the
 *    shared contract = the year the financial year starts). The
 *    2026–27 income-tax rates (15% band) and HELP thresholds are
 *    included below as verified tables, but the adapter does NOT
 *    offer a 2026–27 mode yet: the 2026–27 Medicare low-income
 *    thresholds were NOT published by the ATO at verification time,
 *    and inventing them would silently misstate the levy.
 *  - PAYG WITHHOLDING is a separate module, not implemented. Every
 *    per-pay figure is the annual liability divided by the periods.
 *    The UI and the adapter warnings must say so.
 *  - MEDICARE LEVY THRESHOLD DISCREPANCY (unresolved): a secondary
 *    source (WealthWorks, citing the Treasury Laws Amendment
 *    (Delivering an Efficient and Trusted Tax System) Act 2026,
 *    Royal Assent 30 Jun 2026) claims the 2025–26 low-income
 *    thresholds were raised to single $29,033 / family $49,383.
 *    The ATO myTax 2026 page read directly on 2026-12-10 still
 *    shows $28,011 / $47,238. This engine uses the ATO figures
 *    and flags the discrepancy everywhere the levy is near the
 *    thresholds. Re-check the ATO before release.
 *  - MEDICARE LEVY SURCHARGE (MLS) is NOT modelled: it depends on
 *    private hospital cover, income tier and family composition.
 *    Anyone without appropriate cover at the relevant income pays
 *    1%–1.5% extra — the engine says it is not included, rather
 *    than charging 0% silently. The verified 2025–26 MLS tiers are
 *    recorded in the research file, not here.
 *  - SAPTO (Seniors and Pensioners Tax Offset) is NOT modelled
 *    beyond the Medicare levy thresholds: the SAPTO Medicare
 *    thresholds are implemented, but the SAPTO income-tax offset
 *    itself is not. Retirees using this calculator get a warning.
 *  - WORKING-HOLIDAY MAKERS have a separate tax schedule (15% on
 *    the first $45,000, then resident rates) and are NOT modelled.
 *    The adapter throws for them rather than applying resident
 *    or foreign-resident rates.
 *  - OVERTIME IS AWARD-BASED. There is no single statutory overtime
 *    rate in Australia. The dominant award pattern (150% for the
 *    first 2 hours Mon–Sat, 200% thereafter; Sunday 200%) is the
 *    DEFAULT in the helper, clearly labelled, and every rate and
 *    hour band is a user input — never present one rate as "the
 *    Australian overtime rate". Some awards use the first 3 hours
 *    at 150%.
 *  - SALARY SACRIFICE: sacrificed pay reduces taxable income (and
 *    the Medicare levy, which is charged on taxable income), but
 *    it is a reportable super contribution, so it counts back
 *    towards HELP repayment income. The engine computes HELP on
 *    taxable income + sacrificed pay and says so. Salary sacrifice
 *    also does not reduce the Super Guarantee base in the way a
 *    naive "12% of take-home" would suggest — SG is shown on the
 *    gross salary (ordinary time earnings), capped at $250,000.
 *  - SINGAPORE IS A SEPARATE ADAPTER. Nothing in this file applies
 *    to Singapore (different tax year, no withholding, CPF instead
 *    of super, reliefs capped at $80,000).
 */

import { mulRate, roundToCents } from "../money";

export const AU_2026_DATASET_VERSION = "au-2026.1";
/** Tax year as a number for the shared engine contract: 2025 = FY 2025–26 (1 July 2025 – 30 June 2026). */
export const AU_2026_TAX_YEAR = 2025;
export const AU_2026_TAX_YEAR_LABEL = "2025–26";
export const AU_2026_VERIFIED_AT = "2026-12-10";

export type AuFinancialYear = "2025-26" | "2026-27";
export type AuResidency = "resident" | "non-resident" | "working-holiday";

export const AU_2026_SOURCES: { label: string; url: string }[] = [
  { label: "ATO — Tax rates, Australian residents (2025–26 and 2026–27)", url: "https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents" },
  { label: "ATO — Medicare levy reduction for low-income earners (thresholds and shade-in)", url: "https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction/medicare-levy-reduction-for-low-income-earners" },
  { label: "ATO — Low income tax offset (LITO)", url: "https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/tax-offsets-a-m/low-income-tax-offset" },
  { label: "ATO — Study and training loan repayment thresholds and rates (HELP, marginal system from 2025–26)", url: "https://www.ato.gov.au/tax-rates-and-codes/study-and-training-loan-minimum-repayment-income-and-rates" },
  { label: "ATO — How much super to pay (Super Guarantee 12%, maximum base $62,500/quarter)", url: "https://www.ato.gov.au/businesses-and-organisations/super-for-employers/quarterly-super-to-30-june-2026/how-much-super-to-pay" },
  { label: "Fair Work / Treasury — National minimum wage $24.95/hr from 1 July 2025", url: "https://ministers.treasury.gov.au/ministers/jim-chalmers-2022/media-releases/national-minimum-wage-rise-35-cent-following-annual-wage" },
];

// ------------------------------------------------------------- Income Tax ---

export interface AuBracketRow {
  upTo: number; // cumulative taxable income up to this point; Infinity for the top band
  rate: number;
}

/** Resident brackets on TAXABLE income, FY 2025–26. Tax-free threshold $18,200. */
export const AU_RESIDENT_BRACKETS_2025_26: AuBracketRow[] = [
  { upTo: 18200, rate: 0 },
  { upTo: 45000, rate: 0.16 },
  { upTo: 135000, rate: 0.3 },
  { upTo: 190000, rate: 0.37 },
  { upTo: Infinity, rate: 0.45 },
];

/** Resident brackets, FY 2026–27 (verified on the ATO rates page): the 16% band becomes 15%. */
export const AU_RESIDENT_BRACKETS_2026_27: AuBracketRow[] = [
  { upTo: 18200, rate: 0 },
  { upTo: 45000, rate: 0.15 },
  { upTo: 135000, rate: 0.3 },
  { upTo: 190000, rate: 0.37 },
  { upTo: Infinity, rate: 0.45 },
];

/** Foreign residents: no tax-free threshold, 30% from the first dollar. */
export const AU_NONRESIDENT_BRACKETS: AuBracketRow[] = [
  { upTo: 135000, rate: 0.3 },
  { upTo: 190000, rate: 0.37 },
  { upTo: Infinity, rate: 0.45 },
];

export function bracketsForAu(fy: AuFinancialYear, resident: boolean): AuBracketRow[] {
  if (!resident) return AU_NONRESIDENT_BRACKETS;
  return fy === "2026-27" ? AU_RESIDENT_BRACKETS_2026_27 : AU_RESIDENT_BRACKETS_2025_26;
}

/** Progressive tax on a taxable income through a bracket table. */
export function progressiveTaxAU(taxableIncome: number, brackets: AuBracketRow[]): number {
  const income = Math.max(0, taxableIncome);
  let tax = 0;
  let lower = 0;
  for (const band of brackets) {
    if (income <= lower) break;
    tax += (Math.min(income, band.upTo) - lower) * band.rate;
    lower = band.upTo;
  }
  return roundToCents(tax);
}

/** Marginal income-tax rate on the next dollar of taxable income. */
export function marginalRateAU(taxableIncome: number, brackets: AuBracketRow[]): number {
  const income = Math.max(0, taxableIncome);
  for (const band of brackets) {
    if (income < band.upTo) return band.rate;
  }
  return brackets[brackets.length - 1].rate;
}

/**
 * (1) Annual income tax before offsets.
 * `deductionsAnnual` is anything that reduces taxable income (e.g.
 * salary sacrifice into super). Taxable income is floored at $0.
 */
export function incomeTaxAnnualAU(args: {
  grossAnnual: number;
  deductionsAnnual?: number;
  resident?: boolean;
  financialYear?: AuFinancialYear;
}): { taxableIncome: number; taxBeforeOffsets: number; marginal: number } {
  const resident = args.resident ?? true;
  const fy = args.financialYear ?? "2025-26";
  const taxableIncome = Math.max(0, roundToCents(args.grossAnnual - (args.deductionsAnnual ?? 0)));
  const brackets = bracketsForAu(fy, resident);
  return {
    taxableIncome,
    taxBeforeOffsets: progressiveTaxAU(taxableIncome, brackets),
    marginal: marginalRateAU(taxableIncome, brackets),
  };
}

// --------------------------------------------------------------------- LITO ---

/** Low Income Tax Offset (residents only, automatic, non-refundable). */
export const AU_LITO_MAX = 700;
export const AU_LITO_FULL_UP_TO = 37500;
export const AU_LITO_MID_UP_TO = 45000;
export const AU_LITO_ZERO_AT = 66667;

export function litoAnnual(taxableIncome: number, resident = true): number {
  if (!resident) return 0;
  const income = Math.max(0, taxableIncome);
  if (income <= AU_LITO_FULL_UP_TO) return AU_LITO_MAX;
  if (income <= AU_LITO_MID_UP_TO) {
    return roundToCents(AU_LITO_MAX - 0.05 * (income - AU_LITO_FULL_UP_TO));
  }
  if (income < AU_LITO_ZERO_AT) {
    return Math.max(0, roundToCents(325 - 0.015 * (income - AU_LITO_MID_UP_TO)));
  }
  return 0;
}

// ------------------------------------------------------------ Medicare levy ---

/** Medicare levy: 2% of taxable income for residents, with a shade-in for low incomes. */
export const AU_MEDICARE_RATE = 0.02;
/** Shade-in: between the thresholds the levy is the smaller of 2% of income and 10% of income above the lower threshold. */
export const AU_MEDICARE_SHADE_IN_RATE = 0.1;

/** Single, no SAPTO — ATO figures (see the discrepancy flag in the header). */
export const AU_MEDICARE_SINGLE_LOWER = 28011;
export const AU_MEDICARE_SINGLE_UPPER = 35013;
/** Single with SAPTO (seniors/pensioners). The SAPTO income-tax offset itself is NOT modelled. */
export const AU_MEDICARE_SAPTO_SINGLE_LOWER = 44268;
export const AU_MEDICARE_SAPTO_SINGLE_UPPER = 55335;
/** Family: lower/upper plus a per-child amount. */
export const AU_MEDICARE_FAMILY_LOWER = 47238;
export const AU_MEDICARE_FAMILY_UPPER = 59047;
export const AU_MEDICARE_FAMILY_LOWER_PER_CHILD = 4338;
export const AU_MEDICARE_FAMILY_UPPER_PER_CHILD = 5423;
/** Family with SAPTO. */
export const AU_MEDICARE_SAPTO_FAMILY_LOWER = 61623;
export const AU_MEDICARE_SAPTO_FAMILY_UPPER = 77028;

export type AuMedicareHousehold = "single" | "single-sapto" | "family" | "family-sapto";

export function medicareThresholds(household: AuMedicareHousehold, children = 0): { lower: number; upper: number } {
  const kids = Math.max(0, Math.floor(children));
  switch (household) {
    case "single-sapto":
      return { lower: AU_MEDICARE_SAPTO_SINGLE_LOWER, upper: AU_MEDICARE_SAPTO_SINGLE_UPPER };
    case "family":
      return {
        lower: AU_MEDICARE_FAMILY_LOWER + kids * AU_MEDICARE_FAMILY_LOWER_PER_CHILD,
        upper: AU_MEDICARE_FAMILY_UPPER + kids * AU_MEDICARE_FAMILY_UPPER_PER_CHILD,
      };
    case "family-sapto":
      return { lower: AU_MEDICARE_SAPTO_FAMILY_LOWER, upper: AU_MEDICARE_SAPTO_FAMILY_UPPER };
    case "single":
    default:
      return { lower: AU_MEDICARE_SINGLE_LOWER, upper: AU_MEDICARE_SINGLE_UPPER };
  }
}

/**
 * (2) Annual Medicare levy. $0 at or below the lower threshold; the
 * shade-in between the thresholds; the full 2% above the upper
 * threshold. Foreign residents pay no Medicare levy. The Medicare
 * Levy Surcharge (1%–1.5% without appropriate private hospital
 * cover) is NOT included — see constraints.
 */
export function medicareLevyAnnual(args: {
  taxableIncome: number;
  resident?: boolean;
  household?: AuMedicareHousehold;
  children?: number;
}): { levy: number; marginal: number; inShadeIn: boolean } {
  const resident = args.resident ?? true;
  if (!resident) return { levy: 0, marginal: 0, inShadeIn: false };
  const income = Math.max(0, args.taxableIncome);
  const { lower, upper } = medicareThresholds(args.household ?? "single", args.children ?? 0);
  if (income <= lower) return { levy: 0, marginal: 0, inShadeIn: false };
  if (income >= upper) return { levy: roundToCents(income * AU_MEDICARE_RATE), marginal: AU_MEDICARE_RATE, inShadeIn: false };
  return {
    levy: roundToCents(Math.min(income * AU_MEDICARE_RATE, (income - lower) * AU_MEDICARE_SHADE_IN_RATE)),
    marginal: AU_MEDICARE_SHADE_IN_RATE,
    inShadeIn: true,
  };
}

// ------------------------------------------------------------------ HELP ---

/**
 * (3) HELP / HECS repayment — NEW MARGINAL system from 2025–26.
 * Only the income ABOVE a threshold is charged, at the band rate —
 * except the top band, which charges 10% of TOTAL repayment income.
 * The pre-2025–26 system (threshold $54,435, 1%–10% of total
 * repayment income) is dead and must never be used.
 */
export const AU_HELP_THRESHOLD_2025_26 = 67000;
export const AU_HELP_THRESHOLD_2026_27 = 69528;

export interface AuHelpBand {
  upTo: number; // cumulative repayment income; Infinity for the top band
  /** Rate on income above the previous band's top — except the top band, which is a rate on TOTAL income. */
  rate: number;
  /** Base amount already payable at the start of this band. */
  base: number;
  topBandTotalRate?: boolean;
}

export const AU_HELP_BANDS_2025_26: AuHelpBand[] = [
  { upTo: 67000, rate: 0, base: 0 },
  { upTo: 125000, rate: 0.15, base: 0 },
  { upTo: 179285, rate: 0.17, base: 8700 },
  { upTo: Infinity, rate: 0.1, base: 0, topBandTotalRate: true },
];

export const AU_HELP_BANDS_2026_27: AuHelpBand[] = [
  { upTo: 69528, rate: 0, base: 0 },
  { upTo: 129717, rate: 0.15, base: 0 },
  { upTo: 186050, rate: 0.17, base: 9028 },
  { upTo: Infinity, rate: 0.1, base: 0, topBandTotalRate: true },
];

export function helpAnnual(args: {
  repaymentIncome: number;
  hasHelpDebt?: boolean;
  financialYear?: AuFinancialYear;
}): { repayment: number; marginal: number } {
  if (!args.hasHelpDebt) return { repayment: 0, marginal: 0 };
  const income = Math.max(0, args.repaymentIncome);
  const fy = args.financialYear ?? "2025-26";
  const bands = fy === "2026-27" ? AU_HELP_BANDS_2026_27 : AU_HELP_BANDS_2025_26;
  for (let i = 0; i < bands.length; i++) {
    const band = bands[i];
    if (income <= band.upTo) {
      if (band.topBandTotalRate) {
        return { repayment: roundToCents(income * band.rate), marginal: band.rate };
      }
      const lower = i === 0 ? 0 : bands[i - 1].upTo;
      return { repayment: roundToCents(band.base + (income - lower) * band.rate), marginal: band.rate };
    }
  }
  return { repayment: 0, marginal: 0 };
}

// ------------------------------------------------- Superannuation (SG) ---

/** Superannuation Guarantee: 12% of ordinary time earnings from 1 July 2025. Employer-paid, display-only. */
export const AU_SUPER_GUARANTEE_RATE = 0.12;
/** Maximum super contribution base: $62,500 per quarter = $250,000 a year. */
export const AU_SUPER_MAX_BASE_ANNUAL = 250000;

/**
 * Employer Super Guarantee for a year. Charged on ordinary time
 * earnings (the gross salary here — generally NOT on overtime), up
 * to the $250,000 maximum base. This is a cost on top of pay, never
 * a deduction from take-home pay.
 */
export function superGuaranteeAnnual(oteAnnual: number): number {
  return mulRate(Math.min(Math.max(0, oteAnnual), AU_SUPER_MAX_BASE_ANNUAL), AU_SUPER_GUARANTEE_RATE);
}

// ------------------------------------------------------------- Overtime (AU) ---

/** National minimum wage from 1 July 2025: $24.95/hr ($948.00/week for a 38-hour week). */
export const AU_MINIMUM_WAGE_2026 = 24.95;
/** National Employment Standards: 38 ordinary hours a week for full-time employees. */
export const AU_ORDINARY_WEEK_HOURS = 38;

export interface AuOvertimeInput {
  hourlyRate: number;
  /** Ordinary hours worked in the week (usually 38 for full-time). */
  ordinaryHoursPerWeek: number;
  /** Overtime hours in the week. */
  overtimeHoursPerWeek: number;
  /** Hours of overtime at the first (time-and-a-half) rate — the dominant award pattern is 2 (Mon–Sat). Some awards use 3. */
  firstTierHours?: number;
  /** First-tier multiplier — default 1.5 (time and a half). A user input, never a statutory rate. */
  firstTierMultiplier?: number;
  /** Second-tier multiplier — default 2 (double time). A user input. */
  secondTierMultiplier?: number;
  /** Sunday hours worked in the week (usually 200% under awards) — a user input. */
  sundayHoursPerWeek?: number;
  /** Sunday multiplier — default 2. A user input. */
  sundayMultiplier?: number;
}

export interface AuOvertimeResult {
  regularPay: number;
  overtimePay: number;
  overtimePremium: number; // amount above the ordinary rate
  sundayPay: number;
  sundayPremium: number; // amount above the ordinary rate
  totalWeekly: number;
}

/**
 * Australia overtime pay. There is no single statutory overtime rate
 * — rates come from the employee's modern award, enterprise
 * agreement or contract. The default pattern (150% for the first 2
 * hours Mon–Sat, 200% thereafter; Sunday 200%) is the dominant award
 * pattern, labelled as such, and every rate and hour band is a user
 * input. Overtime is ordinary income for tax, Medicare and HELP;
 * SG is generally not paid on it.
 */
export function overtimePayAU(input: AuOvertimeInput): AuOvertimeResult {
  const firstTierHours = Math.min(input.firstTierHours ?? 2, input.overtimeHoursPerWeek);
  const firstMult = input.firstTierMultiplier ?? 1.5;
  const secondMult = input.secondTierMultiplier ?? 2;
  const sundayMult = input.sundayMultiplier ?? 2;
  const sundayHours = input.sundayHoursPerWeek ?? 0;
  if (firstMult < 1 || secondMult < 1 || sundayMult < 1) {
    throw new Error("Overtime multipliers come from your award, agreement or contract — enter the rates that apply to you (for example 1.5 for time-and-a-half).");
  }
  if ((input.firstTierHours ?? 2) < 0) {
    throw new Error("First-tier overtime hours cannot be negative.");
  }
  const regularPay = roundToCents(input.hourlyRate * input.ordinaryHoursPerWeek);
  const firstTierPay = roundToCents(input.hourlyRate * firstTierHours * firstMult);
  const secondTierHours = Math.max(0, input.overtimeHoursPerWeek - firstTierHours);
  const secondTierPay = roundToCents(input.hourlyRate * secondTierHours * secondMult);
  const sundayPay = roundToCents(input.hourlyRate * sundayHours * sundayMult);
  const overtimePay = roundToCents(firstTierPay + secondTierPay);
  return {
    regularPay,
    overtimePay,
    overtimePremium: roundToCents(
      input.hourlyRate * firstTierHours * (firstMult - 1) + input.hourlyRate * secondTierHours * (secondMult - 1),
    ),
    sundayPay,
    sundayPremium: roundToCents(input.hourlyRate * sundayHours * (sundayMult - 1)),
    totalWeekly: roundToCents(regularPay + overtimePay + sundayPay),
  };
}
