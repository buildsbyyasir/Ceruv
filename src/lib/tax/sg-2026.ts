/**
 * Singapore payroll tax rules — Year of Assessment 2026
 * (income earned in calendar year 2025; filed 1 Mar–18 Apr 2026).
 *
 * VERIFIED 2026-12-10 from official IRAS / CPF Board / MOM sources
 * (see ~/workspace/ceruv/research/countries/au-sg.md §SG for the full
 * write-up with a source URL per fact). Do NOT change a number here
 * without re-checking it against the cited official source and
 * updating `verifiedAt`.
 *
 * Singapore is a PRECEDING-YEAR ASSESSMENT system with NO MONTHLY
 * WITHHOLDING. This is the single most important structural fact:
 *   (1) CPF — the employee's compulsory CPF share is deducted from
 *       the monthly payslip (employer share on top). It is NOT tax.
 *   (2) INCOME TAX — IRAS bills the following year (YA2026 = income
 *       earned in 2025), payable in up to 12 GIRO instalments. The
 *       tax is NEVER a monthly payslip deduction.
 * The calculator must therefore show TWO numbers: "in bank each
 * month" (gross − employee CPF) and "set aside for tax" (annual tax
 * ÷ 12). Never present tax as a monthly deduction from pay, and
 * never present gross − CPF as "take-home pay" without the tax
 * set-aside next to it.
 *
 * Three components, kept separate:
 *   (1) INCOME TAX — progressive resident rates on CHARGEABLE income
 *       (assessable income − reliefs). Non-residents: 15% flat or
 *       the resident rates, whichever is HIGHER, with no personal
 *       reliefs; director's fees 24% flat. Short-term employment
 *       ≤60 days a year is exempt — not modelled (see constraints).
 *   (2) PERSONAL RELIEFS — Earned Income Relief ($1,000 below 55,
 *       $6,000 at 55–59, $8,000 at 60+) plus CPF Relief (the
 *       employee's compulsory CPF contributions), plus any other
 *       reliefs the user enters. TOTAL reliefs capped at $80,000
 *       per YA (from YA2018). Never treat gross salary as
 *       chargeable income — that overstates tax by ~$1,000–$2,000
 *       at typical salaries (see the research file §SG-6).
 *   (3) CPF — Central Provident Fund, on wages up to the ceilings:
 *       Ordinary Wage ceiling $8,000/month (from 1 Jan 2026),
 *       annual salary ceiling $102,000, CPF Annual Limit $37,740.
 *       Rates depend on age (2026 table): ≤55 employee 20% /
 *       employer 17%; above 55–60: 18% / 16%; above 60–65: 12.5% /
 *       12.5%; above 65–70: 7.5% / 9%; above 70: 5% / 7.5%.
 *       PRs in their 1st/2nd year pay graduated rates (≤55 only in
 *       this version); foreigners on Employment/S Pass pay NO CPF.
 *
 * Dataset version: sg-2026.1
 * Sources:
 *  - Resident tax rates (YA2024+, unchanged for YA2026) and
 *    non-resident rules: IRAS, "Tax residency and tax rates" —
 *    https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates
 *    (rates hub; Budget 2022 overview —
 *    https://www.iras.gov.sg/docs/default-source/budget-2022/budget-2022---overview-of-tax-changes.pdf)
 *  - Personal reliefs and the $80,000 cap: IRAS, "Tax reliefs" —
 *    https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-reliefs-rebates-and-deductions/tax-reliefs
 *  - IRAS worked examples (Mr Heng, Mr Fong, Mr Gabriel, Ms Burch):
 *    IRAS, "Sample income tax calculations" —
 *    https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/sample-income-tax-calculations
 *  - CPF contribution rates from 1 Jan 2026 (citizens / PRs 3rd
 *    year onwards): CPF Board, Contribution Rate Table —
 *    https://www.cpf.gov.sg/service/sfc/servlet.shepherd/document/download/069IW00000DuRCiYAN
 *  - Ordinary Wage ceiling $8,000/month: CPF Board —
 *    https://www.cpf.gov.sg/service/article/what-is-the-ordinary-wage-ow-ceiling
 *  - 2026 CPF changes: CPF Board, "CPF-related changes taking
 *    place in 2026" —
 *    https://www.cpf.gov.sg/member/infohub/news/news-releases/cpf-related-changes-taking-place-in-2026-what-you-need-to-know
 *  - Overtime (Employment Act Part IV, 44-hour week, 1.5×,
 *    coverage caps $2,600 / $4,500, 72 OT hours/month):
 *    MOM, "Hours of work, overtime and rest day" —
 *    https://www.mom.gov.sg/employment-practices/hours-of-work-overtime-and-rest-days
 *
 * CONSTRAINTS — do not ship past these:
 *  - TAX YEAR: this file is YA2026 ONLY (income year 2025). No
 *    personal income tax rebate for YA2026 (YA2025 had a 60%
 *    rebate capped at $200; YA2024 50% capped at $200). There is
 *    NO 2027 mode: the 2027 senior CPF rates (rising for ages
 *    above 55–65 from 1 Jan 2027) were announced but the exact
 *    table was not verified on cpf.gov.sg at verification time.
 *  - NO WITHHOLDING. Tax is an annual bill, not a monthly
 *    deduction. Every UI surface must show "in bank each month"
 *    and "set aside for tax" as two separate numbers.
 *  - SDL (Skills Development Levy) is NOT modelled: the research
 *    pass could not verify the 0.25% rate (up to $4,500/month)
 *    on an official CPF/MOM page. It is an employer-only cost
 *    anyway and never affects take-home pay; the engine says it
 *    is not included rather than showing an unverified figure.
 *  - CPF REDUCED RATES ($50–$750 monthly wages) are NOT modelled:
 *    monthly ordinary wages of $750 or less throw, rather than
 *    extrapolating full rates to a band where phased rates apply.
 *  - PR GRADUATED RATES are implemented for age ≤55 only (Year 1:
 *    5% employee / 4% employer; Year 2: 15% / 9%). PRs over 55
 *    in their 1st/2nd year throw — their graduated table was not
 *    verified. Platform workers (phased 2025–2029 rates) are NOT
 *    modelled and throw.
 *  - NON-RESIDENT short-term employment (≤60 days in a calendar
 *    year, exempt) is NOT modelled — a non-resident with ≤60 days
 *    would be charged tax here that IRAS does not levy. The UI
 *    must warn about it.
 *  - RELIEFS BEYOND EARNED INCOME + CPF + "other reliefs" are a
 *    single user input, capped at the $80,000 total. Spouse /
 *    child / parent reliefs, SRS and CPF cash top-ups are not
 *    itemised — the user enters their total other reliefs.
 *  - BONUS / AWS (Annual Wage Supplement) is a separate annual
 *    input. It is Additional Wages for CPF: CPF applies only up
 *    to the $102,000 annual salary ceiling less the ordinary
 *    wages already subject to CPF. Bonus is ordinary assessable
 *    income for tax.
 *  - AUSTRALIA IS A SEPARATE ADAPTER. Nothing in this file applies
 *    to Australia (different tax year, PAYG withholding, super
 *    instead of CPF, no relief cap).
 */

import { roundToCents } from "../money";

export const SG_2026_DATASET_VERSION = "sg-2026.1";
/** Tax year as a number for the shared engine contract: 2026 = Year of Assessment 2026 (income earned in calendar 2025). */
export const SG_2026_TAX_YEAR = 2026;
export const SG_2026_TAX_YEAR_LABEL = "YA2026 (income year 2025)";
export const SG_2026_VERIFIED_AT = "2026-12-10";

export type SgResidency = "resident" | "non-resident";
/** CPF status: full rates (citizen / PR 3rd year onwards), PR 1st/2nd year graduated rates, or exempt (foreigner on Employment/S Pass, or otherwise not CPF-liable). */
export type SgCpfStatus = "full" | "pr-year1" | "pr-year2" | "exempt";

export const SG_2026_SOURCES: { label: string; url: string }[] = [
  { label: "IRAS — Tax residency and tax rates (resident scale, non-resident 15% or resident rates, director's fees 24%)", url: "https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates" },
  { label: "IRAS — Tax reliefs (Earned Income Relief, CPF Relief, $80,000 total cap)", url: "https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-reliefs-rebates-and-deductions/tax-reliefs" },
  { label: "IRAS — Sample income tax calculations (Mr Heng, Mr Fong, Mr Gabriel, Ms Burch)", url: "https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/sample-income-tax-calculations" },
  { label: "CPF Board — Contribution Rate Table from 1 January 2026", url: "https://www.cpf.gov.sg/service/sfc/servlet.shepherd/document/download/069IW00000DuRCiYAN" },
  { label: "CPF Board — Ordinary Wage ceiling ($8,000/month from 1 Jan 2026)", url: "https://www.cpf.gov.sg/service/article/what-is-the-ordinary-wage-ow-ceiling" },
  { label: "MOM — Hours of work, overtime and rest day (Part IV, 1.5×, $2,600 / $4,500 coverage)", url: "https://www.mom.gov.sg/employment-practices/hours-of-work-overtime-and-rest-days" },
];

// ------------------------------------------------------------- Income Tax ---

export interface SgBracketRow {
  upTo: number; // cumulative chargeable income up to this point; Infinity for the top band
  rate: number;
}

/**
 * Resident progressive rates on CHARGEABLE income, YA2026 (unchanged
 * since YA2024). Note the 19.5% band ($240,001–$280,000) and the 20%
 * band ($280,001–$320,000) — the IRAS table has twelve bands, not
 * ten; a table that jumps from 19% straight to 22% is wrong.
 */
export const SG_RESIDENT_BRACKETS: SgBracketRow[] = [
  { upTo: 20000, rate: 0 },
  { upTo: 30000, rate: 0.02 },
  { upTo: 40000, rate: 0.035 },
  { upTo: 80000, rate: 0.07 },
  { upTo: 120000, rate: 0.115 },
  { upTo: 160000, rate: 0.15 },
  { upTo: 200000, rate: 0.18 },
  { upTo: 240000, rate: 0.19 },
  { upTo: 280000, rate: 0.195 },
  { upTo: 320000, rate: 0.2 },
  { upTo: 500000, rate: 0.22 },
  { upTo: 1000000, rate: 0.23 },
  { upTo: Infinity, rate: 0.24 },
];

/** Non-resident flat rate on employment income (vs the resident rates, whichever is higher). */
export const SG_NONRESIDENT_FLAT_RATE = 0.15;
/** Non-resident director's fees: 24% flat. */
export const SG_DIRECTOR_FEES_RATE = 0.24;

/** Progressive tax on a chargeable income through the resident bracket table. */
export function progressiveTaxSG(chargeableIncome: number): number {
  const income = Math.max(0, chargeableIncome);
  let tax = 0;
  let lower = 0;
  for (const band of SG_RESIDENT_BRACKETS) {
    if (income <= lower) break;
    tax += (Math.min(income, band.upTo) - lower) * band.rate;
    lower = band.upTo;
  }
  return roundToCents(tax);
}

/** Marginal resident rate on the next dollar of chargeable income. */
export function marginalRateSG(chargeableIncome: number): number {
  const income = Math.max(0, chargeableIncome);
  for (const band of SG_RESIDENT_BRACKETS) {
    if (income < band.upTo) return band.rate;
  }
  return SG_RESIDENT_BRACKETS[SG_RESIDENT_BRACKETS.length - 1].rate;
}

// ------------------------------------------------------------------ Reliefs ---

/** Total personal reliefs are capped at $80,000 per YA (from YA2018). */
export const SG_RELIEF_CAP = 80000;

/** Earned Income Relief: $1,000 below 55, $6,000 at 55–59, $8,000 at 60+. */
export function earnedIncomeRelief(age: number): number {
  if (age >= 60) return 8000;
  if (age >= 55) return 6000;
  return 1000;
}

/**
 * Total reliefs for a resident: Earned Income Relief + CPF Relief
 * (the employee's compulsory CPF contributions) + other reliefs the
 * user enters (spouse/child/parent, SRS, CPF top-ups, donations
 * already netted — enter the total), capped at $80,000.
 * Non-residents get NO personal reliefs.
 */
export function totalReliefsSG(args: {
  age: number;
  cpfEmployeeAnnual: number;
  otherReliefsAnnual?: number;
  resident?: boolean;
}): { earnedIncomeRelief: number; cpfRelief: number; otherReliefs: number; totalReliefs: number; capped: boolean } {
  const resident = args.resident ?? true;
  if (!resident) {
    return { earnedIncomeRelief: 0, cpfRelief: 0, otherReliefs: 0, totalReliefs: 0, capped: false };
  }
  const eir = earnedIncomeRelief(args.age);
  const cpfRelief = roundToCents(args.cpfEmployeeAnnual);
  const other = Math.max(0, args.otherReliefsAnnual ?? 0);
  const uncapped = roundToCents(eir + cpfRelief + other);
  const totalReliefs = Math.min(uncapped, SG_RELIEF_CAP);
  return { earnedIncomeRelief: eir, cpfRelief, otherReliefs: other, totalReliefs, capped: uncapped > SG_RELIEF_CAP };
}

// ---------------------------------------------------------------------- CPF ---

/** Ordinary Wage ceiling: $8,000/month from 1 January 2026 ($7,400 in 2025). */
export const SG_CPF_OW_CEILING_MONTHLY = 8000;
/** Annual salary ceiling: $102,000 (unchanged). */
export const SG_CPF_ANNUAL_CEILING = 102000;
/** CPF Annual Limit on total mandatory + voluntary contributions: $37,740 (37% × $102,000). */
export const SG_CPF_ANNUAL_LIMIT = 37740;
/** Full CPF rates apply only above $750/month ordinary wages; $50–$750 uses phased rates that are NOT modelled here. */
export const SG_CPF_FULL_RATE_MIN_MONTHLY = 750;

export interface SgCpfRates {
  employee: number;
  employer: number;
}

/**
 * CPF contribution rates for 2026. Age bands are "above 55 to 60"
 * etc. — age 55 exactly is in the ≤55 band, age 60 exactly is in
 * the 55–60 band. PR graduated rates are verified for age ≤55 only.
 */
export function cpfRates(args: { age: number; cpfStatus: SgCpfStatus }): SgCpfRates {
  const { age, cpfStatus } = args;
  if (cpfStatus === "exempt") return { employee: 0, employer: 0 };
  if (cpfStatus === "pr-year1") {
    if (age > 55) {
      throw new Error("PR 1st-year graduated CPF rates are only verified for age 55 and below — a PR over 55 in their first year is not modelled. No estimate is shown rather than an unverified rate.");
    }
    return { employee: 0.05, employer: 0.04 };
  }
  if (cpfStatus === "pr-year2") {
    if (age > 55) {
      throw new Error("PR 2nd-year graduated CPF rates are only verified for age 55 and below — a PR over 55 in their second year is not modelled. No estimate is shown rather than an unverified rate.");
    }
    return { employee: 0.15, employer: 0.09 };
  }
  // Full rates (citizen / PR 3rd year onwards).
  if (age <= 55) return { employee: 0.2, employer: 0.17 };
  if (age <= 60) return { employee: 0.18, employer: 0.16 };
  if (age <= 65) return { employee: 0.125, employer: 0.125 };
  if (age <= 70) return { employee: 0.075, employer: 0.09 };
  return { employee: 0.05, employer: 0.075 };
}

/**
 * Annual CPF contributions. Ordinary wages are capped at $8,000/month
 * ($96,000 a year); the annual bonus / AWS is Additional Wages, CPF-able
 * only up to the $102,000 annual salary ceiling less the ordinary
 * wages already subject to CPF. Total mandatory CPF is capped at the
 * $37,740 CPF Annual Limit (binds only at the ≤55 total rate of 37%).
 */
export function cpfAnnual(args: {
  annualOrdinaryWages: number;
  annualBonus?: number;
  age: number;
  cpfStatus: SgCpfStatus;
}): {
  employee: number;
  employer: number;
  employeeRate: number;
  employerRate: number;
  owSubject: number;
  awSubject: number;
  cappedByAnnualLimit: boolean;
} {
  const wages = Math.max(0, args.annualOrdinaryWages);
  const bonus = Math.max(0, args.annualBonus ?? 0);
  const rates = cpfRates({ age: args.age, cpfStatus: args.cpfStatus });
  if (rates.employee === 0 && rates.employer === 0) {
    return { employee: 0, employer: 0, employeeRate: 0, employerRate: 0, owSubject: 0, awSubject: 0, cappedByAnnualLimit: false };
  }
  const monthlyWage = wages / 12;
  if (wages > 0 && monthlyWage <= SG_CPF_FULL_RATE_MIN_MONTHLY) {
    throw new Error(
      "Monthly ordinary wages of $750 or less use phased CPF rates ($50–$750 band) that are not modelled. No estimate is shown rather than applying the full rates to a band where they do not apply.",
    );
  }
  const owSubject = Math.min(wages, SG_CPF_OW_CEILING_MONTHLY * 12);
  const awSubject = Math.min(bonus, Math.max(0, SG_CPF_ANNUAL_CEILING - owSubject));
  const subject = roundToCents(owSubject + awSubject);
  const employeeRaw = roundToCents(subject * rates.employee);
  const employerRaw = roundToCents(subject * rates.employer);
  const totalRaw = roundToCents(employeeRaw + employerRaw);
  if (totalRaw <= SG_CPF_ANNUAL_LIMIT) {
    return { employee: employeeRaw, employer: employerRaw, employeeRate: rates.employee, employerRate: rates.employer, owSubject, awSubject, cappedByAnnualLimit: false };
  }
  // Scale both shares down proportionally to the annual limit.
  const scale = SG_CPF_ANNUAL_LIMIT / totalRaw;
  return {
    employee: roundToCents(employeeRaw * scale),
    employer: roundToCents(employerRaw * scale),
    employeeRate: rates.employee,
    employerRate: rates.employer,
    owSubject,
    awSubject,
    cappedByAnnualLimit: true,
  };
}

// ------------------------------------------------------------- Income Tax ---

/**
 * (1) Annual income tax for YA2026.
 * Residents: progressive rates on chargeable income (assessable −
 * reliefs, reliefs capped at $80,000). No rebate for YA2026.
 * Non-residents: 15% flat on employment income OR the resident rates
 * on the full assessable income (no reliefs), whichever is HIGHER;
 * director's fees are taxed separately at 24% flat.
 * Returns the tax before any rebate (there is none for YA2026) and
 * the chargeable income used.
 */
export function incomeTaxAnnualSG(args: {
  assessableIncome: number;
  age: number;
  cpfEmployeeAnnual?: number;
  otherReliefsAnnual?: number;
  residency?: SgResidency;
  directorFeesAnnual?: number;
}): {
  tax: number;
  chargeableIncome: number;
  marginal: number;
  flatTax: number;
  residentRatesTax: number;
  directorFeesTax: number;
  reliefs: ReturnType<typeof totalReliefsSG>;
} {
  const residency: SgResidency = args.residency ?? "resident";
  const assessable = Math.max(0, args.assessableIncome);
  const directorFees = Math.max(0, args.directorFeesAnnual ?? 0);
  const directorFeesTax = residency === "non-resident" ? roundToCents(directorFees * SG_DIRECTOR_FEES_RATE) : 0;

  if (residency === "non-resident") {
    const flatTax = roundToCents(assessable * SG_NONRESIDENT_FLAT_RATE);
    const residentRatesTax = progressiveTaxSG(assessable);
    const employmentTax = Math.max(flatTax, residentRatesTax);
    return {
      tax: roundToCents(employmentTax + directorFeesTax),
      chargeableIncome: assessable, // no reliefs — the resident-rates comparison runs on the full assessable income
      marginal: employmentTax === flatTax ? SG_NONRESIDENT_FLAT_RATE : marginalRateSG(assessable),
      flatTax,
      residentRatesTax,
      directorFeesTax,
      reliefs: totalReliefsSG({ age: args.age, cpfEmployeeAnnual: 0, resident: false }),
    };
  }

  const reliefs = totalReliefsSG({
    age: args.age,
    cpfEmployeeAnnual: args.cpfEmployeeAnnual ?? 0,
    otherReliefsAnnual: args.otherReliefsAnnual ?? 0,
    resident: true,
  });
  const chargeable = Math.max(0, roundToCents(assessable - reliefs.totalReliefs));
  return {
    tax: progressiveTaxSG(chargeable),
    chargeableIncome: chargeable,
    marginal: marginalRateSG(chargeable),
    flatTax: 0,
    residentRatesTax: 0,
    directorFeesTax: 0,
    reliefs,
  };
}

// ------------------------------------------------------------- Overtime (SG) ---

/** Employment Act: contractual hours max 44 hours a week. */
export const SG_MAX_CONTRACT_HOURS_PER_WEEK = 44;
/** Statutory overtime: at least 1.5× the hourly basic rate. */
export const SG_OT_MIN_MULTIPLIER = 1.5;
/** Part IV coverage: non-workmen earning basic salary ≤ $2,600/month; workmen ≤ $4,500/month. Managers/executives are excluded. */
export const SG_OT_NON_WORKMAN_SALARY_CAP = 2600;
export const SG_OT_WORKMAN_SALARY_CAP = 4500;
/** Overtime is capped at 72 hours a month (exemption possible). */
export const SG_OT_MAX_HOURS_PER_MONTH = 72;

export interface SgOvertimeInput {
  /** Monthly basic salary (S$). */
  monthlyBasicSalary: number;
  /** True for workmen (mainly manual labour); false for non-workmen. Managers/executives are not covered — pass isWorkman: false and a salary above the cap. */
  isWorkman: boolean;
  /** Overtime hours in the period (usually a month). */
  overtimeHours: number;
  /** Overtime multiplier — statutory minimum 1.5×; a user input, never less than 1.5 for covered workers. */
  multiplier?: number;
}

export interface SgOvertimeResult {
  /** True when the worker is covered by Employment Act Part IV (statutory 1.5× applies). */
  covered: boolean;
  /** Hourly basic rate = (12 × monthly basic salary) ÷ (52 × 44). For covered non-workmen the salary is capped at $2,600 (hourly $13.60). */
  hourlyBasicRate: number;
  overtimePay: number;
  /** Amount above the ordinary rate. */
  overtimePremium: number;
}

/**
 * Singapore overtime pay (MOM). Statutory 1.5× applies ONLY to
 * Part IV-covered workers: non-workmen at ≤$2,600/month basic salary
 * and workmen at ≤$4,500/month. Above those salaries — and for
 * managers/executives — overtime is contractual, not statutory: the
 * pay below is still computed at the multiplier you enter, but it is
 * labelled contractual, and the non-workman $2,600 hourly cap does
 * not apply. Rest-day / public-holiday work is paid at 1.5× plus the
 * rest-day / public-holiday pay itself — not modelled here.
 *
 * Rounding note: the exact formula gives (12 × $2,600) ÷ (52 × 44)
 * = $13.636… → $13.64 an hour, so 2 hours at 1.5× is $40.92.
 * MOM's published example rounds the hourly rate to $13.60 (OT
 * $40.80). The $0.12 difference on 2 hours is MOM's rounding in
 * their example, not an error in the formula — see tests/sg-2026.
 */
export function overtimePaySG(input: SgOvertimeInput): SgOvertimeResult {
  const multiplier = input.multiplier ?? SG_OT_MIN_MULTIPLIER;
  if (multiplier < 1) {
    throw new Error("Overtime multipliers come from the Employment Act or your contract — enter the rate that applies to you (at least 1.5× for Part IV-covered workers).");
  }
  const cap = input.isWorkman ? SG_OT_WORKMAN_SALARY_CAP : SG_OT_NON_WORKMAN_SALARY_CAP;
  const covered = input.monthlyBasicSalary <= cap;
  const salaryForRate = covered && !input.isWorkman ? Math.min(input.monthlyBasicSalary, SG_OT_NON_WORKMAN_SALARY_CAP) : input.monthlyBasicSalary;
  const hourlyBasicRate = roundToCents((12 * salaryForRate) / (52 * SG_MAX_CONTRACT_HOURS_PER_WEEK));
  const overtimePay = roundToCents(hourlyBasicRate * multiplier * input.overtimeHours);
  return {
    covered,
    hourlyBasicRate,
    overtimePay,
    overtimePremium: roundToCents(hourlyBasicRate * (multiplier - 1) * input.overtimeHours),
  };
}
