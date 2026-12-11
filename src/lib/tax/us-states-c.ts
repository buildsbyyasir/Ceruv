/**
 * US state paycheck engines — Tier C (2026): Texas, Florida, Illinois,
 * Georgia, Colorado.
 *
 * Dataset version: us-states-c-2026.1
 *
 * Federal figures are NOT re-derived here: federal withholding (IRS Pub.
 * 15-T Worksheet 1A), annual federal liability (Rev. Proc. 2025-32
 * brackets + standard deduction) and FICA (SS 6.2% to the $184,500 wage
 * base, Medicare 1.45%, Additional Medicare 0.9% over $200,000) are all
 * imported from ./us-2026 (dataset us-2026.1, verified 2026-12-10).
 *
 * Withholding vs liability are kept strictly separate, because the IRS
 * and the states do: the per-paycheck state line is WITHHOLDING wherever
 * a state withholding formula exists (Texas/Florida $0, Illinois
 * IL-700-T); Georgia and Colorado headline the ANNUAL LIABILITY (their
 * worked examples are liability models) and show no withholding line —
 * no verified Georgia (Table E) or Colorado (DR 1098) withholding
 * formula was in the research packages, so none is invented here.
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
import type { StatePaycheckInput, StatePaycheckResult } from "./us-states-a";

export const US_STATES_C_DATASET_VERSION = "us-states-c-2026.1";
export const US_STATES_C_TAX_YEAR = 2026;
export const US_STATES_C_VERIFIED_AT = "2026-12-11";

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
    datasetVersion: `${US_2026_DATASET_VERSION} + ${US_STATES_C_DATASET_VERSION}`,
    verifiedAt: US_STATES_C_VERIFIED_AT,
    sources: [...FEDERAL_SOURCES, ...args.sources],
  };
}

function fmt$(n: number): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ================================================================== TEXAS ===
// Texas has NO state income tax on wages (Comptroller Field Guide
// 96-1774: "Texans pay federal income taxes but not state or local
// income taxes"; Tex. Const. art. VIII §24-a). Federal engine only.

export const TX_SOURCES = [
  { label: "Texas Comptroller, A Field Guide to the Taxes of Texas, Pub. 96-1774 (Dec 2025)", url: "https://comptroller.texas.gov/transparency/revenue/docs/96-1774.pdf" },
  { label: "Texas Constitution, art. VIII, §24-a (H.J.R. 38, 86th Leg.)", url: "https://capitol.texas.gov/tlodocs/86R/billtext/html/HJ00038F.htm" },
];

export function texasPaycheck(input: StatePaycheckInput): StatePaycheckResult {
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
    stateLabel: "Texas state income tax",
    stateNote: "Texas has no state income tax on wages — $0.00 (Comptroller Pub. 96-1774; Tex. Const. art. VIII §24-a). If you live in Texas but work in another state, that state's rules may apply.",
    warnings: ["Texas levies no state or local income tax on wages. No Texarkana toggle is modelled in v1 (reciprocity unverified)."],
    sources: TX_SOURCES,
  });
}

// ================================================================ FLORIDA ===
// Florida has NO personal income tax (FL DOR FAQ 1466, citing Fla.
// Const. art. VII §5). Federal engine only. The absence of a LOCAL wage
// tax was NOT verified against an official source, so it is never
// presented as officially verified — only as "not modelled".

export const FL_SOURCES = [
  { label: "Florida Dept. of Revenue, FAQ 1466 — Florida does not impose a personal income tax", url: "https://floridarevenue.com/faq/Pages/FAQDetails.aspx?FAQID=1466" },
];

export function floridaPaycheck(input: StatePaycheckInput): StatePaycheckResult {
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
    stateLabel: "Florida state income tax",
    stateNote: "No state or local income tax is modelled for Florida — $0.00. Florida does not impose a personal income tax (FL Dept. of Revenue FAQ 1466, citing Fla. Const. art. VII, §5). The absence of a local wage tax has not been verified against an official source.",
    warnings: ["Florida reemployment (unemployment) tax is paid by the employer and does not reduce take-home pay."],
    sources: FL_SOURCES,
  });
}

// =============================================================== ILLINOIS ===
// Flat 4.95% (IDOR IL-700-T, eff. 1 Jan 2026). Withholding (automated
// payroll method): taxable wages per period = wages − per-period
// allowance ($2,925 per Line 1 allowance + $1,000 per Line 2 age-65+/
// blind allowance, divided by periods — the allowance is NOT rounded
// before subtracting; only the final tax line is rounded). No standard
// deduction, no local income tax. The $250,000 / $500,000 (MFJ) AGI
// exemption CLIFF is a RETURN-level rule (IL-1040) and is NOT applied
// inside withholding — it is flagged as a note instead.

export const IL_SOURCES = [
  { label: "IDOR Booklet IL-700-T (R-12/25) — Illinois Withholding Tax Tables, eff. 1 Jan 2026", url: "https://tax.illinois.gov/content/dam/soi/en/web/tax/forms/withholding/documents/currentyear/il-700-t.pdf" },
  { label: "IDOR Q&A — Illinois personal exemption allowance ($2,925; +$1,000 age 65+/blind; AGI cliff)", url: "https://tax.illinois.gov/questionsandanswers/answer.851.html" },
  { label: "IDOR Publication 108 — Illinois Property Tax Credit (5%, return-level)", url: "https://tax.illinois.gov/research/publications/pubs/illinois-property-tax-credit.html" },
];

export const ILLINOIS_RATE = 0.0495;
export const ILLINOIS_EXEMPTION_ALLOWANCE = 2925;
export const ILLINOIS_AGE_BLIND_ALLOWANCE = 1000;
export const ILLINOIS_EXEMPTION_CLIFF_SINGLE = 250000;
export const ILLINOIS_EXEMPTION_CLIFF_JOINT = 500000;

/** Per-period IL-W-4 allowance (unrounded — spec §5.5: round only the final tax line). */
export function illinoisAllowancePerPeriod(args: { exemptions?: number; ageBlindExemptions?: number; frequency: Frequency }): number {
  const annual = ILLINOIS_EXEMPTION_ALLOWANCE * (args.exemptions ?? 1) + ILLINOIS_AGE_BLIND_ALLOWANCE * (args.ageBlindExemptions ?? 0);
  return annual / PERIODS_PER_YEAR[args.frequency];
}

/** Illinois taxable wages for one paycheck (after pre-tax 401(k) and the per-period allowance, floored at $0). */
export function illinoisTaxablePerPeriod(args: {
  grossPerPeriod: number;
  frequency: Frequency;
  exemptions?: number;
  ageBlindExemptions?: number;
  preTax401kAnnual?: number;
}): number {
  const preTaxPerPeriod = (args.preTax401kAnnual ?? 0) / PERIODS_PER_YEAR[args.frequency];
  return Math.max(0, args.grossPerPeriod - preTaxPerPeriod - illinoisAllowancePerPeriod(args));
}

/** Illinois withholding for one paycheck (IL-700-T automated payroll method). */
export function illinoisWithholdingPerPeriod(args: {
  grossPerPeriod: number;
  frequency: Frequency;
  exemptions?: number;
  ageBlindExemptions?: number;
  preTax401kAnnual?: number;
}): number {
  return mulRate(illinoisTaxablePerPeriod(args), ILLINOIS_RATE);
}

export function illinoisPaycheck(
  input: StatePaycheckInput & { exemptions?: number; ageBlindExemptions?: number },
): StatePaycheckResult & { illinoisTaxablePerPeriod: number; illinoisAllowancePerPeriod: number } {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  const exemptions = input.exemptions ?? 1;
  const ageBlind = input.ageBlindExemptions ?? 0;
  const allowancePP = illinoisAllowancePerPeriod({ exemptions, ageBlindExemptions: ageBlind, frequency: input.frequency });
  const taxablePP = illinoisTaxablePerPeriod({
    grossPerPeriod: base.grossPerPeriod,
    frequency: input.frequency,
    exemptions,
    ageBlindExemptions: ageBlind,
    preTax401kAnnual: preTax,
  });
  const statePP = illinoisWithholdingPerPeriod({
    grossPerPeriod: base.grossPerPeriod,
    frequency: input.frequency,
    exemptions,
    ageBlindExemptions: ageBlind,
    preTax401kAnnual: preTax,
  });
  const stateAnnual = roundToCents(statePP * periods);
  const agi = Math.max(0, roundToCents(input.grossAnnual - preTax));
  const cliff = input.status === "married-joint" ? ILLINOIS_EXEMPTION_CLIFF_JOINT : ILLINOIS_EXEMPTION_CLIFF_SINGLE;
  const warnings: string[] = [
    "Illinois has no local income tax on wages — no Illinois city or county, including Chicago, charges one.",
    agi > cliff
      ? `On your Illinois return (Form IL-1040) the $${ILLINOIS_EXEMPTION_ALLOWANCE.toLocaleString("en-US")} exemption disappears entirely because federal AGI (${fmt$(agi)}) is over $${cliff.toLocaleString("en-US")}. That is a return rule, not a withholding rule, so it is NOT in the number above.`
      : `On your Illinois return (Form IL-1040), the $${ILLINOIS_EXEMPTION_ALLOWANCE.toLocaleString("en-US")} exemption disappears entirely if federal AGI is over $250,000 ($500,000 joint). That is a return rule, not a withholding rule, so it is not in the number above.`,
    "The 5% Property Tax Credit and the K-12 Education Expense Credit are return-level only and are not in this withholding figure.",
  ];
  const result = finish({
    input,
    base,
    stateTaxAnnual: stateAnnual,
    stateTaxPerPeriod: statePP,
    stateTaxKind: "withholding",
    stateWithholdingAnnual: stateAnnual,
    stateWithholdingPerPeriod: statePP,
    stateLiabilityAnnual: stateAnnual,
    stateLiabilityPerPeriod: roundToCents(stateAnnual / periods),
    stateLabel: "Illinois income tax withheld",
    stateNote: `Flat 4.95% on ${fmt$(taxablePP)} taxable wages per paycheck (gross less ${fmt$(allowancePP)} per-period allowance: ${exemptions} × $2,925${ageBlind > 0 ? ` + ${ageBlind} × $1,000 age-65+/blind` : ""}). No standard deduction in Illinois; no local income tax.`,
    warnings,
    sources: IL_SOURCES,
  });
  return { ...result, illinoisTaxablePerPeriod: taxablePP, illinoisAllowancePerPeriod: allowancePP };
}

// ================================================================ GEORGIA ===
// Flat 4.99% LIABILITY for 2026 on Georgia taxable income (gross − GA
// standard deduction $15,000 single/HoH/MFS, $30,000 MFJ − $5,000 per
// dependent). HB 463 (signed 11 May 2026, retroactive to 1 Jan 2026):
// the rate was 5.19% before 11 May 2026 and 4.99% from 11 May 2026, and
// 4.99% applies to the whole tax year. No local income tax
// (O.C.G.A. §48-7-140). The $1,750 tips / $1,750 overtime caps are
// return-level subtractions, UNVERIFIED — EXCLUDED from v1.

export const GA_SOURCES = [
  { label: "Georgia DOR — 2026 Employer's Tax Guide (rev. Sept 2026), 'What's New for Tax Year 2026'", url: "https://dor.georgia.gov/document/document/2026-employers-tax-guide-updated-june-2026/download" },
  { label: "O.C.G.A. §48-7-140 — no local income taxes in Georgia (Justia reproduction; verify against the current Code before launch)", url: "https://law.justia.com/codes/georgia/2019/title-48/chapter-7/article-6/section-48-7-140/" },
];

export const GEORGIA_RATE = 0.0499;
export const GEORGIA_DEPENDENT_DEDUCTION = 5000;
export const GEORGIA_STANDARD_DEDUCTIONS: Record<FilingStatus, number> = {
  single: 15000,
  "married-joint": 30000,
  "head-of-household": 15000,
  "married-separate": 15000,
};

export function georgiaTaxableIncome(grossAnnual: number, status: FilingStatus, dependents = 0, preTax401kAnnual = 0): number {
  return Math.max(
    0,
    roundToCents(grossAnnual - preTax401kAnnual - GEORGIA_STANDARD_DEDUCTIONS[status] - GEORGIA_DEPENDENT_DEDUCTION * Math.max(0, Math.floor(dependents))),
  );
}

/** 2026 Georgia annual liability: flat 4.99% on Georgia taxable income. */
export function georgiaLiability(grossAnnual: number, status: FilingStatus, dependents = 0, preTax401kAnnual = 0): number {
  return mulRate(georgiaTaxableIncome(grossAnnual, status, dependents, preTax401kAnnual), GEORGIA_RATE);
}

export function georgiaPaycheck(
  input: StatePaycheckInput & { dependents?: number },
): StatePaycheckResult & { georgiaTaxableIncome: number } {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  const dependents = input.dependents ?? 0;
  const ti = georgiaTaxableIncome(input.grossAnnual, input.status, dependents, preTax);
  const liabilityAnnual = georgiaLiability(input.grossAnnual, input.status, dependents, preTax);
  const liabilityPP = roundToCents(liabilityAnnual / periods);
  const result = finish({
    input,
    base,
    stateTaxAnnual: liabilityAnnual,
    stateTaxPerPeriod: liabilityPP,
    stateTaxKind: "liability",
    stateWithholdingAnnual: 0,
    stateWithholdingPerPeriod: 0,
    stateLiabilityAnnual: liabilityAnnual,
    stateLiabilityPerPeriod: liabilityPP,
    stateLabel: "Georgia income tax (annual liability)",
    stateNote: `Georgia taxable income ${fmt$(ti)} (gross less ${fmt$(GEORGIA_STANDARD_DEDUCTIONS[input.status])} Georgia standard deduction${dependents > 0 ? ` and ${dependents} × $5,000 dependent deduction` : ""}). Flat 4.99% for the whole 2026 tax year — the rate was 5.19% before 11 May 2026 and 4.99% from 11 May 2026 (HB 463). This is the annual liability divided by pay periods, not your employer's withholding (DOR Table E / Form G-4 withholding is not modelled in v1).`,
    warnings: [
      "Georgia has no local income tax (O.C.G.A. §48-7-140) and no employee-paid unemployment insurance.",
      "The Georgia tips and overtime exclusions (up to $1,750 each, 2026–2028) are return-level subtractions whose caps were not verified against an official source — they are EXCLUDED from v1, so this figure may overstate Georgia tax for tipped / overtime-heavy workers.",
      "Georgia withholding ran at 5.19% before 11 May 2026, so wages paid early in 2026 were over-withheld relative to the 4.99% annual rate; the excess is credited on the 2026 Georgia return.",
    ],
    sources: GA_SOURCES,
  });
  return { ...result, georgiaTaxableIncome: ti };
}

// =============================================================== COLORADO ===
// LIABILITY model: flat 4.4% on federal taxable income (gross − federal
// standard deduction $16,100/$32,200/$24,150 − pre-tax 401(k)). No
// Colorado additions/subtractions in v1. The DR 0004 standard allowance
// ($14,000 single/MFS, $22,000 HoH, $30,000 MFJ) is a WITHHOLDING input
// only — it is NOT used in this liability model. HB 25-1296 overtime
// addback and Prop MM addback are $0 for all v1 examples (thresholds /
// caps unverified). FAMLI premium is EXCLUDED from v1 (not verified
// against an official source). Amendment 87 graduated brackets apply to
// tax year 2027, NOT 2026 — the flat 4.4% rate governs 2026.

export const CO_SOURCES = [
  { label: "Colorado DOR — Form DR 0104EP (2026): estimated 2026 Colorado income tax, 4.4%", url: "https://tax.colorado.gov/sites/tax/files/documents/DR_0104EP_2026.pdf" },
  { label: "Colorado DOR — Individual Income Tax Guide (rev. Jan 2026)", url: "https://tax.colorado.gov/sites/tax/files/documents/Individual_Income_Tax_Guide_January_2026.pdf" },
  { label: "Colorado DOR — Form DR 0004 (2026) withholding certificate (standard allowance table — withholding only)", url: "https://tax.colorado.gov/sites/default/files/documents/DR_0004_2026.pdf" },
  { label: "Colorado DOR — January 2026 Tax Policy Updates (HB 25-1296 / Prop MM addbacks)", url: "https://tax.colorado.gov/january-2026-tax-policy-updates" },
];

export const COLORADO_RATE = 0.044;

/** Colorado taxable income in v1 = federal taxable income (no Colorado additions/subtractions). */
export function coloradoTaxableIncome(grossAnnual: number, status: FilingStatus, preTax401kAnnual = 0): number {
  return annualFederalLiability({ grossAnnual: Math.max(0, roundToCents(grossAnnual - preTax401kAnnual)), status }).taxableIncome;
}

/** 2026 Colorado annual liability: flat 4.4% on federal taxable income. */
export function coloradoLiability(grossAnnual: number, status: FilingStatus, preTax401kAnnual = 0): number {
  return mulRate(coloradoTaxableIncome(grossAnnual, status, preTax401kAnnual), COLORADO_RATE);
}

export function coloradoPaycheck(input: StatePaycheckInput): StatePaycheckResult & { coloradoTaxableIncome: number } {
  const preTax = input.preTax401kAnnual ?? 0;
  const base = federalBase(input, preTax);
  const periods = PERIODS_PER_YEAR[input.frequency];
  const ti = coloradoTaxableIncome(input.grossAnnual, input.status, preTax);
  const liabilityAnnual = coloradoLiability(input.grossAnnual, input.status, preTax);
  const liabilityPP = roundToCents(liabilityAnnual / periods);
  const result = finish({
    input,
    base,
    stateTaxAnnual: liabilityAnnual,
    stateTaxPerPeriod: liabilityPP,
    stateTaxKind: "liability",
    stateWithholdingAnnual: 0,
    stateWithholdingPerPeriod: 0,
    stateLiabilityAnnual: liabilityAnnual,
    stateLiabilityPerPeriod: liabilityPP,
    stateLabel: "Colorado income tax (annual liability)",
    stateNote: `Colorado taxable income ${fmt$(ti)} (federal taxable income — gross less the federal standard deduction${preTax > 0 ? " and pre-tax 401(k)" : ""}; no Colorado additions or subtractions in v1). Flat 4.4%. This is the annual liability divided by pay periods, not your employer's withholding: the DR 0004 standard allowance ($14,000 single/MFS, $22,000 HoH, $30,000 MFJ) is a withholding input only and is NOT used here.`,
    warnings: [
      "This is an estimate of annual Colorado liability divided by paychecks. Your employer's withholding follows Colorado Form DR 0004, so your actual pay stub may differ — usually by a small amount.",
      "The 2026 Colorado addbacks (HB 25-1296 overtime addback; Proposition MM standard/itemised deduction addback) are $0 in v1 — their thresholds and caps were not verified against a DOR publication, so they are not applied.",
      "The FAMLI (paid family and medical leave) premium is EXCLUDED from v1 — it was not verified against an official source. Amendment 87's graduated brackets apply to tax year 2027, not 2026 — the flat 4.4% rate governs 2026.",
      "For Colorado taxable income under $50,000, DOR publishes tax tables that approximate the tax at 4.4% — this calculator uses exact 4.4% multiplication, so results may differ from the DR 0104 tax table by a few cents.",
    ],
    sources: CO_SOURCES,
  });
  return { ...result, coloradoTaxableIncome: ti };
}
