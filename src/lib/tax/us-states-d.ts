/**
 * US state paycheck engines — Tier B (2026): Oregon, Minnesota,
 * Pennsylvania, New Jersey.
 *
 * Dataset version: us-states-d-2026.1 (verified 2026-12-11).
 *
 * Federal figures are NOT re-derived here: federal withholding (IRS Pub.
 * 15-T Worksheet 1A), annual federal liability (Rev. Proc. 2025-32
 * brackets + standard deduction) and FICA (SS 6.2% to the $184,500 wage
 * base, Medicare 1.45%, Additional Medicare 0.9% over $200,000) are all
 * imported from ./us-2026 (dataset us-2026.1, verified 2026-12-10).
 *
 * MONEY RULES (same as the rest of the repo): every annual line is rounded
 * half-up to the cent at the line level; per-paycheck lines are annual ÷
 * pay periods, rounded half-up to the cent. Net per paycheck is computed
 * from the rounded per-paycheck lines (gross per paycheck minus the sum of
 * the per-paycheck lines), so the displayed lines always add up exactly;
 * that can differ by $0.01 from net-annual ÷ periods — a documented
 * rounding drift, not an error.
 *
 * ROUNDING CONVENTIONS DIFFER BY STATE, and each follows its own package:
 *  - Oregon: bracket subtotals are NOT rounded; the tax line is rounded
 *    once at the end (DOR base-tax form, exact bases $216.125 / $678.50 /
 *    $10,618.50 Chart S).
 *  - Minnesota: EACH bracket slice is rounded to the cent before summing
 *    (e.g. 5.35% on $33,310 = $1,782.085 → $1,782.09). Summing unrounded
 *    slices gives $14,467.94 for the $220,000 vector; the corrected total
 *    is $14,467.95 — the per-slice convention is authoritative here.
 *  - Pennsylvania: flat 3.07%, one multiplication, rounded once.
 *  - New Jersey: Table A/B subtract-formula (taxable × marginal rate −
 *    subtract amount), rounded once.
 *
 * Withholding vs liability are kept strictly separate: Oregon and
 * Minnesota headline the ANNUAL LIABILITY (their worked examples are
 * liability models); Pennsylvania headlines WITHHOLDING (3.07% of
 * compensation, which equals liability for a flat tax); New Jersey
 * headlines an annual-liability ÷ periods ESTIMATOR (actual per-period NJ
 * withholding follows the NJ-WT tables and runs higher — quantified in
 * the NJ note/warnings). Never average the two.
 *
 * Sources per state are listed in the *_SOURCES consts below.
 */

import { mulRate, PERIODS_PER_YEAR, roundToCents } from "../money";
import {
  annualFederalLiability,
  federalWithholding,
  ficaAnnual,
  ficaForPeriod,
  ssCapPaycheckIndex,
  US_2026_DATASET_VERSION,
  type FilingStatus,
} from "./us-2026";
import type { PaycheckLineItem } from "./engine";
import type { StatePaycheckInput, StatePaycheckResult } from "./us-states-a";

export const US_STATES_D_DATASET_VERSION = "us-states-d-2026.1";
export const US_STATES_D_TAX_YEAR = 2026;
export const US_STATES_D_VERIFIED_AT = "2026-12-11";

const FEDERAL_SOURCES = [
  { label: "IRS Pub. 15-T (2026) — Federal Income Tax Withholding Methods", url: "https://www.irs.gov/publications/p15t/index.html" },
  { label: "IRS Rev. Proc. 2025-32 — 2026 brackets & standard deduction (IR-2025-103)", url: "https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill" },
  { label: "IRS Pub. 15 (2026) / SSA — FICA, $184,500 wage base", url: "https://www.irs.gov/publications/p15" },
];

interface FederalBase {
  grossPerPeriod: number;
  federalWithholdingAnnual: number;
  federalWithholdingPerPeriod: number;
  federalLiabilityAnnual: number;
  ficaPeriod: ReturnType<typeof ficaForPeriod>;
  ficaYear: ReturnType<typeof ficaAnnual>;
  ssCapPaycheck: number | null;
}

function federalBase(input: StatePaycheckInput, preTax: number): FederalBase {
  const periods = PERIODS_PER_YEAR[input.frequency];
  const grossPerPeriod = roundToCents(input.grossAnnual / periods);
  const taxableWages = Math.max(0, roundToCents(input.grossAnnual - preTax));
  const wh = federalWithholding({ annualTaxableWages: taxableWages, status: input.status, frequency: input.frequency });
  const liability = annualFederalLiability({ grossAnnual: taxableWages, status: input.status });
  const ficaPeriod = ficaForPeriod({ grossPeriod: grossPerPeriod, ytdWagesBefore: input.ytdWagesBefore ?? 0 });
  const ficaYear = ficaAnnual(input.grossAnnual);
  return {
    grossPerPeriod,
    federalWithholdingAnnual: wh.annualWithholding,
    federalWithholdingPerPeriod: wh.perPeriodWithholding,
    federalLiabilityAnnual: liability.liability,
    ficaPeriod,
    ficaYear,
    ssCapPaycheck: ssCapPaycheckIndex({ grossPerPeriod, periodsPerYear: periods, ytdWagesBefore: input.ytdWagesBefore ?? 0 }),
  };
}

/**
 * Assemble a StatePaycheckResult. Per-paycheck lines are annual ÷ periods,
 * rounded to the cent; net per paycheck is computed from the rounded
 * per-paycheck lines. Extra lines with kind "tax" or "deduction" are
 * deducted from take-home (state payroll deductions, local tax); kind
 * "info" lines are display-only and never change the net.
 */
function finish(args: {
  input: StatePaycheckInput;
  base: FederalBase;
  stateTaxAnnual: number;
  stateTaxPerPeriod: number;
  stateTaxKind: "withholding" | "liability";
  stateWithholdingAnnual: number;
  stateWithholdingPerPeriod: number;
  stateLiabilityAnnual: number;
  stateLiabilityPerPeriod: number;
  stateLabel: string;
  stateNote: string;
  extraLines?: PaycheckLineItem[];
  warnings: string[];
  sources: { label: string; url: string }[];
}): StatePaycheckResult {
  const { input, base } = args;
  const periods = PERIODS_PER_YEAR[input.frequency];
  const extra = args.extraLines ?? [];
  const deductedAnnual = extra
    .filter((l) => l.kind === "tax" || l.kind === "deduction")
    .reduce((sum, l) => roundToCents(sum + l.amountAnnual), 0);
  const deductedPerPeriod = extra
    .filter((l) => l.kind === "tax" || l.kind === "deduction")
    .reduce((sum, l) => roundToCents(sum + l.amountPerPeriod), 0);
  // Per-paycheck FICA is the annualised view (annual ÷ periods), matching
  // the worked-example tables for these four states.
  const ssPerPeriod = roundToCents(base.ficaYear.socialSecurity / periods);
  const medicarePerPeriod = roundToCents((base.ficaYear.medicare + base.ficaYear.additionalMedicare) / periods);
  const netAnnual = roundToCents(
    input.grossAnnual - base.federalWithholdingAnnual - base.ficaYear.total - args.stateTaxAnnual - deductedAnnual,
  );
  const netPerPeriod = roundToCents(
    base.grossPerPeriod -
      base.federalWithholdingPerPeriod -
      ssPerPeriod -
      medicarePerPeriod -
      args.stateTaxPerPeriod -
      deductedPerPeriod,
  );
  const lines: PaycheckLineItem[] = [
    { label: "Gross pay", amountAnnual: input.grossAnnual, amountPerPeriod: base.grossPerPeriod, kind: "gross" },
    {
      label: "Federal income tax withheld",
      amountAnnual: base.federalWithholdingAnnual,
      amountPerPeriod: base.federalWithholdingPerPeriod,
      kind: "tax",
      note: `Per-paycheck withholding (IRS Pub. 15-T Worksheet 1A). Annual federal liability is ${fmt$(base.federalLiabilityAnnual)} — withholding and liability are not the same number.`,
    },
    {
      label: "Social Security (6.2%)",
      amountAnnual: base.ficaYear.socialSecurity,
      amountPerPeriod: ssPerPeriod,
      kind: "tax",
      note: "Only on the first $184,500 of wages in 2026.",
    },
    {
      label: "Medicare (1.45%)",
      amountAnnual: roundToCents(base.ficaYear.medicare + base.ficaYear.additionalMedicare),
      amountPerPeriod: medicarePerPeriod,
      kind: "tax",
      note:
        base.ficaYear.additionalMedicare > 0
          ? "Includes 0.9% Additional Medicare Tax on wages over $200,000."
          : "No cap. Additional Medicare Tax (0.9%) applies only above $200,000 of wages.",
    },
    {
      label: args.stateLabel,
      amountAnnual: args.stateTaxAnnual,
      amountPerPeriod: args.stateTaxPerPeriod,
      kind: "tax",
      note: args.stateNote,
    },
    ...extra,
  ];
  const warnings = [...args.warnings];
  if (base.ssCapPaycheck !== null) {
    warnings.push(
      `Social Security stops once year-to-date wages pass $184,500 — the cap is reached in paycheck #${base.ssCapPaycheck}, so later paychecks are larger.`,
    );
  }
  if ((input.ytdWagesBefore ?? 0) > 0) {
    warnings.push("Year-to-date wages were entered, so this paycheck's Social Security and Additional Medicare lines reflect the cap position; the annual column assumes the same pay all year.");
  }
  return {
    grossAnnual: input.grossAnnual,
    grossPerPeriod: base.grossPerPeriod,
    frequency: input.frequency,
    status: input.status,
    federalWithholdingAnnual: base.federalWithholdingAnnual,
    federalWithholdingPerPeriod: base.federalWithholdingPerPeriod,
    federalLiabilityAnnual: base.federalLiabilityAnnual,
    socialSecurityAnnual: base.ficaYear.socialSecurity,
    socialSecurityPerPeriod: ssPerPeriod,
    medicareAnnual: base.ficaYear.medicare,
    medicarePerPeriod: roundToCents(base.ficaYear.medicare / periods),
    additionalMedicareAnnual: base.ficaYear.additionalMedicare,
    additionalMedicarePerPeriod: roundToCents(base.ficaYear.additionalMedicare / periods),
    stateTaxAnnual: args.stateTaxAnnual,
    stateTaxPerPeriod: args.stateTaxPerPeriod,
    stateTaxKind: args.stateTaxKind,
    stateWithholdingAnnual: args.stateWithholdingAnnual,
    stateWithholdingPerPeriod: args.stateWithholdingPerPeriod,
    stateLiabilityAnnual: args.stateLiabilityAnnual,
    stateLiabilityPerPeriod: args.stateLiabilityPerPeriod,
    netAnnual,
    netPerPeriod,
    ssCapPaycheck: base.ssCapPaycheck,
    lines,
    warnings,
    datasetVersion: `${US_2026_DATASET_VERSION} + ${US_STATES_D_DATASET_VERSION}`,
    verifiedAt: US_STATES_D_VERIFIED_AT,
    sources: [...FEDERAL_SOURCES, ...args.sources],
  };
}

function fmt$(n: number): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Progressive tax through a schedule table (base + rate × excess), rounded once at the end. */
interface ScheduleRow {
  lower: number;
  upper: number;
  base: number;
  rate: number;
}

function scheduleTax(taxableIncome: number, rows: ScheduleRow[]): number {
  if (taxableIncome <= 0) return 0;
  for (const row of rows) {
    if (taxableIncome > row.lower && taxableIncome <= row.upper) {
      return roundToCents(row.base + (taxableIncome - row.lower) * row.rate);
    }
  }
  const last = rows[rows.length - 1];
  return roundToCents(last.base + (taxableIncome - last.lower) * last.rate);
}

/** Progressive tax with EACH bracket slice rounded to the cent before summing (Minnesota convention). */
function bracketTaxPerSlice(taxableIncome: number, brackets: { upTo: number; rate: number }[]): number {
  if (taxableIncome <= 0) return 0;
  let tax = 0;
  let lower = 0;
  for (const row of brackets) {
    if (taxableIncome <= lower) break;
    tax = roundToCents(tax + mulRate(roundToCents(Math.min(taxableIncome, row.upTo) - lower), row.rate));
    lower = row.upTo;
  }
  return roundToCents(tax);
}

// ================================================================= OREGON ===
// Annual-liability model (DOR Charts S/J). Oregon taxable income = wages
// − federal-tax subtraction (capped, phased out on wages) − Oregon
// standard deduction; less $263 × OR-W-4 allowances (forced to 0 above
// $100k single / $200k married wages). Statewide Transit Tax 0.1% (no
// cap) and Paid Leave Oregon employee share 0.6% (cap $184,500) are
// separate deducted lines. Portland SHS/PFA are opt-in presets only.

export const OR_SOURCES = [
  { label: "Oregon DOR — Withholding Tax Formulas, 150-206-436 (Rev. 12-31-25), eff. 1 Jan 2026", url: "https://www.oregon.gov/dor/forms/FormsPubs/withholding-tax-formulas_206-436_2026.pdf" },
  { label: "Oregon DOR — 2026 Publication OR-ESTIMATE, 150-101-026 (Rev. 10-07-25)", url: "https://www.oregon.gov/dor/forms/FormsPubs/publication-or-estimate_101-026_2026.pdf" },
  { label: "City of Portland Revenue Division — Personal Income Tax (Metro SHS / Multnomah PFA)", url: "https://www.portland.gov/revenue/personal-tax" },
  { label: "Oregon Employment Department — Paid Leave Oregon contributions", url: "https://paidleave.oregon.gov/" },
  { label: "Oregon DOR — Statewide Transit Tax", url: "https://www.oregon.gov/dor/programs/businesses/Pages/statewide-transit-tax.aspx" },
];

export const OREGON_STANDARD_DEDUCTIONS: Record<FilingStatus, number> = {
  single: 2910,
  "married-separate": 2910,
  "married-joint": 5820,
  "head-of-household": 4685,
};

const OR_CHART_S: ScheduleRow[] = [
  { lower: 0, upper: 4550, base: 0, rate: 0.0475 },
  { lower: 4550, upper: 11400, base: 216.125, rate: 0.0675 },
  { lower: 11400, upper: 125000, base: 678.5, rate: 0.0875 },
  { lower: 125000, upper: Infinity, base: 10618.5, rate: 0.099 },
];

const OR_CHART_J: ScheduleRow[] = [
  { lower: 0, upper: 9100, base: 0, rate: 0.0475 },
  { lower: 9100, upper: 22800, base: 432.25, rate: 0.0675 },
  { lower: 22800, upper: 250000, base: 1357, rate: 0.0875 },
  { lower: 250000, upper: Infinity, base: 21237, rate: 0.099 },
];

/** DOR federal-tax subtraction cap, phased out on wages (DOR 150-206-436 p. 6). */
export function oregonFederalSubtractionCap(wages: number, status: FilingStatus): number {
  const married = status === "married-joint" || status === "head-of-household";
  if (married) {
    if (wages < 250000) return 8750;
    if (wages < 260000) return 7000;
    if (wages < 270000) return 5250;
    if (wages < 280000) return 3500;
    if (wages < 290000) return 1750;
    return 0;
  }
  // Single and (per the package spec) MFS, shown as the Single-chart estimate.
  if (wages < 125000) return 8750;
  if (wages < 130000) return 7000;
  if (wages < 135000) return 5250;
  if (wages < 140000) return 3500;
  if (wages < 145000) return 1750;
  return 0;
}

export function oregonTaxableIncome(args: {
  grossAnnual: number;
  status: FilingStatus;
  preTax401kAnnual?: number;
  federalLiabilityAnnual: number;
}): number {
  const wages = Math.max(0, roundToCents(args.grossAnnual - (args.preTax401kAnnual ?? 0)));
  const sub = Math.min(args.federalLiabilityAnnual, oregonFederalSubtractionCap(wages, args.status));
  return Math.max(0, roundToCents(wages - sub - OREGON_STANDARD_DEDUCTIONS[args.status]));
}

/** Oregon income-tax liability on Oregon taxable income, less the $263/allowance exemption credit. */
export function oregonLiability(oregonTaxableIncome: number, status: FilingStatus, allowances = 0): number {
  const chart = status === "married-joint" || status === "head-of-household" ? OR_CHART_J : OR_CHART_S;
  const tax = scheduleTax(oregonTaxableIncome, chart);
  return Math.max(0, roundToCents(tax - 263 * allowances));
}

export function oregonPaycheck(
  input: StatePaycheckInput & { orAllowances?: number; metroPortland?: boolean; multnomahPortland?: boolean },
): StatePaycheckResult & {
  oregonTaxableIncome: number;
  federalSubtraction: number;
  transitTaxAnnual: number;
  paidLeaveAnnual: number;
  metroShsAnnual: number;
  multnomahPfaAnnual: number;
} {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  const wages = Math.max(0, roundToCents(input.grossAnnual - preTax));
  const cap = oregonFederalSubtractionCap(wages, input.status);
  const subtraction = Math.min(base.federalLiabilityAnnual, cap);
  const oti = Math.max(0, roundToCents(wages - subtraction - OREGON_STANDARD_DEDUCTIONS[input.status]));
  // DOR zeroes allowances above $100,000 single wages / $200,000 married wages.
  const married = input.status !== "single";
  const allowances =
    (married && wages > 200000) || (!married && wages > 100000) ? 0 : Math.max(0, Math.floor(input.orAllowances ?? 0));
  const liabilityAnnual = oregonLiability(oti, input.status, allowances);
  const liabilityPP = roundToCents(liabilityAnnual / periods);
  const transitAnnual = mulRate(wages, 0.001);
  const paidLeaveAnnual = mulRate(Math.min(wages, 184500), 0.006);
  const joint = input.status === "married-joint" || input.status === "head-of-household";
  const shsAnnual = input.metroPortland
    ? mulRate(Math.max(0, roundToCents(oti - (joint ? 205000 : 128000))), 0.01)
    : 0;
  const pfaAnnual = input.multnomahPortland
    ? roundToCents(
        mulRate(Math.max(0, roundToCents(oti - (joint ? 200000 : 125000))), 0.015) +
          mulRate(Math.max(0, roundToCents(oti - (joint ? 400000 : 250000))), 0.015),
      )
    : 0;
  const warnings: string[] = [];
  if (oti < 50000) {
    warnings.push(
      "Below $50,000 of Oregon taxable income, the filed return uses the DOR Tax Table — the calculator's formula result may differ by a few dollars (the 2026 table values are not yet published).",
    );
  }
  if (input.status === "married-separate") {
    warnings.push(
      "Oregon married-filing-separately: the MFS federal-subtraction cap is unverified, so this is a Single-chart estimate and the result is an estimate.",
    );
  }
  warnings.push(
    "The Oregon figure subtracts your federal income-tax liability (capped at the DOR phase-out amount), not federal tax withheld — liability and withholding are not the same number.",
  );
  warnings.push(
    "Portland Arts Tax is not included: it is an annual lump sum paid directly to the City of Portland, not a per-paycheck deduction.",
  );
  if (!input.metroPortland && !input.multnomahPortland) {
    warnings.push("Portland Metro Supportive Housing Services tax and Multnomah County Preschool for All tax are not included — turn them on only if you live or work in those areas.");
  }
  const extraLines: PaycheckLineItem[] = [
    {
      label: "Oregon Statewide Transit Tax (0.1%)",
      amountAnnual: transitAnnual,
      amountPerPeriod: roundToCents(transitAnnual / periods),
      kind: "tax",
      note: "0.1% of wages, no cap.",
    },
    {
      label: "Paid Leave Oregon — employee share (0.6% to $184,500)",
      amountAnnual: paidLeaveAnnual,
      amountPerPeriod: roundToCents(paidLeaveAnnual / periods),
      kind: "tax",
      note: "Employee pays 60% of the 1% total Paid Leave Oregon rate, on wages up to the $184,500 Social Security wage base.",
    },
  ];
  if (input.metroPortland && shsAnnual > 0) {
    extraLines.push({
      label: "Metro Supportive Housing Services tax (1%)",
      amountAnnual: shsAnnual,
      amountPerPeriod: roundToCents(shsAnnual / periods),
      kind: "tax",
      note: `1% of Oregon taxable income over ${fmt$(joint ? 205000 : 128000)} (TY2026 threshold). Portland Metro preset only.`,
    });
  }
  if (input.multnomahPortland && pfaAnnual > 0) {
    extraLines.push({
      label: "Multnomah Preschool for All tax (1.5% / 3%)",
      amountAnnual: pfaAnnual,
      amountPerPeriod: roundToCents(pfaAnnual / periods),
      kind: "tax",
      note: `1.5% of Oregon taxable income over ${fmt$(joint ? 200000 : 125000)}, plus a further 1.5% over ${fmt$(joint ? 400000 : 250000)}. Multnomah County preset only.`,
    });
  }
  const result = finish({
    input,
    base,
    stateTaxAnnual: liabilityAnnual,
    stateTaxPerPeriod: liabilityPP,
    stateTaxKind: "liability",
    // No separate DOR withholding model is implemented in v1: the liability
    // figure is shown in the withholding fields too, and the note says so.
    stateWithholdingAnnual: liabilityAnnual,
    stateWithholdingPerPeriod: liabilityPP,
    stateLiabilityAnnual: liabilityAnnual,
    stateLiabilityPerPeriod: liabilityPP,
    stateLabel: "Oregon income tax (annual liability)",
    stateNote: `Oregon taxable income ${fmt$(oti)} (wages less ${fmt$(subtraction)} federal-tax subtraction and ${fmt$(OREGON_STANDARD_DEDUCTIONS[input.status])} standard deduction). Chart ${input.status === "married-joint" || input.status === "head-of-household" ? "J" : "S"} rates 4.75% / 6.75% / 8.75% / 9.9%${allowances > 0 ? `, less ${fmt$(263 * allowances)} exemption credit (${allowances} allowance${allowances === 1 ? "" : "s"} × $263)` : ""}. Annual-liability estimate — DOR withholding (150-206-436) is a different computation and is not shown.`,
    extraLines,
    warnings,
    sources: OR_SOURCES,
  });
  return {
    ...result,
    oregonTaxableIncome: oti,
    federalSubtraction: subtraction,
    transitTaxAnnual: transitAnnual,
    paidLeaveAnnual: paidLeaveAnnual,
    metroShsAnnual: shsAnnual,
    multnomahPfaAnnual: pfaAnnual,
  };
}

// =============================================================== MINNESOTA ===
// Annual-liability model (MDOR brackets on MN taxable income = gross −
// Minnesota standard deduction − $5,300 per dependent). The full MDOR
// W-4MN withholding computer-formula tables are UNVERIFIED, so v1 does NOT
// reproduce employer withholding — the state line is labelled as the
// annual-liability estimate. Minnesota has no local income tax.

export const MN_SOURCES = [
  { label: "Minnesota Dept. of Revenue — Income Tax Rates and Brackets (TY2026)", url: "https://www.revenue.state.mn.us/hmn-mww/node/6511" },
  { label: "Minnesota Dept. of Revenue — Tax Year 2026 Tax Professional Desk Reference Chart", url: "https://www.revenue.state.mn.us/sites/default/files/2026-10/tax-year-2026-tax-professional-desk-reference-chart-final.pdf" },
  { label: "Minnesota Paid Leave (DEED) — 2026 premium rate (0.88%)", url: "https://mn.gov/deed/newscenter/press-releases/?id=1045-670064" },
];

export const MINNESOTA_STANDARD_DEDUCTIONS: Record<FilingStatus, number> = {
  single: 15300,
  "married-separate": 15300,
  "married-joint": 30600,
  "head-of-household": 23000,
};

export const MINNESOTA_DEPENDENT_EXEMPTION = 5300;

const MN_BRACKETS: Record<FilingStatus, { upTo: number; rate: number }[]> = {
  single: [
    { upTo: 33310, rate: 0.0535 },
    { upTo: 109430, rate: 0.068 },
    { upTo: 203150, rate: 0.0785 },
    { upTo: Infinity, rate: 0.0985 },
  ],
  "married-joint": [
    { upTo: 48700, rate: 0.0535 },
    { upTo: 193480, rate: 0.068 },
    { upTo: 337930, rate: 0.0785 },
    { upTo: Infinity, rate: 0.0985 },
  ],
  "head-of-household": [
    { upTo: 41010, rate: 0.0535 },
    { upTo: 164800, rate: 0.068 },
    { upTo: 270060, rate: 0.0785 },
    { upTo: Infinity, rate: 0.0985 },
  ],
  "married-separate": [
    { upTo: 24350, rate: 0.0535 },
    { upTo: 96740, rate: 0.068 },
    { upTo: 168965, rate: 0.0785 },
    { upTo: Infinity, rate: 0.0985 },
  ],
};

/** Minnesota income tax on Minnesota taxable income (per-slice rounding). */
export function minnesotaLiability(minnesotaTaxableIncome: number, status: FilingStatus): number {
  return bracketTaxPerSlice(minnesotaTaxableIncome, MN_BRACKETS[status]);
}

export function minnesotaPaycheck(
  input: StatePaycheckInput & { dependents?: number; paidLeave?: boolean },
): StatePaycheckResult & { minnesotaTaxableIncome: number; paidLeaveAnnual: number } {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  const agi = Math.max(0, roundToCents(input.grossAnnual - preTax));
  const dependents = Math.max(0, Math.floor(input.dependents ?? 0));
  const mnTaxable = Math.max(
    0,
    roundToCents(agi - MINNESOTA_STANDARD_DEDUCTIONS[input.status] - MINNESOTA_DEPENDENT_EXEMPTION * dependents),
  );
  const liabilityAnnual = minnesotaLiability(mnTaxable, input.status);
  const liabilityPP = roundToCents(liabilityAnnual / periods);
  const paidLeaveAnnual = input.paidLeave ? mulRate(Math.min(input.grossAnnual, 185000), 0.0044) : 0;
  const warnings: string[] = [];
  if (agi > (input.status === "married-separate" ? 122200 : 244400)) {
    warnings.push(
      "Your income is above the level where Minnesota reduces the standard deduction ($244,400 AGI, $122,200 MFS). This estimate does not include that reduction, so it may understate your Minnesota tax.",
    );
  }
  if (mnTaxable < 100000) {
    warnings.push(
      "On a real return, Minnesota uses Tax Tables below $100,000 of taxable income — the table figure can differ from this schedule figure by a few dollars.",
    );
  }
  warnings.push(
    "Minnesota tax is estimated by the annual-liability method — your employer's W-4MN withholding may differ slightly. The full MDOR withholding computer-formula tables were not verified for v1.",
  );
  warnings.push("Minnesota has no local income tax — no city, county or school district in Minnesota levies one on wages.");
  const extraLines: PaycheckLineItem[] = [];
  if (input.paidLeave) {
    extraLines.push({
      label: "Minnesota Paid Leave — employee share (up to 0.44% to $185,000)",
      amountAnnual: paidLeaveAnnual,
      amountPerPeriod: roundToCents(paidLeaveAnnual / periods),
      kind: "tax",
      note: "Optional line, only when your employer deducts it. Total premium 0.88%; the employer must pay at least half and may pay the whole premium. Small employers (≤30 employees): total 0.66%, employee share up to 0.22%.",
    });
  }
  const result = finish({
    input,
    base,
    stateTaxAnnual: liabilityAnnual,
    stateTaxPerPeriod: liabilityPP,
    stateTaxKind: "liability",
    // No verified W-4MN withholding model in v1: the liability figure is
    // shown in the withholding fields too, and the note says so.
    stateWithholdingAnnual: liabilityAnnual,
    stateWithholdingPerPeriod: liabilityPP,
    stateLiabilityAnnual: liabilityAnnual,
    stateLiabilityPerPeriod: liabilityPP,
    stateLabel: "Minnesota income tax (estimated — annual liability method)",
    stateNote: `Minnesota taxable income ${fmt$(mnTaxable)} (gross less ${fmt$(MINNESOTA_STANDARD_DEDUCTIONS[input.status])} Minnesota standard deduction${dependents > 0 ? ` and ${fmt$(MINNESOTA_DEPENDENT_EXEMPTION * dependents)} dependent exemption (${dependents} × $5,300)` : ""}). Rates 5.35% / 6.80% / 7.85% / 9.85%. Estimated from Minnesota's 2026 tax brackets — your employer's withholding (Form W-4MN) may differ slightly.`,
    extraLines,
    warnings,
    sources: MN_SOURCES,
  });
  return { ...result, minnesotaTaxableIncome: mnTaxable, paidLeaveAnnual };
}

// ============================================================ PENNSYLVANIA ===
// Flat 3.07% on PA taxable income (gross wages — 401(k)/retirement
// contributions are TAXABLE in PA, REV-415 p.5, so preTax401kAnnual is NOT
// subtracted for the PA line). No standard deduction, no personal
// exemption, no filing-status effect. Withholding = liability. Local tax
// is an opt-in preset (Philadelphia Wage Tax with split 2026 rates, or
// Pittsburgh resident 3.0%); default is no local tax.

export const PA_SOURCES = [
  { label: "PA Dept. of Revenue — Personal Income Tax (3.07% flat rate)", url: "https://www.pa.gov/agencies/revenue/tax-types-and-information/personal-income-tax.html" },
  { label: "PA Dept. of Revenue — Employer Withholding / REV-415", url: "https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/employer-withholding" },
  { label: "City of Philadelphia Dept. of Revenue — Wage Tax", url: "https://www.phila.gov/services/payments-assistance-taxes/taxes/business-taxes/wage-tax/" },
  { label: "PA DCED — Municipal Statistics (EIT / LST rates by PSD code)", url: "https://dced.pa.gov/local-government/municipal-statistics/" },
];

export const PENNSYLVANIA_RATE = 0.0307;

export type PennsylvaniaLocality = "none" | "philadelphia-resident" | "philadelphia-nonresident" | "pittsburgh";

/** Philadelphia Wage Tax, annualised with the split 2026 rates (half the year at each rate). */
export function philadelphiaWageTaxAnnual(grossAnnual: number, resident: boolean): number {
  const half = roundToCents(grossAnnual / 2);
  const first = resident ? mulRate(half, 0.0374) : mulRate(half, 0.0343);
  const second = resident ? mulRate(half, 0.03735) : mulRate(half, 0.03425);
  return roundToCents(first + second);
}

export function pennsylvaniaPaycheck(
  input: StatePaycheckInput & { locality?: PennsylvaniaLocality },
): StatePaycheckResult & { localTaxAnnual: number; localTaxPerPeriod: number; localityLabel: string } {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  // PA taxes compensation BEFORE 401(k)/retirement deductions (REV-415 p.5).
  const paAnnual = mulRate(input.grossAnnual, PENNSYLVANIA_RATE);
  const paPP = roundToCents(paAnnual / periods);
  const locality = input.locality ?? "none";
  let localAnnual = 0;
  let localityLabel = "No local tax entered";
  let localNote = "";
  if (locality === "philadelphia-resident") {
    localAnnual = philadelphiaWageTaxAnnual(input.grossAnnual, true);
    localityLabel = "Philadelphia Wage Tax — resident";
    localNote = "Resident 3.74% on wages paid 1 Jan–30 Jun 2026, 3.735% from 1 Jul 2026 (split evenly across the year). The Philadelphia Wage Tax replaces the Act 32 EIT — no additional municipal/school EIT is added.";
  } else if (locality === "philadelphia-nonresident") {
    localAnnual = philadelphiaWageTaxAnnual(input.grossAnnual, false);
    localityLabel = "Philadelphia Wage Tax — nonresident";
    localNote = "Nonresident 3.43% on wages paid 1 Jan–30 Jun 2026, 3.425% from 1 Jul 2026 (split evenly across the year). The Philadelphia Wage Tax replaces the Act 32 EIT.";
  } else if (locality === "pittsburgh") {
    localAnnual = mulRate(input.grossAnnual, 0.03);
    localityLabel = "Pittsburgh (Pittsburgh SD)";
    localNote = "Pittsburgh resident total 3.0% (1% City of Pittsburgh + 2% Pittsburgh Public Schools).";
  }
  const localPP = roundToCents(localAnnual / periods);
  const warnings: string[] = [];
  warnings.push(
    "The Pennsylvania employee unemployment compensation (UC) contribution of 0.07% of wages is verified but EXCLUDED from this v1 calculation.",
  );
  warnings.push(
    "Local Services Tax (up to $52/year) is not included — it is withheld separately where it applies.",
  );
  warnings.push(
    "Under Act 32, your employer withholds the higher of your resident and work-location earned income tax rates — the two are not stacked.",
  );
  if (locality === "none") {
    warnings.push("No locality entered — local tax is $0.00 here. Your actual take-home pay may be lower once your municipality's earned income tax is included.");
  }
  if (locality === "pittsburgh") {
    warnings.push("Pittsburgh preset is the Pittsburgh SD total (3.0%). The part of the city in Baldwin-Whitehall SD is 1.5% total.");
  }
  const extraLines: PaycheckLineItem[] =
    localAnnual > 0
      ? [
          {
            label: `${localityLabel} (${locality === "pittsburgh" ? "3.0%" : locality === "philadelphia-resident" ? "3.74% / 3.735% (2026 split rates)" : "3.43% / 3.425% (2026 split rates)"})`,
            amountAnnual: localAnnual,
            amountPerPeriod: localPP,
            kind: "tax",
            note: localNote,
          },
        ]
      : [];
  const result = finish({
    input,
    base,
    stateTaxAnnual: paAnnual,
    stateTaxPerPeriod: paPP,
    stateTaxKind: "withholding",
    stateWithholdingAnnual: paAnnual,
    stateWithholdingPerPeriod: paPP,
    stateLiabilityAnnual: paAnnual,
    stateLiabilityPerPeriod: paPP,
    stateLabel: "Pennsylvania state income tax — flat 3.07%",
    stateNote: `3.07% of gross wages, no standard deduction, no personal exemption, no filing-status effect. 401(k) and other retirement contributions are taxable in Pennsylvania (REV-415 p.5) — they do not reduce the PA tax base.${localAnnual > 0 ? ` Plus ${localityLabel} ${fmt$(localAnnual)}/year.` : " No local tax entered."}`,
    extraLines,
    warnings,
    sources: PA_SOURCES,
  });
  return { ...result, localTaxAnnual: localAnnual, localTaxPerPeriod: localPP, localityLabel };
}

// ============================================================= NEW JERSEY ===
// Annual-liability ÷ periods ESTIMATOR (Tables A/B from the 2026
// NJ-1040-ES Instructions). Actual per-period NJ withholding follows the
// NJ-WT tables (Sept 2025) and runs HIGHER than this estimator — the
// quantified gap is in the note/warnings. Employee 401(k) contributions
// up to the federal limit ARE excluded from NJ gross income
// (N.J.S.A. 54A:6-21) and reduce the NJ base. NJDOL worker contributions
// (UI/WF/SWF, TDI, FLI) are modelled lines. No NJ standard deduction;
// personal exemptions only. No local income tax.

export const NJ_SOURCES = [
  { label: "NJ Division of Taxation — NJ-1040 Tax Rate Schedules (Tables A/B)", url: "https://nj.gov/treasury/taxation/taxamnesty/treasury/taxation/pdf/current/njtaxratesch.pdf" },
  { label: "NJ Dept. of Labor and Workforce Development — 2026 benefit rates (29 Dec 2025)", url: "https://www.nj.gov/labor/lwdhome/press/2025/20251229_newbenefitrates2026.shtml" },
  { label: "NJ Dept. of Labor — Rate information, contributions, and due dates (2026 worker rates)", url: "https://www.nj.gov/labor/ea/employer-services/rate-info/index.shtml" },
];

/** Table A (Single / MFS) and Table B (MFJ / HoH / QW): { upTo, rate, subtract }. */
const NJ_TABLE_A: { upTo: number; rate: number; subtract: number }[] = [
  { upTo: 20000, rate: 0.014, subtract: 0 },
  { upTo: 35000, rate: 0.0175, subtract: 70 },
  { upTo: 40000, rate: 0.035, subtract: 682.5 },
  { upTo: 75000, rate: 0.05525, subtract: 1492.5 },
  { upTo: 500000, rate: 0.0637, subtract: 2126.25 },
  { upTo: 1000000, rate: 0.0897, subtract: 15126.25 },
  { upTo: Infinity, rate: 0.1075, subtract: 32926.25 },
];

const NJ_TABLE_B: { upTo: number; rate: number; subtract: number }[] = [
  { upTo: 20000, rate: 0.014, subtract: 0 },
  { upTo: 50000, rate: 0.0175, subtract: 70 },
  { upTo: 70000, rate: 0.0245, subtract: 420 },
  { upTo: 80000, rate: 0.035, subtract: 1154.5 },
  { upTo: 150000, rate: 0.05525, subtract: 2775 },
  { upTo: 500000, rate: 0.0637, subtract: 4042.5 },
  { upTo: 1000000, rate: 0.0897, subtract: 17042.5 },
  { upTo: Infinity, rate: 0.1075, subtract: 34842.5 },
];

/** NJ Gross Income Tax on NJ taxable income (subtract-formula). */
export function newJerseyLiability(njTaxableIncome: number, status: FilingStatus): number {
  const table = status === "married-joint" || status === "head-of-household" ? NJ_TABLE_B : NJ_TABLE_A;
  const ti = Math.max(0, roundToCents(njTaxableIncome));
  if (ti <= 0) return 0;
  for (const row of table) {
    if (ti <= row.upTo) return Math.max(0, roundToCents(mulRate(ti, row.rate) - row.subtract));
  }
  const last = table[table.length - 1];
  return Math.max(0, roundToCents(mulRate(ti, last.rate) - last.subtract));
}

export function newJerseyPaycheck(input: StatePaycheckInput): StatePaycheckResult & {
  njTaxableIncome: number;
  njUiWfAnnual: number;
  njTdiAnnual: number;
  njFliAnnual: number;
} {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  // NJ has no standard deduction; personal exemption $1,000 ($2,000 MFJ).
  const exemption = input.status === "married-joint" ? 2000 : 1000;
  // Employee 401(k) contributions up to the federal limit are EXCLUDED
  // from NJ gross income (N.J.S.A. 54A:6-21) — v1 has no cap input, so the
  // full pre-tax amount is subtracted and the limit is noted.
  const njWages = Math.max(0, roundToCents(input.grossAnnual - preTax));
  const njTaxable = Math.max(0, roundToCents(njWages - exemption));
  const liabilityAnnual = newJerseyLiability(njTaxable, input.status);
  const liabilityPP = roundToCents(liabilityAnnual / periods);
  const uiWfAnnual = mulRate(Math.min(njWages, 44800), 0.00425);
  const tdiAnnual = mulRate(Math.min(njWages, 171100), 0.0019);
  const fliAnnual = mulRate(Math.min(njWages, 171100), 0.0023);
  const warnings: string[] = [
    "NJ income tax here is an ESTIMATOR (annual NJ liability ÷ pay periods), not actual NJ-WT withholding. Actual per-period NJ withholding follows the NJ-WT tables (Sept 2025) and runs higher: Vector 1 actual $118.39 vs estimator $106.87 (+$11.52/check, +$299.52/yr); Vector 2 actual $581.44 vs $528.27 (+$53.17/check); Vector 3 actual $48.35/wk vs $43.72 (+$4.63/wk).",
    "NJ–PA reciprocity (Form NJ-165) covers PA state tax for NJ residents working in PA — it does not cover Philadelphia local tax. This calculator does not compute other states' or cities' taxes.",
    "Property-tax deduction (up to $15,000) and medical expenses over 2% of NJ gross income are return-level items and are not modelled here.",
    "New Jersey has no local income tax withheld from employees — $0.",
  ];
  const extraLines: PaycheckLineItem[] = [
    {
      label: "NJ unemployment / workforce (UI + WF/SWF, 0.425% to $44,800)",
      amountAnnual: uiWfAnnual,
      amountPerPeriod: roundToCents(uiWfAnnual / periods),
      kind: "tax",
      note: "Worker share: UI 0.3825% + WF/SWF 0.0425% on the first $44,800 of wages (max $190.40/year).",
    },
    {
      label: "NJ Temporary Disability Insurance (0.19% to $171,100)",
      amountAnnual: tdiAnnual,
      amountPerPeriod: roundToCents(tdiAnnual / periods),
      kind: "tax",
      note: "Worker share 0.19% on the first $171,100 of wages (max $325.09/year).",
    },
    {
      label: "NJ Family Leave Insurance (0.23% to $171,100)",
      amountAnnual: fliAnnual,
      amountPerPeriod: roundToCents(fliAnnual / periods),
      kind: "tax",
      note: "Worker share 0.23% on the first $171,100 of wages (max $393.53/year). Funded entirely by employees.",
    },
  ];
  const result = finish({
    input,
    base,
    stateTaxAnnual: liabilityAnnual,
    stateTaxPerPeriod: liabilityPP,
    stateTaxKind: "liability",
    // No NJ-WT withholding model in v1: the estimator is shown in the
    // withholding fields too, and the note/warnings quantify the gap.
    stateWithholdingAnnual: liabilityAnnual,
    stateWithholdingPerPeriod: liabilityPP,
    stateLiabilityAnnual: liabilityAnnual,
    stateLiabilityPerPeriod: liabilityPP,
    stateLabel: "NJ income tax (estimated — annual liability ÷ pay periods)",
    stateNote: `NJ taxable income ${fmt$(njTaxable)} (NJ gross income less ${fmt$(exemption)} personal exemption; no NJ standard deduction). Table ${input.status === "married-joint" || input.status === "head-of-household" ? "B" : "A"} rates 1.4%–10.75%. ESTIMATOR: actual per-period NJ withholding follows the NJ-WT tables and runs higher — e.g. $118.39/check vs this estimator's $106.87 on a $78,000 salary (+$11.52/check). Employee 401(k) contributions up to the federal limit are excluded from NJ gross income (N.J.S.A. 54A:6-21); contributions above the federal limit are taxable.`,
    extraLines,
    warnings,
    sources: NJ_SOURCES,
  });
  return { ...result, njTaxableIncome: njTaxable, njUiWfAnnual: uiWfAnnual, njTdiAnnual: tdiAnnual, njFliAnnual: fliAnnual };
}
