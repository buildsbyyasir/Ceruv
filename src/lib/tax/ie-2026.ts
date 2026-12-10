/**
 * Ireland PAYE payroll tax rules — calendar year 2026
 * (1 January – 31 December 2026).
 *
 * VERIFIED 2026-12-10 from official Revenue / Department of Social
 * Protection / gov.ie sources (see
 * ~/workspace/ceruv/research/countries/gb-ie.md §2 for the full write-up
 * with a source URL per fact). Do NOT change a number here without
 * re-checking it against the cited official source and updating
 * `verifiedAt`.
 *
 * Ireland has NO tax-free allowance. Three deductions are calculated
 * independently, and a single % cannot model them:
 *   (1) INCOME TAX — cumulative across the year. Tax is charged from
 *       the first euro (20% up to the standard rate cut-off point,
 *       40% above), then TAX CREDITS are subtracted from the tax bill
 *       (never below zero; not refundable; they do not reduce USC
 *       or PRSI).
 *   (2) USC — charged on gross pay, no credits. Exempt in full if
 *       total income is €13,000 or less; above that, charged on ALL
 *       income from the first euro.
 *   (3) PRSI — charged on gross pay, no credits, assessed PER PAY
 *       PERIOD. The employee rate STEPS MID-YEAR: 4.2% from 1 Jan to
 *       30 Sep 2026, 4.35% from 1 Oct 2026. A single annual rate does
 *       not exist — charging 4.35% for all of 2026 overstates PRSI
 *       on €50,000 by €56.25. For a full year at even pay the blended
 *       rate is (39 × 4.2% + 13 × 4.35%) / 52 = 4.2375%.
 *
 * Dataset version: ie-2026.1
 * Sources:
 *  - Income Tax rates, bands (SRCOP) and tax credits:
 *    Revenue, "Tax rates, bands and reliefs" —
 *    https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/tax-relief-charts/index.aspx
 *  - USC rates and exemption: Revenue, "Universal Social Charge" —
 *    https://www.revenue.ie/en/jobs-and-pensions/usc/index.aspx
 *    (rates corroborated by Revenue's Tax and Duty Manual Part
 *    18D-00-01 and Revenue-citing sources)
 *  - PRSI Class A rates, weekly threshold and tapered credit:
 *    Department of Social Protection, Class A rates / SW14 guide
 *    (Jan 2026), via Citizens Information —
 *    https://www.citizensinformation.ie/en/employment/unemployment-and-redundancy/social-insurance-prsi/
 *    Rates step up each 1 October under the Social Welfare
 *    (Miscellaneous Provisions) Act 2024.
 *  - MyFutureFund auto-enrolment (contributions, eligibility,
 *    employee pays from net with no tax relief):
 *    gov.ie / NAERSA, "MyFutureFund Contributions" —
 *    https://assets.gov.ie/static/documents/1b66f3e6/MyFutureFundContributions.pdf
 *  - Overtime: no statutory premium; Sunday premium under s.14
 *    Organisation of Working Time Act 1997 (no fixed %):
 *    Citizens Information, "Working time" / "Sunday working" —
 *    https://www.citizensinformation.ie/en/employment/employment-rights-and-conditions/working-time/
 *  - National Minimum Wage €14.15/hr from 1 Jan 2026:
 *    Citizens Information (S.I. No. 472/2025).
 *
 * CONSTRAINTS — do not ship past these:
 *  - USC REDUCED RATES (medical-card holders and people aged 70+)
 *    were NOT verified in the research pass. They are NOT modelled:
 *    the engine applies the standard USC rates to everyone and says
 *    so. Do not hard-code a reduced rate.
 *  - PRSI TAPERED CREDIT: for weekly earnings €352.01–€424 (and the
 *    fortnightly/monthly equivalents) a tapered PRSI credit of up to
 *    €12/week applies, but its full formula was NOT verified. The
 *    engine does NOT apply the credit and flags the band with a
 *    warning in every affected result, rather than ignoring it
 *    silently or inventing a formula. Results in that band overstate
 *    PRSI by up to €12/week.
 *  - 2027 FIGURES are Budget 2027 proposals (Finance (No. 2) Bill
 *    2026 was before the Dáil in Oct 2026), not law. There is NO
 *    2027 mode in this file.
 *  - SELF-EMPLOYED / non-PAYE income (Earned Income Tax Credit
 *    instead of the Employee credit, USC surcharge of 3% over
 *    €100,000) is out of scope. This engine is PAYE employees only.
 *  - MYFUTUREFUND employee contribution is 1.5% of gross pay,
 *    deducted from NET pay with NO income-tax relief. It must never
 *    be modelled as a normal pension contribution (which would get
 *    marginal-rate relief). The NAERSA summary caps EMPLOYER and
 *    State contributions at €80,000 earnings; it does not state a
 *    cap on the employee share, so the employee share is charged on
 *    full gross pay here and the point is flagged wherever the
 *    salary is over €80,000.
 *  - OVERTIME IS CONTRACTUAL. There is no statutory premium in
 *    Ireland. The multiplier is always a user input — never a
 *    default 1.5×. The Sunday premium is likewise a user input.
 *  - THE UNITED KINGDOM IS A SEPARATE ADAPTER. Nothing in this
 *    file applies to the UK (different tax year, allowance not
 *    credits, NI not PRSI/USC).
 */

import { mulRate, PERIODS_PER_YEAR, roundToCents, type Frequency } from "../money";

export const IE_2026_DATASET_VERSION = "ie-2026.1";
/** Tax year as a number for the shared engine contract: 2026 = calendar year 2026. */
export const IE_2026_TAX_YEAR = 2026;
export const IE_2026_TAX_YEAR_LABEL = "2026";
export const IE_2026_VERIFIED_AT = "2026-12-10";

export const IE_2026_SOURCES: { label: string; url: string }[] = [
  { label: "Revenue — Tax rates, bands and reliefs (SRCOP and tax credits, 2022–2026)", url: "https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/tax-relief-charts/index.aspx" },
  { label: "Revenue — Universal Social Charge (USC rates and €13,000 exemption)", url: "https://www.revenue.ie/en/jobs-and-pensions/usc/index.aspx" },
  { label: "Citizens Information — PRSI Class A rates, €352 weekly threshold and tapered credit (Dept. of Social Protection SW14, Jan 2026)", url: "https://www.citizensinformation.ie/en/employment/unemployment-and-redundancy/social-insurance-prsi/" },
  { label: "gov.ie / NAERSA — MyFutureFund Contributions (auto-enrolment from 1 Jan 2026)", url: "https://assets.gov.ie/static/documents/1b66f3e6/MyFutureFundContributions.pdf" },
  { label: "Citizens Information — Working time, overtime and Sunday working (Organisation of Working Time Act 1997)", url: "https://www.citizensinformation.ie/en/employment/employment-rights-and-conditions/working-time/" },
];

// ------------------------------------------------------- Circumstances ---

export type IeCircumstance = "single" | "single-parent" | "married-one" | "married-two";

export const IE_CIRCUMSTANCE_LABELS: Record<IeCircumstance, string> = {
  single: "Single",
  "single-parent": "Single parent (qualifying for Single Person Child Carer Credit)",
  "married-one": "Married / civil partners, one income",
  "married-two": "Married / civil partners, two incomes",
};

/** Standard rate cut-off point (SRCOP) before any two-income increase. */
export const IE_SRCOP: Record<IeCircumstance, number> = {
  single: 44000,
  "single-parent": 48000,
  "married-one": 53000,
  "married-two": 53000,
};

/** Maximum increase to the SRCOP for a two-income couple: the lower of €35,000 or the lower earner's income. */
export const IE_TWO_INCOME_SRCOP_INCREASE_CAP = 35000;

export const IE_PERSONAL_CREDIT_SINGLE = 2000;
export const IE_PERSONAL_CREDIT_MARRIED = 4000;
/** Employee (PAYE) Tax Credit: €2,000 max per earner; capped at 20% of PAYE income if that income is under €10,000. */
export const IE_EMPLOYEE_CREDIT_MAX = 2000;
export const IE_EMPLOYEE_CREDIT_CAP_INCOME = 10000;
export const IE_EMPLOYEE_CREDIT_CAP_RATE = 0.2;

export function employeeCreditForEarner(payeIncome: number): number {
  const income = Math.max(0, payeIncome);
  if (income < IE_EMPLOYEE_CREDIT_CAP_INCOME) {
    return roundToCents(Math.min(IE_EMPLOYEE_CREDIT_MAX, income * IE_EMPLOYEE_CREDIT_CAP_RATE));
  }
  return IE_EMPLOYEE_CREDIT_MAX;
}

/**
 * SRCOP and tax credits for a circumstance. For a two-income couple the
 * SRCOP increase is capped at the lower of €35,000 or the lower
 * earner's income, and each earner gets their own Employee Tax Credit.
 * The Single Person Child Carer Credit (€1,900) is NOT included — it
 * was not verified as a v1 input, and the single-parent circumstance
 * only changes the SRCOP (€48,000). That is stated wherever the
 * result is shown.
 */
export function srcopAndCredits(args: {
  circumstance: IeCircumstance;
  lowerEarnerAnnual?: number;
  primaryGrossAnnual: number;
}): {
  srcop: number;
  srcopIncrease: number;
  personalCredit: number;
  employeeCredit: number;
  totalCredits: number;
} {
  const personalCredit = args.circumstance === "married-one" || args.circumstance === "married-two"
    ? IE_PERSONAL_CREDIT_MARRIED
    : IE_PERSONAL_CREDIT_SINGLE;
  let srcopIncrease = 0;
  let employeeCredit = employeeCreditForEarner(args.primaryGrossAnnual);
  if (args.circumstance === "married-two") {
    const lower = Math.max(0, args.lowerEarnerAnnual ?? 0);
    srcopIncrease = Math.min(IE_TWO_INCOME_SRCOP_INCREASE_CAP, lower);
    employeeCredit = roundToCents(employeeCredit + employeeCreditForEarner(lower));
  }
  return {
    srcop: IE_SRCOP[args.circumstance] + srcopIncrease,
    srcopIncrease,
    personalCredit,
    employeeCredit,
    totalCredits: roundToCents(personalCredit + employeeCredit),
  };
}

// ------------------------------------------------------------- Income Tax ---

export const IE_TAX_RATE_STANDARD = 0.2;
export const IE_TAX_RATE_HIGHER = 0.4;

/**
 * (1) Annual Income Tax. Gross tax = 20% of income up to the SRCOP,
 * 40% above; less tax credits (floor €0 — credits are not refundable
 * and do not reduce USC or PRSI).
 */
export function incomeTaxAnnualIE(args: {
  grossAnnual: number;
  circumstance: IeCircumstance;
  lowerEarnerAnnual?: number;
}): {
  srcop: number;
  srcopIncrease: number;
  grossTax: number;
  credits: number;
  tax: number;
  marginal: number;
} {
  const gross = Math.max(0, args.grossAnnual);
  const { srcop, srcopIncrease, totalCredits } = srcopAndCredits({
    circumstance: args.circumstance,
    lowerEarnerAnnual: args.lowerEarnerAnnual,
    primaryGrossAnnual: gross,
  });
  const standardSlice = Math.min(gross, srcop);
  const higherSlice = Math.max(0, gross - srcop);
  const grossTax = roundToCents(standardSlice * IE_TAX_RATE_STANDARD + higherSlice * IE_TAX_RATE_HIGHER);
  return {
    srcop,
    srcopIncrease,
    grossTax,
    credits: totalCredits,
    tax: Math.max(0, roundToCents(grossTax - totalCredits)),
    marginal: gross < srcop ? IE_TAX_RATE_STANDARD : IE_TAX_RATE_HIGHER,
  };
}

// --------------------------------------------------------------------- USC ---

export const IE_USC_EXEMPTION = 13000;

export interface UscBand {
  upTo: number; // cumulative income up to this point; Infinity for the top band
  rate: number;
}

/** USC bands on gross income (charged on ALL income once over the €13,000 exemption). */
export const IE_USC_BANDS: UscBand[] = [
  { upTo: 12012, rate: 0.005 },
  { upTo: 28700, rate: 0.02 },
  { upTo: 70044, rate: 0.03 },
  { upTo: Infinity, rate: 0.08 },
];

/**
 * (2) Annual USC. €0 if total income is €13,000 or less; above that,
 * charged on all income from the first euro through the bands above.
 * Standard rates only — the reduced rates for medical-card holders
 * and people aged 70+ were not verified and are NOT modelled.
 */
export function uscAnnual(grossAnnual: number): { usc: number; exempt: boolean; marginal: number } {
  const gross = Math.max(0, grossAnnual);
  if (gross <= IE_USC_EXEMPTION) return { usc: 0, exempt: true, marginal: 0 };
  let usc = 0;
  let lower = 0;
  for (const band of IE_USC_BANDS) {
    if (gross <= lower) break;
    usc += (Math.min(gross, band.upTo) - lower) * band.rate;
    lower = band.upTo;
  }
  let marginal = IE_USC_BANDS[IE_USC_BANDS.length - 1].rate;
  for (const band of IE_USC_BANDS) {
    if (gross <= band.upTo) {
      marginal = band.rate;
      break;
    }
  }
  return { usc: roundToCents(usc), exempt: false, marginal };
}

// -------------------------------------------------------------------- PRSI ---

/** Employee PRSI, Class A: 4.2% from 1 Jan – 30 Sep 2026 (39 weeks), 4.35% from 1 Oct 2026 (13 weeks). */
export const IE_PRSI_RATE_JAN_SEP = 0.042;
export const IE_PRSI_RATE_OCT_DEC = 0.0435;
/** Blended rate for a full year at even pay: (39 × 4.2% + 13 × 4.35%) / 52. */
export const IE_PRSI_BLENDED_RATE = (39 * IE_PRSI_RATE_JAN_SEP + 13 * IE_PRSI_RATE_OCT_DEC) / 52; // 0.042375
/** Employer PRSI, Class A: 9.0% / 11.25% to 30 Sep, 9.15% / 11.40% from 1 Oct (split at €552/week). */
export const IE_EMPLOYER_PRSI_RATE_LOW_JAN_SEP = 0.09;
export const IE_EMPLOYER_PRSI_RATE_HIGH_JAN_SEP = 0.1125;
export const IE_EMPLOYER_PRSI_RATE_LOW_OCT_DEC = 0.0915;
export const IE_EMPLOYER_PRSI_RATE_HIGH_OCT_DEC = 0.114;

/**
 * PRSI weekly threshold: no employee PRSI on weekly earnings of
 * €352 or less; above it, the rate applies to ALL earnings. The
 * fortnightly and monthly figures are the weekly threshold scaled to
 * the pay period (×2 and ×52/12); the monthly €1,525 / €1,837 pair is
 * the figure published in the research sources.
 */
export const IE_PRSI_THRESHOLDS_PER_PERIOD: Record<Frequency, { nilUpTo: number; taperUpTo: number }> = {
  weekly: { nilUpTo: 352, taperUpTo: 424 },
  fortnightly: { nilUpTo: 704, taperUpTo: 848 },
  biweekly: { nilUpTo: 704, taperUpTo: 848 },
  "four-weekly": { nilUpTo: 1408, taperUpTo: 1696 },
  monthly: { nilUpTo: 1525, taperUpTo: 1837 },
  semimonthly: { nilUpTo: 0, taperUpTo: 0 }, // not an Irish pay frequency — the adapter rejects it
};

/**
 * (3) Annual employee PRSI (Class A) at even pay. Per-period pay at
 * or below the nil threshold pays nothing; above it, the blended
 * split-year rate applies to the whole year's gross. The tapered
 * PRSI credit (up to €12/week in the band above the nil threshold)
 * is NOT applied — its full formula was not verified — and the result
 * flags `inTaperBand` so the UI can warn. The per-period figure
 * returned is the annual average; a real payslip charges 4.2% in
 * Jan–Sep and 4.35% in Oct–Dec.
 */
export function prsiAnnual(args: {
  grossAnnual: number;
  frequency: Frequency;
}): {
  prsi: number;
  perPeriodAverage: number;
  perPeriodJanSep: number;
  perPeriodOctDec: number;
  inTaperBand: boolean;
  belowThreshold: boolean;
} {
  const thresholds = IE_PRSI_THRESHOLDS_PER_PERIOD[args.frequency];
  if (!thresholds || thresholds.nilUpTo === 0) {
    throw new Error(
      `Pay frequency "${args.frequency}" is not an Irish pay frequency. Use weekly, fortnightly, 4-weekly or monthly.`,
    );
  }
  const periods = PERIODS_PER_YEAR[args.frequency];
  const grossPeriod = args.grossAnnual / periods;
  if (grossPeriod <= thresholds.nilUpTo) {
    return { prsi: 0, perPeriodAverage: 0, perPeriodJanSep: 0, perPeriodOctDec: 0, inTaperBand: false, belowThreshold: true };
  }
  const inTaperBand = grossPeriod > thresholds.nilUpTo && grossPeriod <= thresholds.taperUpTo;
  const prsi = roundToCents(args.grossAnnual * IE_PRSI_BLENDED_RATE);
  return {
    prsi,
    perPeriodAverage: roundToCents(prsi / periods),
    perPeriodJanSep: roundToCents(grossPeriod * IE_PRSI_RATE_JAN_SEP),
    perPeriodOctDec: roundToCents(grossPeriod * IE_PRSI_RATE_OCT_DEC),
    inTaperBand,
    belowThreshold: false,
  };
}

/** PRSI marginal rate on the next euro of pay in this period (4.35% from Oct — the forward-looking rate; 0% at or below the nil threshold). */
export function prsiMarginalRate(grossPeriod: number, frequency: Frequency): number {
  const thresholds = IE_PRSI_THRESHOLDS_PER_PERIOD[frequency];
  if (!thresholds || thresholds.nilUpTo === 0) return 0;
  return grossPeriod > thresholds.nilUpTo ? IE_PRSI_RATE_OCT_DEC : 0;
}

/**
 * Employer PRSI (Class A) for a full year at even pay — an employer
 * cost, never deducted from take-home pay. Split at €552/week
 * (fortnightly €1,104; 4-weekly €2,208; monthly €2,392 = €552 × 52/12):
 * 9.0% / 11.25% Jan–Sep, 9.15% / 11.40% Oct–Dec, blended the same
 * 39/13 way as the employee rate.
 */
export function employerPrsiAnnual(args: { grossAnnual: number; frequency: Frequency }): number {
  const periods = PERIODS_PER_YEAR[args.frequency];
  const grossPeriod = args.grossAnnual / periods;
  const weeklyEquivalent = grossPeriod * (periods / 52);
  const lowJanSep = weeklyEquivalent <= 552 ? IE_EMPLOYER_PRSI_RATE_LOW_JAN_SEP : IE_EMPLOYER_PRSI_RATE_HIGH_JAN_SEP;
  const lowOctDec = weeklyEquivalent <= 552 ? IE_EMPLOYER_PRSI_RATE_LOW_OCT_DEC : IE_EMPLOYER_PRSI_RATE_HIGH_OCT_DEC;
  const blended = (39 * lowJanSep + 13 * lowOctDec) / 52;
  return roundToCents(args.grossAnnual * blended);
}

// -------------------------------------------------------------- MyFutureFund ---

/** MyFutureFund 2026–28: employee 1.5%, employer 1.5%, State top-up 0.5%. */
export const IE_MYFUTUREFUND_EMPLOYEE_RATE = 0.015;
export const IE_MYFUTUREFUND_EMPLOYER_RATE = 0.015;
export const IE_MYFUTUREFUND_STATE_RATE = 0.005;
/** Employer and State contributions are capped at €80,000 gross earnings (max employer €1,200/yr in 2026–28). */
export const IE_MYFUTUREFUND_EARNINGS_CAP = 80000;
/** Auto-enrolment applies to employees aged 23–60 earning over €20,000/yr across all employments. */
export const IE_MYFUTUREFUND_MIN_EARNINGS = 20000;

/**
 * MyFutureFund contributions for a year. The employee share (1.5% of
 * gross pay) is deducted from NET pay and gets NO income-tax relief —
 * the opposite of a normal pension contribution. The employer share
 * (1.5%) is capped at €80,000 earnings. The NAERSA summary used does
 * not state a cap on the employee share, so none is applied here; the
 * adapter warns on salaries over €80,000 to confirm the point.
 */
export function myFutureFundAnnual(grossAnnual: number): {
  employee: number;
  employer: number;
  stateTopUp: number;
} {
  const gross = Math.max(0, grossAnnual);
  const capped = Math.min(gross, IE_MYFUTUREFUND_EARNINGS_CAP);
  return {
    employee: mulRate(gross, IE_MYFUTUREFUND_EMPLOYEE_RATE),
    employer: mulRate(capped, IE_MYFUTUREFUND_EMPLOYER_RATE),
    stateTopUp: mulRate(capped, IE_MYFUTUREFUND_STATE_RATE),
  };
}

// ------------------------------------------------------------- Overtime (IE) ---

export interface IeOvertimeInput {
  hourlyRate: number;
  regularHoursPerWeek: number;
  overtimeHoursPerWeek: number;
  /** Contractual multiplier — REQUIRED. There is no statutory premium in Ireland. */
  multiplier: number;
  /** Sunday hours worked in the week (s.14 premium is a user input, not a fixed %). */
  sundayHoursPerWeek?: number;
  /** Sunday multiplier from the contract / collective agreement / ERO — REQUIRED if sundayHoursPerWeek > 0. */
  sundayMultiplier?: number;
}

export interface IeOvertimeResult {
  regularPay: number;
  overtimePay: number;
  overtimePremium: number; // amount above the regular rate
  sundayPay: number;
  sundayPremium: number; // amount above the regular rate
  totalWeekly: number;
}

/**
 * Ireland overtime pay: the multiplier comes from the employment
 * contract, collective agreement or sectoral Employment Regulation
 * Order — not from statute. Overtime is ordinary pay for tax, USC
 * and PRSI: there is no separate overtime rate. The Sunday premium
 * (Organisation of Working Time Act 1997, s.14) likewise has no
 * statutory percentage; it is a user input. There is no opt-out from
 * the 48-hour average maximum week in Ireland.
 */
export function overtimePayIE(input: IeOvertimeInput): IeOvertimeResult {
  if (!Number.isFinite(input.multiplier) || input.multiplier < 1) {
    throw new Error("Overtime multiplier is a contractual term — enter the rate from your contract (for example 1.5 for time-and-a-half).");
  }
  const sundayHours = input.sundayHoursPerWeek ?? 0;
  if (sundayHours > 0 && (!input.sundayMultiplier || !Number.isFinite(input.sundayMultiplier) || input.sundayMultiplier < 1)) {
    throw new Error("Sunday hours are entered, but no Sunday multiplier — enter the Sunday rate from your contract (s.14 of the Organisation of Working Time Act sets no percentage).");
  }
  const regularPay = roundToCents(input.hourlyRate * input.regularHoursPerWeek);
  const overtimePay = roundToCents(input.hourlyRate * input.overtimeHoursPerWeek * input.multiplier);
  const sundayPay = roundToCents(input.hourlyRate * sundayHours * (input.sundayMultiplier ?? 1));
  return {
    regularPay,
    overtimePay,
    overtimePremium: roundToCents(input.hourlyRate * input.overtimeHoursPerWeek * (input.multiplier - 1)),
    sundayPay,
    sundayPremium: roundToCents(input.hourlyRate * sundayHours * ((input.sundayMultiplier ?? 1) - 1)),
    totalWeekly: roundToCents(regularPay + overtimePay + sundayPay),
  };
}

/** Minimum wage from 1 Jan 2026: €14.15/hr (age 20+). */
export const IE_MINIMUM_WAGE_2026 = 14.15;
/** Maximum average working week: 48 hours over a 4-month reference period; no opt-out exists in Ireland. */
export const IE_MAX_AVERAGE_WEEK_HOURS = 48;
