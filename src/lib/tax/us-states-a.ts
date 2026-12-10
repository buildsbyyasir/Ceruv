/**
 * US state paycheck engines — Tier A (2026): North Carolina, Tennessee,
 * South Carolina, Indiana, Ohio, Virginia.
 *
 * Dataset version: us-states-a-2026.1
 *
 * Federal figures are NOT re-derived here: federal withholding (IRS Pub.
 * 15-T Worksheet 1A), annual federal liability (Rev. Proc. 2025-32
 * brackets + standard deduction) and FICA (SS 6.2% to the $184,500 wage
 * base, Medicare 1.45%, Additional Medicare 0.9% over $200,000) are all
 * imported from ./us-2026 (dataset us-2026.1, verified 2026-12-10).
 *
 * Withholding vs liability are kept strictly separate, because the IRS
 * and the states do: the per-paycheck state line is WITHHOLDING wherever
 * a state withholding formula exists (NC, SC, IN); Ohio and Virginia
 * headline the ANNUAL LIABILITY (their worked examples are liability
 * models) and show withholding as a separate labelled comparison line.
 * Never average the two.
 *
 * Sources per state are listed in the *_SOURCES consts below.
 */

import { mulRate, PERIODS_PER_YEAR, roundToCents, type Frequency } from "../money";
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

export const US_STATES_A_DATASET_VERSION = "us-states-a-2026.1";
export const US_STATES_A_TAX_YEAR = 2026;
export const US_STATES_A_VERIFIED_AT = "2026-12-10";

export interface StatePaycheckInput {
  grossAnnual: number;
  frequency: Frequency;
  status: FilingStatus;
  /** Wages already paid this year by this employer (SS cap / Additional Medicare). */
  ytdWagesBefore?: number;
  /** Pre-tax 401(k) deferral, annual. Lowers withholding/liability wages; still subject to FICA. */
  preTax401kAnnual?: number;
}

export interface StatePaycheckResult {
  grossAnnual: number;
  grossPerPeriod: number;
  frequency: Frequency;
  status: FilingStatus;
  federalWithholdingAnnual: number;
  federalWithholdingPerPeriod: number;
  federalLiabilityAnnual: number;
  socialSecurityAnnual: number;
  socialSecurityPerPeriod: number;
  medicareAnnual: number; // regular Medicare only
  medicarePerPeriod: number;
  additionalMedicareAnnual: number;
  additionalMedicarePerPeriod: number;
  /** Headline state line actually deducted in the net (withholding for NC/SC/IN, liability for OH/VA). */
  stateTaxAnnual: number;
  stateTaxPerPeriod: number;
  stateTaxKind: "withholding" | "liability";
  /** Per-paycheck state withholding (annualised), where a withholding formula exists. */
  stateWithholdingAnnual: number;
  stateWithholdingPerPeriod: number;
  /** Annual state liability on the return, where a liability model exists. */
  stateLiabilityAnnual: number;
  stateLiabilityPerPeriod: number;
  netAnnual: number;
  netPerPeriod: number;
  /** Paycheck in which the Social Security wage-base cap is first reached (1-based), if any. */
  ssCapPaycheck: number | null;
  lines: PaycheckLineItem[];
  warnings: string[];
  datasetVersion: string;
  verifiedAt: string;
  sources: { label: string; url: string }[];
}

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
  const netAnnual = roundToCents(
    input.grossAnnual - base.federalWithholdingAnnual - base.ficaYear.total - args.stateTaxAnnual,
  );
  const netPerPeriod = roundToCents(
    base.grossPerPeriod -
      base.federalWithholdingPerPeriod -
      base.ficaPeriod.total -
      args.stateTaxPerPeriod,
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
      amountPerPeriod: base.ficaPeriod.socialSecurity,
      kind: "tax",
      note: "Only on the first $184,500 of wages in 2026.",
    },
    {
      label: "Medicare (1.45%)",
      amountAnnual: roundToCents(base.ficaYear.medicare + base.ficaYear.additionalMedicare),
      amountPerPeriod: roundToCents(base.ficaPeriod.medicare + base.ficaPeriod.additionalMedicare),
      kind: "tax",
      note:
        base.ficaYear.additionalMedicare > 0 || base.ficaPeriod.additionalMedicare > 0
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
    ...(args.extraLines ?? []),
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
    socialSecurityPerPeriod: base.ficaPeriod.socialSecurity,
    medicareAnnual: base.ficaYear.medicare,
    medicarePerPeriod: base.ficaPeriod.medicare,
    additionalMedicareAnnual: base.ficaYear.additionalMedicare,
    additionalMedicarePerPeriod: base.ficaPeriod.additionalMedicare,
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
    datasetVersion: `${US_2026_DATASET_VERSION} + ${US_STATES_A_DATASET_VERSION}`,
    verifiedAt: US_STATES_A_VERIFIED_AT,
    sources: [...FEDERAL_SOURCES, ...args.sources],
  };
}

function fmt$(n: number): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ============================================================ NORTH CAROLINA ===
// Flat 3.99% liability; withholding at 4.09% (NC-30 Percentage Method),
// rounded to the nearest whole dollar per paycheck.
// NC standard deduction (liability): single/MFS $12,750, MFJ $25,500, HoH $19,125.
// Withholding deduction share: married employees use the SAME $12,750 share
// as single employees (NC-30) — never $25,500 in withholding.

export const NC_SOURCES = [
  { label: "NCDOR NC-30 (2026) — Withholding Tables and Instructions for Employers", url: "https://www.ncdor.gov/income-tax-withholding-tables-and-instructions-employers/open" },
  { label: "N.C.G.S. § 105-153.7 — NC flat rate 3.99%", url: "https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_105/GS_105-153.7.html" },
  { label: "N.C.G.S. § 105-153.5 — NC standard deduction", url: "https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_105/GS_105-153.5.html" },
];

export const NC_LIABILITY_RATE = 0.0399;
export const NC_WITHHOLDING_RATE = 0.0409;
export const NC_STANDARD_DEDUCTIONS: Record<FilingStatus, number> = {
  single: 12750,
  "married-joint": 25500,
  "head-of-household": 19125,
  "married-separate": 12750,
};

/** Per-period NC standard-deduction share for withholding (NC-30 pp. 17–18). */
const NC_DEDUCTION_SHARE: Record<Frequency, { single: number; hoh: number }> = {
  weekly: { single: 245.19, hoh: 367.79 },
  biweekly: { single: 490.38, hoh: 735.58 },
  semimonthly: { single: 531.25, hoh: 796.88 },
  monthly: { single: 1062.5, hoh: 1593.75 },
  fortnightly: { single: 490.38, hoh: 735.58 },
  "four-weekly": { single: 980.77, hoh: 1471.15 },
};
/** Per-period value of one NC-4 allowance ($2,500/year). */
const NC_ALLOWANCE_SHARE: Record<Frequency, number> = {
  weekly: 48.08,
  biweekly: 96.15,
  semimonthly: 104.17,
  monthly: 208.33,
  fortnightly: 96.15,
  "four-weekly": 192.31,
};

export function northCarolinaLiability(grossAnnual: number, status: FilingStatus, preTax401kAnnual = 0): number {
  const taxable = Math.max(0, roundToCents(grossAnnual - preTax401kAnnual - NC_STANDARD_DEDUCTIONS[status]));
  return mulRate(taxable, NC_LIABILITY_RATE);
}

/** NC-30 Percentage Method withholding, per paycheck (whole dollars). */
export function northCarolinaWithholdingPerPeriod(args: {
  grossPerPeriod: number;
  frequency: Frequency;
  status: FilingStatus;
  allowances?: number;
}): number {
  const share = args.status === "head-of-household" ? NC_DEDUCTION_SHARE[args.frequency].hoh : NC_DEDUCTION_SHARE[args.frequency].single;
  const taxable = Math.max(0, roundToCents(args.grossPerPeriod - share - (args.allowances ?? 0) * NC_ALLOWANCE_SHARE[args.frequency]));
  // NC-30: round the final amount to the nearest whole dollar.
  return Math.round(taxable * NC_WITHHOLDING_RATE);
}

export function northCarolinaPaycheck(input: StatePaycheckInput & { nc4Allowances?: number }): StatePaycheckResult {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  const liabilityAnnual = northCarolinaLiability(input.grossAnnual, input.status, preTax);
  const whPerPeriod = northCarolinaWithholdingPerPeriod({
    grossPerPeriod: base.grossPerPeriod,
    frequency: input.frequency,
    status: input.status,
    allowances: input.nc4Allowances ?? 0,
  });
  const whAnnual = roundToCents(whPerPeriod * periods);
  const gap = roundToCents(whAnnual - liabilityAnnual);
  return finish({
    input,
    base,
    stateTaxAnnual: whAnnual,
    stateTaxPerPeriod: whPerPeriod,
    stateTaxKind: "withholding",
    stateWithholdingAnnual: whAnnual,
    stateWithholdingPerPeriod: whPerPeriod,
    stateLiabilityAnnual: liabilityAnnual,
    stateLiabilityPerPeriod: roundToCents(liabilityAnnual / periods),
    stateLabel: "North Carolina income tax withheld",
    stateNote: `Withheld at 4.09% (NC-30 Percentage Method, whole dollars per paycheck). Annual NC liability at the flat 3.99% rate is ${fmt$(liabilityAnnual)} — ${gap >= 0 ? `${fmt$(gap)} over-withheld, refundable at filing` : `${fmt$(-gap)} under-withheld`}.`,
    warnings: [
      "North Carolina has no local (city/county) income tax — the state line is the whole state-and-local picture for wages.",
      "The NC child deduction is not modelled (unverified against NCDOR) and NC itemised deductions / Schedule S adjustments are excluded.",
    ],
    sources: NC_SOURCES,
  });
}

// ================================================================ TENNESSEE ===
// Tennessee has NO state income tax on wages (TN DOR GEN-34) and no
// withholding. The Hall income tax (interest/dividends only, never wages)
// was repealed for tax periods beginning 1 Jan 2021.

export const TN_SOURCES = [
  { label: "Tennessee Dept. of Revenue, GEN-34 — Income Tax Withholding", url: "https://revenue.support.tn.gov/hc/en-us/articles/360057595051-GEN-34-Income-Tax-Withholding" },
  { label: "Tennessee Dept. of Revenue — Hall Income Tax (repealed 2021)", url: "https://www.tn.gov/revenue/taxes/hall-income-tax.html" },
];

export function tennesseePaycheck(input: StatePaycheckInput): StatePaycheckResult {
  const base = federalBase(input, input.preTax401kAnnual ?? 0);
  return finish({
    input,
    base,
    stateTaxAnnual: 0,
    stateTaxPerPeriod: 0,
    stateTaxKind: "withholding",
    stateWithholdingAnnual: 0,
    stateWithholdingPerPeriod: 0,
    stateLiabilityAnnual: 0,
    stateLiabilityPerPeriod: 0,
    stateLabel: "Tennessee state income tax",
    stateNote: "Tennessee has no state income tax on wages — $0.00. The former Hall tax applied only to interest and dividends, never to wages, and was repealed for tax periods beginning 1 January 2021 (TN Dept. of Revenue).",
    warnings: ["Tennessee levies no state or local tax on payroll or earned personal income (Tenn. Const. art. II, § 28)."],
    sources: TN_SOURCES,
  });
}

// ============================================================ SOUTH CAROLINA ===
// Act 110 of 2026 rewrote the 2026 annual liability: 1.99% under $30,000;
// 5.21% minus $966 at $30,000+. SC taxable income starts from federal AGI
// less the SCIAD (which REPLACES the federal standard deduction for SC).
// Withholding uses the pre-Act-110 WH-1603F formula (0% / 3% / 6%) —
// it over-withholds $1,250–$2,285/yr at the worked vectors. The two
// figures are shown separately and NEVER averaged.

export const SC_SOURCES = [
  { label: "SCDOR Information Letter #26-20 — Individual Income Tax Reform (Act 110 of 2026)", url: "https://dor.sc.gov/sites/dor/files/policies/IL26-20.pdf" },
  { label: "SCDOR WH-1603F — Formula for Computing SC 2026 Withholding Tax (Rev. 11/4/25)", url: "https://dor.sc.gov/sites/dor/files/forms/WH1603F_2026.pdf" },
  { label: "SCDOR 2026 SC Individual Income Tax Tables (SC1040TT, Rev. 6/17/26)", url: "https://dor.sc.gov/sites/dor/files/SoftwareDeveloperForms/SC1040TT.pdf" },
];

/** South Carolina Income Adjusted Deduction (SCIAD), 2026. */
export function southCarolinaSciad(federalAgi: number, status: FilingStatus): number {
  const table: Record<FilingStatus, { full: number; floor: number; range: number; zeroAt: number }> = {
    single: { full: 15000, floor: 40000, range: 55000, zeroAt: 95000 },
    "married-separate": { full: 15000, floor: 40000, range: 55000, zeroAt: 95000 },
    "head-of-household": { full: 22500, floor: 60000, range: 82500, zeroAt: 142500 },
    "married-joint": { full: 30000, floor: 80000, range: 110000, zeroAt: 190000 },
  };
  const t = table[status];
  if (federalAgi <= t.floor) return t.full;
  if (federalAgi >= t.zeroAt) return 0;
  // Reduction rounded DOWN to the next lowest $10 (IL26-20).
  const reduction = Math.floor(((t.full * (federalAgi - t.floor)) / t.range / 10)) * 10;
  return Math.max(0, t.full - reduction);
}

export function southCarolinaLiability(grossAnnual: number, status: FilingStatus, preTax401kAnnual = 0): number {
  const agi = Math.max(0, roundToCents(grossAnnual - preTax401kAnnual));
  const taxable = Math.max(0, roundToCents(agi - southCarolinaSciad(agi, status)));
  if (taxable < 30000) return mulRate(taxable, 0.0199);
  return roundToCents(mulRate(taxable, 0.0521) - 966);
}

/** WH-1603F (Rev. 11/4/25) withholding — annual figure. Corroborated: the
 *  direct SCDOR fetch was 429-blocked in verification; the formula and its
 *  official worked example ($750/wk, 3 allowances → $549.90/yr) recompute
 *  exactly. Re-fetch WH-1603F before publish. */
export function southCarolinaWithholdingAnnual(grossAnnual: number, scW4Allowances = 0): number {
  const allowances = Math.max(0, Math.floor(scW4Allowances));
  let taxable = grossAnnual - 5000 * allowances;
  if (allowances >= 1) taxable -= Math.min(0.1 * grossAnnual, 7500);
  taxable = Math.max(0, roundToCents(taxable));
  if (taxable <= 3640) return 0;
  if (taxable <= 18230) return roundToCents(mulRate(taxable, 0.03) - 109.2);
  return roundToCents(mulRate(taxable, 0.06) - 656.1);
}

export function southCarolinaPaycheck(input: StatePaycheckInput & { scW4Allowances?: number }): StatePaycheckResult {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  const liabilityAnnual = southCarolinaLiability(input.grossAnnual, input.status, preTax);
  const whAnnual = southCarolinaWithholdingAnnual(input.grossAnnual - preTax, input.scW4Allowances ?? 0);
  const whPerPeriod = roundToCents(whAnnual / periods);
  const gap = roundToCents(whAnnual - liabilityAnnual);
  return finish({
    input,
    base,
    stateTaxAnnual: whAnnual,
    stateTaxPerPeriod: whPerPeriod,
    stateTaxKind: "withholding",
    stateWithholdingAnnual: whAnnual,
    stateWithholdingPerPeriod: whPerPeriod,
    stateLiabilityAnnual: liabilityAnnual,
    stateLiabilityPerPeriod: roundToCents(liabilityAnnual / periods),
    stateLabel: "South Carolina income tax withheld",
    stateNote: `Withheld under the pre-Act-110 WH-1603F formula (up to 6%). Annual SC liability under Act 110 is ${fmt$(liabilityAnnual)} — ${gap >= 0 ? `${fmt$(gap)} over-withheld; the difference usually comes back as a refund` : `${fmt$(-gap)} under-withheld`}. The two figures are different computations and are never averaged.`,
    warnings: [
      "South Carolina's 2026 withholding formula (WH-1603F, Rev. 11/4/25) predates Act 110, so it withholds at up to 6% while the 2026 annual liability tops out at 5.21% — over-withholding is expected in 2026.",
      "SC taxable income starts from federal AGI less the SC Income Adjusted Deduction (SCIAD) — the federal standard deduction does not reduce SC income. SC dependent / age-65 amounts are not modelled (not in IL26-20).",
      "The WH-1603F formula is corroborated (official PDF text via search index + agreeing transcriptions; direct fetch 429-blocked) — re-fetch it directly before publish.",
    ],
    sources: SC_SOURCES,
  });
}

// ================================================================== INDIANA ===
// Flat 2.95% state rate (2026). County withholding rates from Indiana DOR
// Departmental Notice #1 (R47 / 10-26), effective 1 Oct 2026 — all 92.
// Withholding taxable wages = gross per period − WH-4 deduction constants
// ($1,000 personal / $1,500 dependent / $1,500 first-time dependent /
// $3,000 adopted child, annualised). County is REQUIRED: with no county
// selected the county line is $0 and labelled as excluded.

export const IN_SOURCES = [
  { label: "Indiana DOR — Rates, Fees & Penalties (2026 state rate 2.95%)", url: "http://in.gov/dor/4037.htm" },
  { label: "Indiana DOR Departmental Notice #1 (R47 / 10-26) — county rates eff. 1 Oct 2026", url: "https://www.in.gov/dA/92797e5a5f/dn01.pdf" },
];

export const INDIANA_STATE_RATE = 0.0295;

/** { code, county, rate } — DN1 (R47 / 10-26), eff. 1 Oct 2026. Boone 1.71% is the
 *  withholding rate; the claimed 1.7025% blended annual rate is UNVERIFIED (IB #32 not read). */
export const INDIANA_COUNTIES: { code: string; county: string; rate: number }[] = [
  { code: "01", county: "Adams", rate: 0.016 }, { code: "02", county: "Allen", rate: 0.0159 },
  { code: "03", county: "Bartholomew", rate: 0.0175 }, { code: "04", county: "Benton", rate: 0.0179 },
  { code: "05", county: "Blackford", rate: 0.025 }, { code: "06", county: "Boone", rate: 0.0171 },
  { code: "07", county: "Brown", rate: 0.025234 }, { code: "08", county: "Carroll", rate: 0.024733 },
  { code: "09", county: "Cass", rate: 0.0295 }, { code: "10", county: "Clark", rate: 0.02 },
  { code: "11", county: "Clay", rate: 0.0235 }, { code: "12", county: "Clinton", rate: 0.0265 },
  { code: "13", county: "Crawford", rate: 0.0165 }, { code: "14", county: "Daviess", rate: 0.015 },
  { code: "15", county: "Dearborn", rate: 0.014 }, { code: "16", county: "Decatur", rate: 0.0245 },
  { code: "17", county: "DeKalb", rate: 0.0213 }, { code: "18", county: "Delaware", rate: 0.015 },
  { code: "19", county: "Dubois", rate: 0.012 }, { code: "20", county: "Elkhart", rate: 0.02 },
  { code: "21", county: "Fayette", rate: 0.0282 }, { code: "22", county: "Floyd", rate: 0.0189 },
  { code: "23", county: "Fountain", rate: 0.021 }, { code: "24", county: "Franklin", rate: 0.017 },
  { code: "25", county: "Fulton", rate: 0.0288 }, { code: "26", county: "Gibson", rate: 0.013 },
  { code: "27", county: "Grant", rate: 0.0275 }, { code: "28", county: "Greene", rate: 0.0235 },
  { code: "29", county: "Hamilton", rate: 0.011 }, { code: "30", county: "Hancock", rate: 0.0194 },
  { code: "31", county: "Harrison", rate: 0.01 }, { code: "32", county: "Hendricks", rate: 0.017 },
  { code: "33", county: "Henry", rate: 0.0202 }, { code: "34", county: "Howard", rate: 0.0235 },
  { code: "35", county: "Huntington", rate: 0.0195 }, { code: "36", county: "Jackson", rate: 0.021 },
  { code: "37", county: "Jasper", rate: 0.02864 }, { code: "38", county: "Jay", rate: 0.025 },
  { code: "39", county: "Jefferson", rate: 0.0103 }, { code: "40", county: "Jennings", rate: 0.025 },
  { code: "41", county: "Johnson", rate: 0.014 }, { code: "42", county: "Knox", rate: 0.017 },
  { code: "43", county: "Kosciusko", rate: 0.01 }, { code: "44", county: "LaGrange", rate: 0.0165 },
  { code: "45", county: "Lake", rate: 0.015 }, { code: "46", county: "LaPorte", rate: 0.0145 },
  { code: "47", county: "Lawrence", rate: 0.0175 }, { code: "48", county: "Madison", rate: 0.0225 },
  { code: "49", county: "Marion", rate: 0.0202 }, { code: "50", county: "Marshall", rate: 0.0125 },
  { code: "51", county: "Martin", rate: 0.025 }, { code: "52", county: "Miami", rate: 0.0254 },
  { code: "53", county: "Monroe", rate: 0.0214 }, { code: "54", county: "Montgomery", rate: 0.0265 },
  { code: "55", county: "Morgan", rate: 0.0272 }, { code: "56", county: "Newton", rate: 0.01 },
  { code: "57", county: "Noble", rate: 0.0175 }, { code: "58", county: "Ohio", rate: 0.02 },
  { code: "59", county: "Orange", rate: 0.0175 }, { code: "60", county: "Owen", rate: 0.025 },
  { code: "61", county: "Parke", rate: 0.0265 }, { code: "62", county: "Perry", rate: 0.014 },
  { code: "63", county: "Pike", rate: 0.012 }, { code: "64", county: "Porter", rate: 0.005 },
  { code: "65", county: "Posey", rate: 0.0145 }, { code: "66", county: "Pulaski", rate: 0.0285 },
  { code: "67", county: "Putnam", rate: 0.023 }, { code: "68", county: "Randolph", rate: 0.03 },
  { code: "69", county: "Ripley", rate: 0.0238 }, { code: "70", county: "Rush", rate: 0.0215 },
  { code: "71", county: "St. Joseph", rate: 0.0175 }, { code: "72", county: "Scott", rate: 0.0216 },
  { code: "73", county: "Shelby", rate: 0.017 }, { code: "74", county: "Spencer", rate: 0.008 },
  { code: "75", county: "Starke", rate: 0.0171 }, { code: "76", county: "Steuben", rate: 0.0199 },
  { code: "77", county: "Sullivan", rate: 0.017 }, { code: "78", county: "Switzerland", rate: 0.0145 },
  { code: "79", county: "Tippecanoe", rate: 0.0128 }, { code: "80", county: "Tipton", rate: 0.026 },
  { code: "81", county: "Union", rate: 0.0275 }, { code: "82", county: "Vanderburgh", rate: 0.0125 },
  { code: "83", county: "Vermillion", rate: 0.015 }, { code: "84", county: "Vigo", rate: 0.02 },
  { code: "85", county: "Wabash", rate: 0.029 }, { code: "86", county: "Warren", rate: 0.0212 },
  { code: "87", county: "Warrick", rate: 0.01 }, { code: "88", county: "Washington", rate: 0.02 },
  { code: "89", county: "Wayne", rate: 0.0125 }, { code: "90", county: "Wells", rate: 0.021 },
  { code: "91", county: "White", rate: 0.0232 }, { code: "92", county: "Whitley", rate: 0.016829 },
];

export interface IndianaExemptions {
  personal?: number; // WH-4 line 5, $1,000 each (default 1)
  dependents?: number; // WH-4 line 6, $1,500 each
  firstTimeDependents?: number; // WH-4 line 7, $1,500 each
  adoptedChildren?: number; // WH-4 line 8, $3,000 each
}

/** DN1 Table A/B/C deduction constant per pay period (annual amount ÷ periods, to the cent). */
export function indianaDeductionPerPeriod(ex: IndianaExemptions, frequency: Frequency): number {
  const annual =
    1000 * (ex.personal ?? 1) + 1500 * (ex.dependents ?? 0) + 1500 * (ex.firstTimeDependents ?? 0) + 3000 * (ex.adoptedChildren ?? 0);
  return roundToCents(annual / PERIODS_PER_YEAR[frequency]);
}

export function indianaTaxablePerPeriod(grossPerPeriod: number, ex: IndianaExemptions, frequency: Frequency): number {
  return Math.max(0, roundToCents(grossPerPeriod - indianaDeductionPerPeriod(ex, frequency)));
}

export function indianaPaycheck(
  input: StatePaycheckInput & { countyCode?: string; exemptions?: IndianaExemptions },
): StatePaycheckResult & { countyName: string | null; countyRate: number; countyTaxAnnual: number; countyTaxPerPeriod: number } {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  const ex = input.exemptions ?? {};
  const taxablePP = indianaTaxablePerPeriod(base.grossPerPeriod, ex, input.frequency);
  const statePP = mulRate(taxablePP, INDIANA_STATE_RATE);
  const stateAnnual = roundToCents(statePP * periods);
  const county = INDIANA_COUNTIES.find((c) => c.code === input.countyCode) ?? null;
  const countyRate = county ? county.rate : 0;
  const countyPP = county ? mulRate(taxablePP, countyRate) : 0;
  const countyAnnual = roundToCents(countyPP * periods);
  const stateTotalPP = roundToCents(statePP + countyPP);
  const stateTotalAnnual = roundToCents(stateAnnual + countyAnnual);
  const warnings: string[] = [];
  if (!county) {
    warnings.push("No county selected — the county tax line is $0.00 and this result EXCLUDES county tax. Select your Indiana county (as of 1 January) to include it.");
  }
  warnings.push("The annual figure is the withholding total (DN1). The IT-40 annual-return treatment was not verified — do not present it as the return liability.");
  const result = finish({
    input,
    base,
    stateTaxAnnual: stateTotalAnnual,
    stateTaxPerPeriod: stateTotalPP,
    stateTaxKind: "withholding",
    stateWithholdingAnnual: stateTotalAnnual,
    stateWithholdingPerPeriod: stateTotalPP,
    stateLiabilityAnnual: stateTotalAnnual,
    stateLiabilityPerPeriod: roundToCents(stateTotalAnnual / periods),
    stateLabel: county ? `Indiana income tax withheld (${county.county} County ${(countyRate * 100).toFixed(2).replace(/0$/, "")}%)` : "Indiana income tax withheld (state only)",
    stateNote: county
      ? `State 2.95% on ${fmt$(taxablePP)} taxable wages per paycheck (after WH-4 exemptions) + ${county.county} County ${(countyRate * 100).toFixed(2)}% = ${fmt$(countyPP)} county tax per paycheck.`
      : `State 2.95% on ${fmt$(taxablePP)} taxable wages per paycheck (after WH-4 exemptions). County tax excluded — select a county.`,
    extraLines: county
      ? [
          {
            label: `— of which: ${county.county} County tax`,
            amountAnnual: countyAnnual,
            amountPerPeriod: countyPP,
            kind: "info" as const,
            note: `DN1 (R47 / 10-26) rate ${(countyRate * 100).toFixed(2)}%, effective 1 Oct 2026.`,
          },
        ]
      : [],
    warnings,
    sources: IN_SOURCES,
  });
  // Recompute net with the combined state+county line (finish already used it).
  return { ...result, countyName: county ? county.county : null, countyRate, countyTaxAnnual: countyAnnual, countyTaxPerPeriod: countyPP };
}

// ===================================================================== OHIO ===
// 2026: flat 2.75% on Ohio taxable income over $26,050, PLUS a $332 base
// charge (ORC §5747.02 as amended by H.B. 96). The 2025 3.125% tier above
// $100,000 and the $342 base are gone. Personal exemptions by MAGI tier:
// ≤$40,000: $2,400; $40,001–$80,000: $2,150; $80,001–$500,000: $1,900;
// ≥$500,000: $0 (ODT reading of the boundary).
// Headline = ANNUAL LIABILITY ÷ periods. The ODT Optional Computer Formula
// (Rev. 07/26, eff. 1 Aug 2026) is a withholding approximation that
// over-withholds (up to 3.4% vs the 2.75% liability rate) — shown only as a
// labelled comparison, never as the tax. Do NOT link to ODT's 2026 IT 1040
// ES worksheet: it still prints the superseded 2025 brackets.

export const OH_SOURCES = [
  { label: "Ohio Legislative Service Commission — H.B. 96 Tax Bill Analysis (pp. 476, 484–486)", url: "https://www.lsc.ohio.gov/assets/legislation/136/hb96/ps/files/hb96-tax-bill-analysis-as-passed-by-the-senate-136th-general-assembly.pdf" },
  { label: "Ohio Revised Code §5747.02 (as amended by H.B. 96)", url: "https://codes.ohio.gov/ohio-revised-code/section-5747.02" },
  { label: "ODT — Employer Withholding: Optional Computer Formula, Rev. 07/26 (withholding only)", url: "https://dam.assets.ohio.gov/image/upload/tax.ohio.gov/employer_withholding/2026%20Withholding%20Tables/WHT_OptionalComputerFormula_2026.pdf" },
  { label: "ODT — The Finder (municipal & school-district tax by address)", url: "https://tax.ohio.gov/finder" },
];

export function ohioExemptionPerPerson(magiAnnual: number): number {
  if (magiAnnual >= 500000) return 0;
  if (magiAnnual > 80000) return 1900;
  if (magiAnnual > 40000) return 2150;
  return 2400;
}

export function ohioTaxableIncome(grossAnnual: number, exemptions: number, preTax401kAnnual = 0): number {
  const magi = Math.max(0, roundToCents(grossAnnual - preTax401kAnnual));
  return Math.max(0, roundToCents(magi - exemptions * ohioExemptionPerPerson(magi)));
}

/** 2026 Ohio liability on Ohio taxable income. */
export function ohioLiability(ohioTaxableIncome: number): number {
  if (ohioTaxableIncome <= 26050) return 0;
  return roundToCents(332 + mulRate(roundToCents(ohioTaxableIncome - 26050), 0.0275));
}

/** ODT Optional Computer Formula (Rev. 07/26) — WITHHOLDING approximation, not the tax. */
export function ohioWithholdingAnnual(grossAnnual: number, exemptions: number, preTax401kAnnual = 0): number {
  const tw = Math.max(0, roundToCents(grossAnnual - preTax401kAnnual - 650 * exemptions));
  if (tw <= 26050) return mulRate(tw, 0.016);
  if (tw <= 100000) return roundToCents(416.8 + mulRate(roundToCents(tw - 26050), 0.0299));
  return roundToCents(2627.91 + mulRate(roundToCents(tw - 100000), 0.034));
}

export function ohioPaycheck(
  input: StatePaycheckInput & {
    exemptions?: number;
    municipalRatePct?: number; // opt-in, % of gross wages; default blank/0
    schoolDistrictRatePct?: number; // opt-in, % of Ohio taxable income; default blank/0
  },
): StatePaycheckResult & { ohioTaxableIncome: number; ohioWithholdingAnnual: number; localTaxAnnual: number; localTaxPerPeriod: number } {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  const exemptions = input.exemptions ?? 1;
  const ti = ohioTaxableIncome(input.grossAnnual, exemptions, preTax);
  const liabilityAnnual = ohioLiability(ti);
  const liabilityPP = roundToCents(liabilityAnnual / periods);
  const whAnnual = ohioWithholdingAnnual(input.grossAnnual, exemptions, preTax);
  const muniAnnual = mulRate(input.grossAnnual, (input.municipalRatePct ?? 0) / 100);
  const sditAnnual = mulRate(ti, (input.schoolDistrictRatePct ?? 0) / 100);
  const localAnnual = roundToCents(muniAnnual + sditAnnual);
  const localPP = roundToCents(localAnnual / periods);
  const stateTotalAnnual = roundToCents(liabilityAnnual + localAnnual);
  const stateTotalPP = roundToCents(liabilityPP + localPP);
  const warnings: string[] = [];
  if (whAnnual !== liabilityAnnual) {
    warnings.push(
      `Ohio withholding (ODT Optional Computer Formula, Rev. 07/26) would take about ${fmt$(whAnnual)}/year — ${fmt$(Math.abs(whAnnual - liabilityAnnual))} ${whAnnual > liabilityAnnual ? "more" : "less"} than the ${fmt$(liabilityAnnual)} annual liability shown here. The formula over-withholds at the top (up to 3.4% vs the 2.75% liability rate); the difference settles on the return.`,
    );
  }
  warnings.push("ODT's own 2026 IT 1040 ES worksheet still prints the superseded 2025 brackets ($342 + 3.125% above $100,000) — the statute (ORC §5747.02 as amended by H.B. 96) governs, not that worksheet.");
  if ((input.municipalRatePct ?? 0) === 0 && (input.schoolDistrictRatePct ?? 0) === 0) {
    warnings.push("No municipal or school-district tax entered — this is the state-only result. Local rates vary by city and school district; check your pay stub or ODT's Finder.");
  }
  const result = finish({
    input,
    base,
    stateTaxAnnual: stateTotalAnnual,
    stateTaxPerPeriod: stateTotalPP,
    stateTaxKind: "liability",
    stateWithholdingAnnual: whAnnual,
    stateWithholdingPerPeriod: roundToCents(whAnnual / periods),
    stateLiabilityAnnual: liabilityAnnual,
    stateLiabilityPerPeriod: liabilityPP,
    stateLabel: localAnnual > 0 ? "Ohio income tax + local tax (annual liability)" : "Ohio income tax (annual liability)",
    stateNote: `Ohio taxable income ${fmt$(ti)} (gross less ${exemptions} × ${fmt$(ohioExemptionPerPerson(Math.max(0, input.grossAnnual - preTax)))} exemption). Tax: $0 to $26,050, then $332 + 2.75% above $26,050.${localAnnual > 0 ? ` Plus local tax ${fmt$(localAnnual)}/year (municipal on gross wages, school-district on Ohio taxable income).` : " No local tax entered."}`,
    extraLines:
      localAnnual > 0
        ? [
            {
              label: "— of which: local tax (municipal + school district)",
              amountAnnual: localAnnual,
              amountPerPeriod: localPP,
              kind: "info" as const,
              note: "Opt-in user-entered rates — city/school-district rates were not verified from an official source; never pre-filled.",
            },
          ]
        : [],
    warnings,
    sources: OH_SOURCES,
  });
  return { ...result, ohioTaxableIncome: ti, ohioWithholdingAnnual: whAnnual, localTaxAnnual: localAnnual, localTaxPerPeriod: localPP };
}

// ================================================================= VIRGINIA ===
// Rate schedule (§58.1-320): 2% ≤ $3,000; 3% to $5,000; 5% to $17,000;
// 5.75% above $17,000. Standard deduction (return): $8,750 single/MFS,
// $17,500 MFJ; exemptions $930 personal/dependent, $800 age-65/blind.
// CORRECTIONS applied (gating-virginia.md, 10 Dec 2026):
//  (1) Pub. 15-T MFJ thresholds $422,850/$531,750 — already in ./us-2026.
//  (2) HoH 24% withholding base $16,155 — already in ./us-2026.
//  (3) VA Tax Table has NO $50,000 cutoff: it runs $0–$98,356. Use the
//      table where the income is listed, the schedule above it.
// Withholding formula (Withholding Guide Rev. 10/26): T = annualised wages
// − [$8,750 + $930·E1 + $800·E2] for EVERY employee — $17,500 is NEVER
// used in withholding, not even for MFJ. Headline = annual liability
// (Tax Table / schedule); withholding shown separately.

export const VA_SOURCES = [
  { label: "Va. Code §58.1-320 — Virginia rate schedule", url: "https://law.lis.virginia.gov/vacode/title58.1/chapter3/section58.1-320/" },
  { label: "Va. Code §58.1-322.03 — standard deduction & exemptions", url: "https://law.lis.virginia.gov/vacode/title58.1/chapter3/section58.1-322.03/" },
  { label: "Virginia Tax — Income Tax Withholding Guide for Employers, Rev. 10/26", url: "https://www.tax.virginia.gov/sites/default/files/vatax-pdf/employer-withholding-instructions.pdf" },
  { label: "Virginia Tax — Tax Table ($0–$98,356)", url: "https://www.tax.virginia.gov/sites/default/files/2016-12/TAXTABLE.pdf" },
  { label: "Va. Code §58.1-300 — no local income tax", url: "https://law.lis.virginia.gov/vacode/title58.1/chapter3/section58.1-300/" },
];

export const VA_TAX_TABLE_CEILING = 98356;

/** Rate Schedule tax on Virginia taxable income (§58.1-320). */
export function virginiaScheduleTax(taxableIncome: number): number {
  const ti = Math.max(0, roundToCents(taxableIncome));
  if (ti <= 3000) return mulRate(ti, 0.02);
  if (ti <= 5000) return roundToCents(60 + mulRate(roundToCents(ti - 3000), 0.03));
  if (ti <= 17000) return roundToCents(120 + mulRate(roundToCents(ti - 5000), 0.05));
  return roundToCents(720 + mulRate(roundToCents(ti - 17000), 0.0575));
}

/** Tax Table rows verified by direct read (gating-virginia.md §3.14).
 *  Table tax = schedule tax at the row midpoint, rounded to the nearest dollar. */
const VA_TAX_TABLE_VERIFIED_ROWS: { low: number; high: number; tax: number }[] = [
  { low: 40617, high: 40652, tax: 2079 },
  { low: 45313, high: 45348, tax: 2349 },
  { low: 55296, high: 55330, tax: 2923 },
  { low: 59470, high: 59504, tax: 3163 },
];

/** Virginia Tax Table tax (≤ $98,356). For incomes not in a directly-verified
 *  row, the schedule figure rounded to the nearest dollar is used — the
 *  table and the schedule differ by only ~$1, and the full table was not
 *  transcribed row-by-row. Above $98,356 the schedule applies exactly. */
export function virginiaTaxTableTax(taxableIncome: number): number {
  const ti = Math.max(0, roundToCents(taxableIncome));
  if (ti > VA_TAX_TABLE_CEILING) return virginiaScheduleTax(ti);
  const row = VA_TAX_TABLE_VERIFIED_ROWS.find((r) => ti >= r.low && ti <= r.high);
  if (row) return row.tax;
  return Math.round(virginiaScheduleTax(ti));
}

export function virginiaTaxableIncome(args: {
  grossAnnual: number;
  status: FilingStatus;
  personalExemptions?: number;
  ageBlindExemptions?: number;
  preTax401kAnnual?: number;
}): number {
  const stdDed = args.status === "married-joint" ? 17500 : 8750; // HoH files VA as Single
  return Math.max(
    0,
    roundToCents(
      args.grossAnnual - (args.preTax401kAnnual ?? 0) - stdDed - 930 * (args.personalExemptions ?? 1) - 800 * (args.ageBlindExemptions ?? 0),
    ),
  );
}

/** Annual Virginia liability: Tax Table ≤ $98,356, Rate Schedule above. */
export function virginiaLiability(args: {
  grossAnnual: number;
  status: FilingStatus;
  personalExemptions?: number;
  ageBlindExemptions?: number;
  preTax401kAnnual?: number;
}): number {
  return virginiaTaxTableTax(virginiaTaxableIncome(args));
}

/** Virginia withholding (Withholding Guide Rev. 10/26): $8,750 flat for every
 *  employee — never $17,500, even for MFJ. Schedule-based, annualised. */
export function virginiaWithholdingAnnual(args: {
  grossAnnual: number;
  personalExemptions?: number;
  ageBlindExemptions?: number;
  preTax401kAnnual?: number;
}): number {
  const t = Math.max(
    0,
    roundToCents(
      args.grossAnnual - (args.preTax401kAnnual ?? 0) - 8750 - 930 * (args.personalExemptions ?? 1) - 800 * (args.ageBlindExemptions ?? 0),
    ),
  );
  return virginiaScheduleTax(t);
}

export function virginiaPaycheck(
  input: StatePaycheckInput & { personalExemptions?: number; ageBlindExemptions?: number },
): StatePaycheckResult & { virginiaTaxableIncome: number; virginiaWithholdingAnnual: number } {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  const ti = virginiaTaxableIncome({
    grossAnnual: input.grossAnnual,
    status: input.status,
    personalExemptions: input.personalExemptions ?? 1,
    ageBlindExemptions: input.ageBlindExemptions ?? 0,
    preTax401kAnnual: preTax,
  });
  const liabilityAnnual = virginiaTaxTableTax(ti);
  const liabilityPP = roundToCents(liabilityAnnual / periods);
  const whAnnual = virginiaWithholdingAnnual({
    grossAnnual: input.grossAnnual,
    personalExemptions: input.personalExemptions ?? 1,
    ageBlindExemptions: input.ageBlindExemptions ?? 0,
    preTax401kAnnual: preTax,
  });
  const whPP = roundToCents(whAnnual / periods);
  const gap = roundToCents(whAnnual - liabilityAnnual);
  const warnings: string[] = [];
  if (gap !== 0) {
    warnings.push(
      `Virginia withholding (employer formula) is ${fmt$(whAnnual)}/year — ${fmt$(Math.abs(gap))} ${gap > 0 ? "more" : "less"} than the ${fmt$(liabilityAnnual)} return liability shown here. ${gap > 0 ? "The difference usually comes back as a refund." : "You may owe the difference at filing."} For MFJ households the gap is large because withholding uses the $8,750 single standard deduction, never the $17,500 joint one.`,
    );
  }
  warnings.push("Virginia has no local income tax (§58.1-300) and no employee unemployment-insurance deduction (§60.2-516). No paid family/medical leave premium in 2026 — contributions start 1 Apr 2028.");
  warnings.push("The Virginia Tax Table runs $0–$98,356 (there is no $50,000 cutoff). Table values were verified at sampled rows; for other incomes the schedule figure rounded to the nearest dollar is used and the return may differ by a few dollars.");
  const result = finish({
    input,
    base,
    stateTaxAnnual: liabilityAnnual,
    stateTaxPerPeriod: liabilityPP,
    stateTaxKind: "liability",
    stateWithholdingAnnual: whAnnual,
    stateWithholdingPerPeriod: whPP,
    stateLiabilityAnnual: liabilityAnnual,
    stateLiabilityPerPeriod: liabilityPP,
    stateLabel: "Virginia income tax (annual liability)",
    stateNote: `Virginia taxable income ${fmt$(ti)} (gross less $${input.status === "married-joint" ? "17,500" : "8,750"} standard deduction and ${fmt$(930 * (input.personalExemptions ?? 1))} exemptions). ${ti <= VA_TAX_TABLE_CEILING ? "Tax Table figure" : "Rate Schedule figure"}: 2% / 3% / 5% / 5.75%. Withholding (employer formula) is ${fmt$(whAnnual)}/year — shown separately, never averaged with liability.`,
    warnings,
    sources: VA_SOURCES,
  });
  return { ...result, virginiaTaxableIncome: ti, virginiaWithholdingAnnual: whAnnual };
}
