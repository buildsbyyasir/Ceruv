/**
 * Shared calculation contract for Ceruv's country adapters.
 *
 * Every country adapter takes a typed, validated input and returns a typed
 * result that always carries: country, jurisdiction, tax year, currency,
 * gross, each withholding/deduction line, net, period, dataset version,
 * official sources, assumptions, exclusions and warnings.
 *
 * A country whose engine is not implemented returns a NOT-SUPPORTED
 * result — never a fabricated estimate, never another country's rules.
 * See the registry below: US (2026), Canada (2026, federal + Ontario),
 * United Kingdom (2026/27) and Ireland (2026) are implemented. The
 * other 11 countries are research-complete
 * (see ~/workspace/ceruv/research/countries/) with engines pending.
 */

import { roundToCents, perPeriod, PERIODS_PER_YEAR, type Frequency } from "../money";
import {
  US_2026_DATASET_VERSION, US_2026_SOURCES, US_2026_TAX_YEAR, US_2026_VERIFIED_AT,
  annualFederalLiability, federalWithholding, ficaAnnual, ficaForPeriod,
  qualifiedOTDeduction, qualifiedOTTaxSaving, ssCapPaycheckIndex,
  type FilingStatus,
} from "./us-2026";
import {
  CA_2026_DATASET_VERSION, CA_2026_SOURCES, CA_2026_TAX_YEAR, CA_2026_VERIFIED_AT,
  annualFederalLiabilityCA, combinedMarginalRate, cppAnnual, cppCapPaycheckIndex,
  cppForPeriod, cpp2CapPaycheckIndex, eiAnnual, eiCapPaycheckIndex, eiForPeriod,
  federalTaxWithholding, ontarioTax,
  type Td1ClaimCode,
} from "./ca-2026";
import {
  GB_2026_DATASET_VERSION, GB_2026_SOURCES, GB_2026_TAX_YEAR, GB_2026_VERIFIED_AT,
  GB_NATION_LABELS, POSTGRADUATE_LOAN_THRESHOLD, STUDENT_LOAN_PLANS,
  defaultTaxCode, incomeTaxAnnual, niForPeriod, niMarginalRate,
  parseTaxCode, pensionAnnual, studentLoanAnnual,
  type GbNation, type PensionArrangement, type StudentLoanPlan,
} from "./gb-2026";
import {
  IE_2026_DATASET_VERSION, IE_2026_SOURCES, IE_2026_TAX_YEAR, IE_2026_VERIFIED_AT,
  IE_CIRCUMSTANCE_LABELS, IE_MYFUTUREFUND_EARNINGS_CAP, IE_MYFUTUREFUND_MIN_EARNINGS,
  IE_PRSI_BLENDED_RATE,
  employerPrsiAnnual, incomeTaxAnnualIE, myFutureFundAnnual, prsiAnnual, prsiMarginalRate,
  uscAnnual,
  type IeCircumstance,
} from "./ie-2026";
import {
  AU_2026_DATASET_VERSION, AU_2026_SOURCES, AU_2026_TAX_YEAR, AU_2026_VERIFIED_AT,
  AU_MEDICARE_SINGLE_LOWER, AU_MEDICARE_SINGLE_UPPER,
  helpAnnual, incomeTaxAnnualAU, litoAnnual, medicareLevyAnnual, superGuaranteeAnnual,
  type AuMedicareHousehold, type AuResidency,
} from "./au-2026";

export type CountryCode =
  | "US" | "GB" | "CA" | "AU" | "DE" | "FR" | "IN" | "JP"
  | "BR" | "MX" | "IT" | "ES" | "NL" | "SG" | "IE";

export type EngineStatus = "implemented" | "research-complete" | "engine-pending";

export interface CountryInfo {
  code: CountryCode;
  name: string;
  currency: string; // ISO 4217
  currencySymbol: string;
  status: EngineStatus;
  researchFile: string; // under ~/workspace/ceruv/research/countries/
  taxYearLabel: string;
  note: string;
}

export const COUNTRY_REGISTRY: CountryInfo[] = [
  { code: "US", name: "United States", currency: "USD", currencySymbol: "$", status: "implemented", researchFile: "research/tax-2026-verified.md", taxYearLabel: "2026", note: "Federal withholding + FICA implemented and tested. State tax: no-income-tax states only; other states pending." },
  { code: "GB", name: "United Kingdom", currency: "GBP", currencySymbol: "£", status: "implemented", researchFile: "research/countries/gb-ie.md", taxYearLabel: "2026/27", note: "PAYE 2026/27 implemented and tested (gb-2026.1): England/Wales/NI + Scotland bands, Class 1 NI per period, student loan verified on gov.uk, optional pension. Ireland is a separate adapter (ie-2026.1), also implemented." },
  { code: "IE", name: "Ireland", currency: "EUR", currencySymbol: "€", status: "implemented", researchFile: "research/countries/gb-ie.md", taxYearLabel: "2026", note: "PAYE/PRSI/USC implemented and tested (ie-2026.1): SRCOP + tax credits, USC, split-year PRSI Class A, optional MyFutureFund. USC reduced rates and the PRSI tapered credit are not modelled — see the methodology page." },
  { code: "CA", name: "Canada", currency: "CAD", currencySymbol: "$", status: "implemented", researchFile: "research/countries/ca.md", taxYearLabel: "2026", note: "Federal + Ontario implemented and tested (ca-2026.1). Quebec unsupported; other provinces pending." },
  { code: "AU", name: "Australia", currency: "AUD", currencySymbol: "$", status: "implemented", researchFile: "research/countries/au-sg.md", taxYearLabel: "2025–26", note: "Annual-liability engine implemented and tested (au-2026.1): resident/foreign-resident rates, LITO, Medicare levy with shade-in, marginal HELP, Super Guarantee display-only. PAYG withholding is NOT implemented — per-pay figures are annual-liability estimates. Singapore is a separate adapter, still pending." },
  { code: "SG", name: "Singapore", currency: "SGD", currencySymbol: "$", status: "research-complete", researchFile: "research/countries/au-sg.md", taxYearLabel: "2026", note: "Research verified 2026-12-10. Engine pending." },
  { code: "DE", name: "Germany", currency: "EUR", currencySymbol: "€", status: "research-complete", researchFile: "research/countries/eu-de-fr-nl-it-es.md", taxYearLabel: "2026", note: "Research verified 2026-12-10. Engine pending." },
  { code: "FR", name: "France", currency: "EUR", currencySymbol: "€", status: "research-complete", researchFile: "research/countries/eu-de-fr-nl-it-es.md", taxYearLabel: "2026", note: "Research verified 2026-12-10. Engine pending." },
  { code: "NL", name: "Netherlands", currency: "EUR", currencySymbol: "€", status: "research-complete", researchFile: "research/countries/eu-de-fr-nl-it-es.md", taxYearLabel: "2026", note: "Research verified 2026-12-10. Engine pending." },
  { code: "IT", name: "Italy", currency: "EUR", currencySymbol: "€", status: "research-complete", researchFile: "research/countries/eu-de-fr-nl-it-es.md", taxYearLabel: "2026", note: "Research verified 2026-12-10. Engine pending." },
  { code: "ES", name: "Spain", currency: "EUR", currencySymbol: "€", status: "research-complete", researchFile: "research/countries/eu-de-fr-nl-it-es.md", taxYearLabel: "2026", note: "Research verified 2026-12-10. Engine pending." },
  { code: "IN", name: "India", currency: "INR", currencySymbol: "₹", status: "research-complete", researchFile: "research/countries/in-jp.md", taxYearLabel: "FY 2026–27", note: "Research verified 2026-12-10. Engine pending." },
  { code: "JP", name: "Japan", currency: "JPY", currencySymbol: "¥", status: "research-complete", researchFile: "research/countries/in-jp.md", taxYearLabel: "2026", note: "Research verified 2026-12-10. Engine pending." },
  { code: "BR", name: "Brazil", currency: "BRL", currencySymbol: "R$", status: "research-complete", researchFile: "research/countries/br-mx.md", taxYearLabel: "2026", note: "Research verified 2026-12-10. 44h week / divisor 220 for v1; EC 141/2026 working-week change unverified — gated. Engine pending." },
  { code: "MX", name: "Mexico", currency: "MXN", currencySymbol: "$", status: "research-complete", researchFile: "research/countries/br-mx.md", taxYearLabel: "2026", note: "Research verified 2026-12-10. Engine pending." },
];

export function countryInfo(code: CountryCode): CountryInfo {
  const found = COUNTRY_REGISTRY.find((c) => c.code === code);
  if (!found) throw new Error(`Unknown country code: ${code}`);
  return found;
}

// ------------------------------------------------------------------ types ---

export interface PaycheckLineItem {
  label: string;
  amountAnnual: number;
  amountPerPeriod: number;
  kind: "gross" | "tax" | "deduction" | "net" | "info";
  note?: string;
}

export interface PaycheckInput {
  countryCode: CountryCode;
  taxYear: number;
  filingStatus: FilingStatus;
  annualGross: number;
  frequency: Frequency;
  /** Wages already paid this year by this employer (SS cap / Additional Medicare). Part of annualGross. */
  ytdWagesBefore?: number;
  /** Pre-tax 401(k) deferral, annual. Reduces federal withholding wages; still subject to FICA. */
  preTax401kAnnual?: number;
  step2Checked?: boolean;
  step3CreditsAnnual?: number;
  step4aOtherIncomeAnnual?: number;
  step4bDeductionsAnnual?: number;
  extraWithholdingPerPeriod?: number;
  /** US state code, e.g. "CA". Federal-only if omitted. */
  stateCode?: string;
  /** Canada: province/territory of employment, e.g. "ON". Federal-only if omitted. Quebec ("QC") is not supported and throws. */
  provinceCode?: string;
  /** Canada TD1 claim code: 1 = basic personal amount only (default), 0 = no claim (e.g. second job). */
  td1ClaimCode?: Td1ClaimCode;
  /** Canada: RRSP contributions, annual — reduce the annualized taxable income (A). */
  rrspAnnual?: number;
  /** Canada (Ontario): dependants under 18 / with a disability, for the Ontario tax reduction. */
  ontarioDependants?: number;
  /** Annual FLSA qualified-OT premium (the "half"), for the annual-return deduction. */
  qualifiedOTPremiumAnnual?: number;
  /** Modified adjusted gross income, annual — for the OT deduction phase-out. */
  magiAnnual?: number;
  /** FLSA nonexempt (overtime-eligible). Defaults to true for the OT deduction. */
  flsaEligible?: boolean;
  /** If true, the filer put the expected OT deduction on W-4 Step 4(b) already. */
  otDeductionInW4?: boolean;
  /** United Kingdom: nation of residence for Income Tax bands. Defaults to England (rUK rates). */
  gbNation?: GbNation;
  /** United Kingdom: PAYE tax code, e.g. "1257L" or "S1257L". Defaults to the standard code for the nation. */
  taxCode?: string;
  /** United Kingdom: employee workplace-pension contribution, % of qualifying earnings (£6,240–£50,270). OPTIONAL — never a default; 0/absent means no pension. */
  pensionPercent?: number;
  /** United Kingdom: how the pension contribution is made (affects tax/NI). Only used when pensionPercent > 0. */
  pensionArrangement?: PensionArrangement;
  /** United Kingdom: student loan repayment plan. "none" (default) means no student loan deduction. */
  studentLoanPlan?: StudentLoanPlan;
  /** United Kingdom: also repaying a Postgraduate Loan (6% above £21,000, on top of any plan). */
  postgraduateLoan?: boolean;
  /** Ireland: household circumstance for the SRCOP and tax credits. Defaults to "single". */
  ieCircumstance?: IeCircumstance;
  /** Ireland (two-income couple): the lower earner's annual gross pay — caps the SRCOP increase at €35,000 and gives them their own Employee Tax Credit. */
  ieLowerEarnerAnnual?: number;
  /** Ireland: include MyFutureFund auto-enrolment (employee 1.5% of gross, from net pay, no tax relief). Defaults to off. */
  ieMyFutureFund?: boolean;
  /** Australia: tax residency. Defaults to "resident". "working-holiday" is not supported and throws. */
  auResidency?: AuResidency;
  /** Australia: true if the person has a HELP/HECS (study loan) debt — repayment is charged on repayment income. Defaults to false. */
  auHasHelpDebt?: boolean;
  /** Australia: salary sacrificed into super, annual — reduces taxable income (and the Medicare levy), but counts back towards HELP repayment income. */
  auSalarySacrificeAnnual?: number;
  /** Australia: Medicare levy household — single (default), single with SAPTO, family, or family with SAPTO. */
  auMedicareHousehold?: AuMedicareHousehold;
  /** Australia: dependent children/students, for the family Medicare levy thresholds. */
  auMedicareChildren?: number;
}

export interface PaycheckResult {
  country: CountryCode;
  jurisdiction: string;
  taxYear: number;
  currency: string;
  grossAnnual: number;
  grossPerPeriod: number;
  periodsPerYear: number;
  lines: PaycheckLineItem[];
  netAnnual: number;
  netPerPeriod: number;
  annualFederalLiability: number;
  annualWithholding: number;
  marginalRate: number;
  effectiveRate: number;
  ssCapPaycheck: number | null;
  /** Canada: first paycheque hitting the CPP cap / CPP2 cap / EI cap (null if never reached). */
  cppCapPaycheck?: number | null;
  cpp2CapPaycheck?: number | null;
  eiCapPaycheck?: number | null;
  /** Canada: true when the BPA phase-out interpolation was used (net income $181,440–$258,482) — approximate, see ca-2026.ts. */
  bpaPhaseOutApproximate?: boolean;
  /** Ireland: blended PRSI rate applied for the full year at even pay (4.2375% = 39 weeks at 4.2% + 13 weeks at 4.35%). */
  prsiBlendedRate?: number;
  /** Ireland: true when pay falls in the PRSI tapered-credit band (€352.01–€424/week and equivalents) — the credit (up to €12/week) is NOT applied, so PRSI is overstated by up to that amount. */
  prsiTaperBand?: boolean;
  /** Ireland: MyFutureFund employee contribution for the year (€0 unless the toggle is on). Deducted from net pay, no tax relief. */
  myFutureFundAnnual?: number;
  /** Australia: employer Super Guarantee for the year (12% of ordinary time earnings, capped at $250,000) — display-only, never deducted from take-home pay. */
  superGuaranteeAnnual?: number;
  /** Australia: HELP/HECS repayment for the year ($0 unless a HELP debt is declared). */
  helpAnnual?: number;
  /** Australia: Medicare levy for the year. */
  medicareLevyAnnual?: number;
  /** Australia: true when the taxable income falls in the Medicare levy shade-in band (between the lower and upper thresholds). */
  medicareShadeIn?: boolean;
  otDeductionAnnual: number;
  otTaxSavingAnnual: number;
  datasetVersion: string;
  verifiedAt: string;
  sources: { label: string; url: string }[];
  assumptions: string[];
  exclusions: string[];
  warnings: string[];
  state: { code: string | null; name: string; status: "no-income-tax" | "not-implemented" | "federal-only" | "implemented"; stateTaxAnnual: number; stateTaxPerPeriod: number };
}

export interface CountryAdapter {
  info: CountryInfo;
  calculatePaycheck(input: PaycheckInput): PaycheckResult;
}

// ------------------------------------------------------------ US states ---

/** States with no broad-based tax on wage income (2026). */
export const US_NO_INCOME_TAX_STATES: Record<string, string> = {
  AK: "Alaska", FL: "Florida", NV: "Nevada", NH: "New Hampshire", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", WA: "Washington", WY: "Wyoming",
};

export const US_STATE_NAMES: Record<string, string> = {
  ...US_NO_INCOME_TAX_STATES,
  AL: "Alabama", AR: "Arkansas", AZ: "Arizona", CA: "California", CO: "Colorado", CT: "Connecticut",
  DC: "District of Columbia", DE: "Delaware", GA: "Georgia", HI: "Hawaii", IA: "Iowa", ID: "Idaho",
  IL: "Illinois", IN: "Indiana", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", MA: "Massachusetts",
  MD: "Maryland", ME: "Maine", MI: "Michigan", MN: "Minnesota", MO: "Missouri", MS: "Mississippi",
  MT: "Montana", NC: "North Carolina", ND: "North Dakota", NE: "Nebraska", NJ: "New Jersey",
  NM: "New Mexico", NY: "New York", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", UT: "Utah", VA: "Virginia", VT: "Vermont",
  WI: "Wisconsin", WV: "West Virginia",
};

// -------------------------------------------------------------- US adapter ---

export const usAdapter: CountryAdapter = {
  info: countryInfo("US"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== US_2026_TAX_YEAR) {
      throw new Error(`US engine supports tax year ${US_2026_TAX_YEAR} only (requested ${input.taxYear}).`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const periods = PERIODS_PER_YEAR[input.frequency];
    const grossPerPeriod = roundToCents(input.annualGross / periods);
    const ytdBefore = input.ytdWagesBefore ?? 0;
    const preTax401k = input.preTax401kAnnual ?? 0;
    const taxableWagesAnnual = Math.max(0, roundToCents(input.annualGross - preTax401k));

    // OT deduction: annual-return only by default; in withholding only via W-4 Step 4(b).
    const otPremium = input.qualifiedOTPremiumAnnual ?? 0;
    const ot = otPremium > 0
      ? qualifiedOTDeduction({
          qualifiedPremiumAnnual: otPremium,
          status: input.filingStatus,
          magiAnnual: input.magiAnnual ?? input.annualGross,
          flsaEligible: input.flsaEligible ?? true,
        })
      : null;
    const otDeductible = ot?.deductible ?? 0;
    const otSaving = otDeductible > 0
      ? qualifiedOTTaxSaving({ grossAnnual: input.annualGross, status: input.filingStatus, deductibleOT: otDeductible })
      : 0;
    const step4b = (input.step4bDeductionsAnnual ?? 0) + (input.otDeductionInW4 && otDeductible > 0 ? otDeductible : 0);

    const withholding = federalWithholding({
      annualTaxableWages: taxableWagesAnnual,
      status: input.filingStatus,
      frequency: input.frequency,
      step2Checked: input.step2Checked,
      step4aOtherIncomeAnnual: input.step4aOtherIncomeAnnual,
      step4bDeductionsAnnual: step4b,
      step3CreditsAnnual: input.step3CreditsAnnual,
      step4cExtraPerPeriod: input.extraWithholdingPerPeriod,
    });
    // Liability is computed on gross (minus standard deduction); the OT
    // deduction lowers it at filing, shown separately below.
    const liability = annualFederalLiability({ grossAnnual: taxableWagesAnnual, status: input.filingStatus });
    const liabilityAfterOT = annualFederalLiability({
      grossAnnual: taxableWagesAnnual,
      status: input.filingStatus,
      additionalDeductionsAnnual: otDeductible,
    });

    const ficaPeriod = ficaForPeriod({ grossPeriod: grossPerPeriod, ytdWagesBefore: ytdBefore });
    const ficaYear = ficaAnnual(input.annualGross);
    const ssCapPaycheck = ssCapPaycheckIndex({ grossPerPeriod, periodsPerYear: periods, ytdWagesBefore: ytdBefore });

    const stateCode = input.stateCode?.toUpperCase() ?? null;
    const state = resolveUSState(stateCode);

    const perPeriod = (annual: number) => perPeriodFn(annual, input.frequency);
    const lines: PaycheckLineItem[] = [
      { label: "Gross pay", amountAnnual: input.annualGross, amountPerPeriod: grossPerPeriod, kind: "gross" },
      { label: "Federal income tax withheld (Pub. 15-T)", amountAnnual: withholding.annualWithholding, amountPerPeriod: withholding.perPeriodWithholding, kind: "tax", note: "Withholding, not your final tax bill." },
      { label: "Social Security (6.2% to $184,500)", amountAnnual: ficaYear.socialSecurity, amountPerPeriod: ficaPeriod.socialSecurity, kind: "tax", note: ssCapPaycheck ? `Wage-base cap reached in paycheck #${ssCapPaycheck}.` : "Wage-base cap not reached this year." },
      { label: "Medicare (1.45%)", amountAnnual: ficaYear.medicare, amountPerPeriod: ficaPeriod.medicare, kind: "tax" },
    ];
    if (ficaPeriod.additionalMedicare > 0 || ficaYear.additionalMedicare > 0) {
      lines.push({ label: "Additional Medicare tax (0.9% over $200,000 wages)", amountAnnual: ficaYear.additionalMedicare, amountPerPeriod: ficaPeriod.additionalMedicare, kind: "tax", note: "Withheld on wages over $200,000 regardless of filing status; your actual liability threshold may differ." });
    }
    if (preTax401k > 0) {
      lines.push({ label: "Pre-tax 401(k) contribution", amountAnnual: preTax401k, amountPerPeriod: perPeriod(preTax401k), kind: "deduction", note: "Reduces federal withholding wages; still subject to Social Security and Medicare." });
    }
    if (state.status === "no-income-tax") {
      lines.push({ label: `State income tax — ${state.name}`, amountAnnual: 0, amountPerPeriod: 0, kind: "info", note: `${state.name} has no broad-based tax on wage income.` });
    } else if (state.status === "not-implemented") {
      lines.push({ label: `State income tax — ${state.name}`, amountAnnual: 0, amountPerPeriod: 0, kind: "info", note: "Not yet implemented — this is a federal estimate only. State tax is NOT included." });
    }

    const totalDeductionsPerPeriod = roundToCents(
      withholding.perPeriodWithholding + ficaPeriod.total + perPeriod(preTax401k),
    );
    const netPerPeriod = roundToCents(grossPerPeriod - totalDeductionsPerPeriod);
    const netAnnual = roundToCents(input.annualGross - withholding.annualWithholding - ficaYear.total - preTax401k);

    const warnings: string[] = [];
    if (withholding.step2Approximation) {
      warnings.push("W-4 Step 2 (two jobs / spouse works) is checked: Pub. 15-T requires the separate Step-2-Checkbox tables, which are not in this dataset yet. This result uses the standard tables with the line-1g amount set to $0 and is an approximation.");
    }
    if (state.status === "not-implemented") {
      warnings.push(`State income tax for ${state.name} is not implemented yet. Your take-home pay will be lower once state tax is included.`);
    }
    if (ot && !ot.eligible && otPremium > 0) {
      warnings.push(`Qualified overtime deduction not applied: ${ot.ineligibilityReason ?? "not eligible."}`);
    }
    if (ot && ot.phaseOutUnverified && ot.phaseOutReduction > 0) {
      warnings.push("The overtime-deduction phase-out rate ($100 per $1,000 of MAGI over the threshold) is documented from IRC §225(b)(2) as quoted in secondary sources — re-verify against the final Schedule 1-A instructions before relying on it.");
    }
    if (ytdBefore > 0 && ytdBefore > input.annualGross) {
      warnings.push("Year-to-date wages exceed the entered annual salary — check the YTD figure (it should be part of this year's salary with this employer).");
    }
    if (input.filingStatus === "married-joint" && input.annualGross > 200000) {
      warnings.push("Additional Medicare tax is withheld on wages over $200,000, but the actual liability threshold for married filing jointly is $250,000 combined — a two-earner couple may be over-withheld, a single-earner couple under-withheld at filing.");
    }

    const assumptions: string[] = [
      `Tax year ${US_2026_TAX_YEAR}; filing status: ${input.filingStatus}; pay frequency: ${input.frequency} (${periods} periods).`,
      `Standard deduction ${input.filingStatus === "married-joint" ? "$32,200" : input.filingStatus === "head-of-household" ? "$24,150" : "$16,100"} applied in the annual liability calculation.`,
      "Federal withholding uses IRS Pub. 15-T Worksheet 1A (Percentage Method), 2020-or-later W-4.",
      "Social Security 6.2% on the first $184,500 of wages; Medicare 1.45% on all wages.",
      "Single employer, single job, no other income, no tax credits beyond W-4 Step 3 entered above.",
    ];
    if (otDeductible > 0) {
      assumptions.push(`Qualified overtime deduction of ${otDeductible.toLocaleString("en-US", { style: "currency", currency: "USD" })} is claimed at filing (Schedule 1-A), NOT in withholding — it saves about ${otSaving.toLocaleString("en-US", { style: "currency", currency: "USD" })} a year at filing, unless you put it on W-4 Step 4(b).`);
    }

    return {
      country: "US",
      jurisdiction: stateCode ? `US-${stateCode}` : "US",
      taxYear: US_2026_TAX_YEAR,
      currency: "USD",
      grossAnnual: input.annualGross,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: liabilityAfterOT.liability,
      annualWithholding: withholding.annualWithholding,
      marginalRate: liability.marginal,
      effectiveRate: input.annualGross > 0 ? roundToCents(liabilityAfterOT.liability / input.annualGross) : 0,
      ssCapPaycheck,
      otDeductionAnnual: otDeductible,
      otTaxSavingAnnual: otSaving,
      datasetVersion: US_2026_DATASET_VERSION,
      verifiedAt: US_2026_VERIFIED_AT,
      sources: US_2026_SOURCES,
      assumptions,
      exclusions: [
        "State and local income tax (except the no-income-tax states listed above, where it is $0).",
        "Health insurance premiums, HSA/FSA, garnishments, union dues and other post-tax deductions.",
        "Tax credits (child tax credit etc.) beyond the W-4 Step 3 amount you enter.",
        "Employer payroll taxes — this is the employee's take-home estimate only.",
      ],
      warnings,
      state,
    };
  },
};

// ------------------------------------------------------------ CA provinces ---

/** Provinces/territories whose brackets are in the research file. Only Ontario is implemented; the rest are federal-only with a warning. */
export const CA_PROVINCE_NAMES: Record<string, string> = {
  ON: "Ontario", AB: "Alberta", BC: "British Columbia", MB: "Manitoba", NB: "New Brunswick",
  NL: "Newfoundland and Labrador", NS: "Nova Scotia", NT: "Northwest Territories",
  NU: "Nunavut", PE: "Prince Edward Island", SK: "Saskatchewan", YT: "Yukon", QC: "Quebec",
};

export const caAdapter: CountryAdapter = {
  info: countryInfo("CA"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== CA_2026_TAX_YEAR) {
      throw new Error(`Canada engine supports tax year ${CA_2026_TAX_YEAR} only (requested ${input.taxYear}).`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const provinceCode = input.provinceCode?.toUpperCase() || null;
    if (provinceCode === "QC") {
      throw new Error(
        "Quebec is not supported yet — Quebec uses QPP instead of CPP, QPIP instead of the EI parental plan, and Revenu Québec tax rates, none of which are implemented. No estimate is shown rather than a fabricated one.",
      );
    }
    const provinceName = provinceCode ? CA_PROVINCE_NAMES[provinceCode] : null;
    const isOntario = provinceCode === "ON";
    // Canada has no filing status; the shared input carries a US filing
    // status, which the Canada adapter ignores (marital status affects
    // credits, not brackets, in Canada).
    const periods = PERIODS_PER_YEAR[input.frequency];
    const grossPerPeriod = roundToCents(input.annualGross / periods);
    const ytdBefore = input.ytdWagesBefore ?? 0;
    const rrsp = input.rrspAnnual ?? 0;

    const fed = federalTaxWithholding({
      annualGross: input.annualGross,
      claimCode: input.td1ClaimCode ?? 1,
      rrspAnnual: rrsp,
      frequency: input.frequency,
    });
    const liability = annualFederalLiabilityCA({
      annualGross: input.annualGross,
      claimCode: input.td1ClaimCode ?? 1,
      rrspAnnual: rrsp,
    });
    const cppYear = cppAnnual(input.annualGross);
    const eiYear = eiAnnual(input.annualGross);
    const cppPeriod = cppForPeriod({ grossPeriod: grossPerPeriod, ytdWagesBefore: ytdBefore, frequency: input.frequency });
    const eiPeriod = eiForPeriod({ grossPeriod: grossPerPeriod, ytdWagesBefore: ytdBefore });
    const ont = isOntario
      ? ontarioTax({
          annualizedTaxableIncome: fed.annualizedTaxableIncome,
          baseCpp: cppYear.base,
          ei: eiYear,
          dependantsUnder18: input.ontarioDependants ?? 0,
        })
      : null;

    const cppCap = cppCapPaycheckIndex({ grossPerPeriod, periodsPerYear: periods, ytdWagesBefore: ytdBefore });
    const cpp2Cap = cpp2CapPaycheckIndex({ grossPerPeriod, periodsPerYear: periods, ytdWagesBefore: ytdBefore });
    const eiCap = eiCapPaycheckIndex({ grossPerPeriod, periodsPerYear: periods, ytdWagesBefore: ytdBefore });

    const ontPerPeriod = ont ? roundToCents(ont.total / periods) : 0;
    const cppPerPeriod = cppPeriod.base + cppPeriod.firstAdditional;
    const perPeriod = (annual: number) => perPeriodFn(annual, input.frequency);
    const lines: PaycheckLineItem[] = [
      { label: "Gross pay", amountAnnual: input.annualGross, amountPerPeriod: grossPerPeriod, kind: "gross" },
      {
        label: "Federal income tax withheld (CRA T4127)",
        amountAnnual: fed.annualTax,
        amountPerPeriod: fed.perPeriodTax,
        kind: "tax",
        note: "Withholding on the annualized figure (R x A − K, credits at 14%), not your final tax bill.",
      },
      {
        label: "Canada Pension Plan — CPP (5.95%)",
        amountAnnual: roundToCents(cppYear.base + cppYear.firstAdditional),
        amountPerPeriod: cppPerPeriod,
        kind: "tax",
        note: `Base CPP $${cppYear.base.toFixed(2)} (4.95%) + first additional $${cppYear.firstAdditional.toFixed(2)} (1.00%) on pensionable earnings to $74,600. ${cppCap ? `Cap reached in paycheque #${cppCap}.` : "Cap not reached this year."}`,
      },
    ];
    if (cppYear.cpp2 > 0 || cppPeriod.cpp2 > 0) {
      lines.push({
        label: "CPP2 (4% on earnings $74,600–$85,000)",
        amountAnnual: cppYear.cpp2,
        amountPerPeriod: cppPeriod.cpp2,
        kind: "tax",
        note: cpp2Cap ? `Cap reached in paycheque #${cpp2Cap}.` : "Cap not reached this year.",
      });
    }
    lines.push({
      label: "Employment Insurance — EI (1.63%)",
      amountAnnual: eiYear,
      amountPerPeriod: eiPeriod,
      kind: "tax",
      note: `On insurable earnings to $68,900 (max $1,123.07). ${eiCap ? `Cap reached in paycheque #${eiCap}.` : "Cap not reached this year."}`,
    });
    if (ont) {
      lines.push({
        label: "Ontario income tax (incl. surtax + health premium)",
        amountAnnual: ont.total,
        amountPerPeriod: ontPerPeriod,
        kind: "tax",
        note: `Basic tax $${ont.basicTax.toFixed(2)} + surtax $${ont.surtax.toFixed(2)} + Ontario Health Premium $${ont.healthPremium.toFixed(2)}${ont.taxReduction > 0 ? ` − tax reduction $${ont.taxReduction.toFixed(2)}` : ""}.`,
      });
    }
    if (rrsp > 0) {
      lines.push({
        label: "RRSP contribution",
        amountAnnual: rrsp,
        amountPerPeriod: perPeriod(rrsp),
        kind: "deduction",
        note: "Reduces the annualized taxable income (A) for federal and Ontario tax; CPP and EI still apply to the full gross pay.",
      });
    }
    if (!isOntario) {
      lines.push({
        label: `Provincial tax — ${provinceName ?? "not selected"}`,
        amountAnnual: 0,
        amountPerPeriod: 0,
        kind: "info",
        note: provinceName
          ? `${provinceName} provincial tax is not implemented yet — this is a federal estimate only. Provincial tax is NOT included.`
          : "No province selected — this is a federal estimate only. Provincial tax is NOT included.",
      });
    }

    const netAnnual = roundToCents(
      input.annualGross - fed.annualTax - (ont?.total ?? 0) - cppYear.total - eiYear - rrsp,
    );
    // With no YTD wages every paycheque is identical, so the per-period net
    // is the annual net divided by the periods (exact, no rounding drift).
    // With YTD wages the caps make this paycheque different, so use the
    // actual per-period components instead.
    const netPerPeriod =
      ytdBefore === 0
        ? roundToCents(netAnnual / periods)
        : roundToCents(grossPerPeriod - fed.perPeriodTax - ontPerPeriod - cppPeriod.total - eiPeriod);

    const warnings: string[] = [];
    if (fed.bpaPhaseOutApproximate) {
      warnings.push(
        "Your basic personal amount is in the phase-out range (net income $181,440–$258,482). The BPA used here is a straight-line interpolation between the verified maximum ($16,452) and minimum ($14,829) — the exact CRA phase-out formula was not verified on a CRA page. Cross-check against CRA's Payroll Deductions Online Calculator (PDOC) before relying on this result.",
      );
    }
    if (!isOntario && provinceName) {
      warnings.push(`Provincial tax for ${provinceName} is not implemented yet. Your take-home pay will be lower once provincial tax is included.`);
    }
    if (!isOntario && !provinceName) {
      warnings.push("No province selected, so provincial tax is not included. Select Ontario for a complete federal + provincial estimate.");
    }
    if (ytdBefore > 0 && ytdBefore > input.annualGross) {
      warnings.push("Year-to-date wages exceed the entered annual salary — check the YTD figure (it should be part of this year's salary with this employer).");
    }
    if (rrsp > 0 && rrsp > input.annualGross) {
      warnings.push("RRSP contributions exceed the entered annual salary — check the RRSP figure.");
    }

    const totalTaxAnnual = roundToCents(fed.annualTax + (ont?.total ?? 0));
    const assumptions: string[] = [
      `Tax year ${CA_2026_TAX_YEAR}; province of employment: ${isOntario ? "Ontario" : provinceName ?? "not selected (federal only)"}; pay frequency: ${input.frequency} (${periods} periods). Province of employment is used for withholding; province of residence on 31 December determines the provincial rate on the return.`,
      "Federal withholding uses the CRA T4127 formula (R x A − K, credits at 14%): annualized taxable income A = gross pay − enhanced CPP − RRSP.",
      `TD1 claim code ${input.td1ClaimCode ?? 1}${(input.td1ClaimCode ?? 1) === 1 ? " — basic personal amount only" : " — no claim (e.g. second job)"}; Canada employment amount $1,501; basic personal amount $${fed.bpa.toFixed(2)}.`,
      "CPP 5.95% on pensionable earnings to $74,600 (max $4,230.45) + CPP2 4% on earnings $74,600–$85,000 (max $416); EI 1.63% on insurable earnings to $68,900 (max $1,123.07).",
      "Single employer, single job, same pay every period, full year; no other income, no tax credits beyond the TD1 claim entered above.",
    ];
    if (isOntario) {
      assumptions.push("Ontario: brackets 5.05%–13.16%, basic personal amount $12,989, surtax (20% over $5,818 + 36% over $7,446 of basic tax), Ontario Health Premium to $900, tax reduction $300 basic amount. Ontario overtime is 1.5x over 44 hours/week (ESA Part VIII); the federal threshold is 40 hours/week.");
    }

    return {
      country: "CA",
      jurisdiction: provinceCode ? `CA-${provinceCode}` : "CA",
      taxYear: CA_2026_TAX_YEAR,
      currency: "CAD",
      grossAnnual: input.annualGross,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: liability.liability,
      annualWithholding: fed.annualTax,
      marginalRate: isOntario
        ? combinedMarginalRate({ annualizedTaxableIncome: fed.annualizedTaxableIncome, baseCpp: cppYear.base, ei: eiYear })
        : liability.marginal,
      effectiveRate: input.annualGross > 0 ? roundToCents(totalTaxAnnual / input.annualGross) : 0,
      ssCapPaycheck: null,
      cppCapPaycheck: cppCap,
      cpp2CapPaycheck: cpp2Cap,
      eiCapPaycheck: eiCap,
      bpaPhaseOutApproximate: fed.bpaPhaseOutApproximate,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: CA_2026_DATASET_VERSION,
      verifiedAt: CA_2026_VERIFIED_AT,
      sources: CA_2026_SOURCES,
      assumptions,
      exclusions: [
        isOntario ? "Other provinces' tax (this is an Ontario estimate)." : "Provincial income tax (except Ontario, where it is included).",
        "Quebec tax, QPP and QPIP — Quebec is a separate module, not implemented.",
        "Health/dental premiums, union dues, pension contributions other than the RRSP amount you enter, and garnishments.",
        "Tax credits (e.g. Canada Workers Benefit, disability amount) beyond the TD1 claim you enter.",
        "Employer CPP/EI contributions — this is the employee's take-home estimate only.",
        "Overtime pay is ordinary employment income in Canada — there is no Canadian equivalent of the US 'no tax on overtime' deduction.",
      ],
      warnings,
      state: isOntario
        ? { code: "ON", name: "Ontario", status: "implemented", stateTaxAnnual: ont!.total, stateTaxPerPeriod: ontPerPeriod }
        : provinceName
          ? { code: provinceCode, name: provinceName, status: "not-implemented", stateTaxAnnual: 0, stateTaxPerPeriod: 0 }
          : { code: null, name: "Canada (federal only)", status: "federal-only", stateTaxAnnual: 0, stateTaxPerPeriod: 0 },
    };
  },
};

// ------------------------------------------------------------ GB adapter ---

export const gbAdapter: CountryAdapter = {
  info: countryInfo("GB"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== GB_2026_TAX_YEAR) {
      throw new Error(`UK engine supports tax year 2026/27 (taxYear 2026) only (requested ${input.taxYear}).`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency === "semimonthly") {
      throw new Error("Twice-a-month (semimonthly) pay is not a UK pay frequency — use weekly, fortnightly, 4-weekly or monthly.");
    }
    const nation: GbNation = input.gbNation ?? "england";
    const taxCodeRaw = (input.taxCode ?? "").trim() || defaultTaxCode(nation);
    const parsedCode = parseTaxCode(taxCodeRaw); // throws on BR / D0 / 0T / K codes
    const grossPerPeriod = roundToCents(input.annualGross / periods);

    const pensionPercent = input.pensionPercent ?? 0;
    const pension = pensionPercent > 0
      ? pensionAnnual({ grossAnnual: input.annualGross, employeePercent: pensionPercent, arrangement: input.pensionArrangement ?? "relief-at-source" })
      : null;

    // (a) Income Tax — cumulative, annual.
    const tax = incomeTaxAnnual({
      grossAnnual: input.annualGross,
      nation,
      taxCodeAllowance: parsedCode.allowance,
      pensionReducingTaxablePay: pension?.reducesTaxablePay ?? 0,
    });

    // (b) National Insurance — per pay period, non-cumulative, on
    // NI-able pay (gross less any salary-sacrifice pension).
    const niableAnnual = Math.max(0, roundToCents(input.annualGross - (pension?.reducesNiPay ?? 0)));
    const niPerPeriod = niForPeriod({ grossPeriod: niableAnnual / periods, frequency: input.frequency });
    const niAnnualTotal = roundToCents(niPerPeriod * periods);

    const loanPlan = input.studentLoanPlan ?? "none";
    const loan = studentLoanAnnual({ grossAnnual: input.annualGross, plan: loanPlan, postgraduateLoan: input.postgraduateLoan ?? false });

    const taxPerPeriod = roundToCents(tax.tax / periods);
    const loanPerPeriod = roundToCents(loan.total / periods);
    const pensionCostPerPeriod = pension ? roundToCents(pension.employeeCost / periods) : 0;

    const lines: PaycheckLineItem[] = [
      { label: "Gross pay", amountAnnual: input.annualGross, amountPerPeriod: grossPerPeriod, kind: "gross" },
      {
        label: `Income Tax (PAYE) — ${GB_NATION_LABELS[nation]}`,
        amountAnnual: tax.tax,
        amountPerPeriod: taxPerPeriod,
        kind: "tax",
        note: `Cumulative across the tax year on taxable income of £${tax.taxableIncome.toLocaleString("en-GB")} (Personal Allowance £${tax.allowance.toLocaleString("en-GB")}).`,
      },
      {
        label: "National Insurance — Class 1, Category A (8% / 2%)",
        amountAnnual: niAnnualTotal,
        amountPerPeriod: niPerPeriod,
        kind: "tax",
        note: "Per pay period, not cumulative: 8% above the Primary Threshold (£1,048/month) up to the Upper Earnings Limit (£4,189/month), 2% above.",
      },
    ];
    if (loan.total > 0) {
      lines.push({
        label: "Student loan repayment",
        amountAnnual: loan.total,
        amountPerPeriod: loanPerPeriod,
        kind: "deduction",
        note: `${loanPlan === "none" ? "" : `${loanPlan.replace("plan-", "Plan ")}: `}9% of income above the plan threshold${input.postgraduateLoan ? ", plus Postgraduate Loan 6% above £21,000" : ""}. HMRC works this out per pay period and rounds down to whole pounds, so a payslip can differ by a few pounds.`,
      });
    }
    if (pension && pension.grossContribution > 0) {
      lines.push({
        label: `Workplace pension — ${input.pensionArrangement ?? "relief-at-source"}`,
        amountAnnual: pension.employeeCost,
        amountPerPeriod: pensionCostPerPeriod,
        kind: "deduction",
        note: `Gross contribution £${pension.grossContribution.toLocaleString("en-GB")} a year (${pensionPercent}% of qualifying earnings £6,240–£50,270)${(input.pensionArrangement ?? "relief-at-source") === "relief-at-source" ? "; you pay 80% from net pay and the scheme adds basic-rate relief." : "."}`,
      });
    }

    const netAnnual = roundToCents(input.annualGross - tax.tax - niAnnualTotal - loan.total - (pension?.employeeCost ?? 0));
    const netPerPeriod = roundToCents(netAnnual / periods);

    const niMarginal = niMarginalRate(niableAnnual / periods, input.frequency);
    const loanMarginal =
      (loanPlan !== "none" && input.annualGross > STUDENT_LOAN_PLANS[loanPlan].threshold ? 0.09 : 0) +
      (input.postgraduateLoan && input.annualGross > POSTGRADUATE_LOAN_THRESHOLD ? 0.06 : 0);
    const marginal = Math.round((tax.marginal + niMarginal + loanMarginal) * 10000) / 10000;

    const warnings: string[] = [];
    if (tax.allowance < parsedCode.allowance) {
      warnings.push(`Your Personal Allowance is reduced from £${parsedCode.allowance.toLocaleString("en-GB")} to £${tax.allowance.toLocaleString("en-GB")} by the taper (£1 lost for every £2 of income over £100,000). It reaches £0 at £125,140.`);
    }
    if (parsedCode.prefixNation === "scotland" && nation !== "scotland") {
      warnings.push(`Your tax code starts with S, which means Scotland, but the nation selected is ${GB_NATION_LABELS[nation]}. Check the nation or the code — the S prefix and the Scottish bands go together.`);
    }
    if (parsedCode.prefixNation !== "scotland" && nation === "scotland") {
      warnings.push("Your tax code has no S prefix, but Scotland is selected. Scottish taxpayers normally have an S tax code (for example S1257L) — check the code on your payslip.");
    }
    if (pensionPercent > 0 && pension && pension.grossContribution === 0) {
      warnings.push("Pension is enabled, but your pay is below the £6,240 qualifying-earnings lower limit, so the contribution is £0.");
    }
    if (loan.total > 0) {
      warnings.push("Student loan repayment on a real payslip is worked out per pay period against the period threshold and rounded down to whole pounds — this annual figure can differ by a few pounds.");
    }

    const assumptions: string[] = [
      `Tax year 2026/27 (6 April 2026 – 5 April 2027); nation: ${GB_NATION_LABELS[nation]}; tax code: ${parsedCode.raw}; pay frequency: ${input.frequency} (${periods} periods).`,
      "Income Tax is cumulative across the tax year; National Insurance (Class 1, Category A) is calculated per pay period and is not cumulative.",
      `Personal Allowance £${parsedCode.allowance.toLocaleString("en-GB")}${tax.allowance < parsedCode.allowance ? `, tapered to £${tax.allowance.toLocaleString("en-GB")}` : ""}; ${nation === "scotland" ? "Scottish bands 19% / 20% / 21% / 42% / 45% / 48%." : "rUK bands 20% / 40% / 45% (Wales and Northern Ireland use the same rates as England in 2026/27)."}`,
      "National Insurance: 8% above the Primary Threshold up to the Upper Earnings Limit, 2% above; earnings below the Primary Threshold pay no NI.",
      "Single employer, single job, same pay every period, full tax year; no other income, no benefits in kind.",
    ];
    if (pension && pension.grossContribution > 0) {
      assumptions.push(
        `Workplace pension ${pensionPercent}% of qualifying earnings (£6,240–£50,270): gross contribution £${pension.grossContribution.toLocaleString("en-GB")} a year, ${input.pensionArrangement ?? "relief-at-source"}${(input.pensionArrangement ?? "relief-at-source") === "relief-at-source" ? " — basic-rate relief only; higher-rate taxpayers claim the extra relief through Self Assessment, which is not modelled here" : ""}.`,
      );
    }
    if (loan.total > 0) {
      assumptions.push(`Student loan: 9% of income above the plan threshold${input.postgraduateLoan ? ", plus Postgraduate Loan 6% above £21,000" : ""}. Repayment does not reduce taxable income or NI.`);
    }

    return {
      country: "GB",
      jurisdiction: `GB-${nation === "scotland" ? "SCT" : nation === "wales" ? "WLS" : nation === "northern-ireland" ? "NIR" : "ENG"}`,
      taxYear: GB_2026_TAX_YEAR,
      currency: "GBP",
      grossAnnual: input.annualGross,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: tax.tax,
      annualWithholding: tax.tax,
      marginalRate: marginal,
      effectiveRate: input.annualGross > 0 ? roundToCents((tax.tax + niAnnualTotal) / input.annualGross) : 0,
      ssCapPaycheck: null,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: GB_2026_DATASET_VERSION,
      verifiedAt: GB_2026_VERIFIED_AT,
      sources: GB_2026_SOURCES,
      assumptions,
      exclusions: [
        "Benefits in kind (company car, private medical insurance, etc.) and salary sacrifice other than the pension amount above.",
        "Other National Insurance categories (B, J, M, H, V, C …) — Category A only. Directors' NI is calculated annually, not per period.",
        "Statutory payments (Statutory Sick Pay, Statutory Maternity Pay, etc.) and tax credits.",
        "Employer National Insurance (15% above the £5,000 secondary threshold) — an employer cost, never deducted from take-home pay.",
        "Overtime is contractual in the UK — there is no statutory 1.5×. Overtime pay is ordinary pay for tax and NI; use the overtime helper with your contract multiplier.",
        "Student loan: the per-period rounding difference noted above (a few pounds).",
      ],
      warnings,
      // The shared `state` slot carries the nation's Income Tax for GB
      // (there is no separate devolved tax beyond the bands).
      state: {
        code: nation === "scotland" ? "SCT" : nation === "wales" ? "WLS" : nation === "northern-ireland" ? "NIR" : "ENG",
        name: `United Kingdom — ${GB_NATION_LABELS[nation]}`,
        status: "implemented",
        stateTaxAnnual: tax.tax,
        stateTaxPerPeriod: taxPerPeriod,
      },
    };
  },
};

// ------------------------------------------------------------ IE adapter ---

export const ieAdapter: CountryAdapter = {
  info: countryInfo("IE"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== IE_2026_TAX_YEAR) {
      throw new Error(`Ireland engine supports calendar year ${IE_2026_TAX_YEAR} only (requested ${input.taxYear}).`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency === "semimonthly") {
      throw new Error("Twice-a-month (semimonthly) pay is not an Irish pay frequency — use weekly, fortnightly, 4-weekly or monthly.");
    }
    const circumstance: IeCircumstance = input.ieCircumstance ?? "single";
    const lowerEarnerAnnual = input.ieLowerEarnerAnnual ?? 0;
    const grossPerPeriod = roundToCents(input.annualGross / periods);

    // (1) Income Tax — cumulative, annual. Credits from the tax bill.
    const tax = incomeTaxAnnualIE({
      grossAnnual: input.annualGross,
      circumstance,
      lowerEarnerAnnual,
    });

    // (2) USC — annual, on gross pay; exempt in full at €13,000 or less.
    const usc = uscAnnual(input.annualGross);

    // (3) PRSI — per pay period, split-year rate, blended for a full
    // year at even pay. A real payslip charges 4.2% Jan–Sep and 4.35%
    // Oct–Dec; the per-period figure below is the annual average.
    const prsi = prsiAnnual({ grossAnnual: input.annualGross, frequency: input.frequency });

    // Employer PRSI — a cost on top of pay, never deducted.
    const employerPrsi = employerPrsiAnnual({ grossAnnual: input.annualGross, frequency: input.frequency });

    // MyFutureFund — optional toggle, employee share from NET pay, no
    // tax relief. Never modelled as a normal pension contribution.
    const myFutureFundOn = input.ieMyFutureFund ?? false;
    const mff = myFutureFundOn ? myFutureFundAnnual(input.annualGross) : null;

    const taxPerPeriod = roundToCents(tax.tax / periods);
    const uscPerPeriod = roundToCents(usc.usc / periods);
    const mffPerPeriod = mff ? roundToCents(mff.employee / periods) : 0;

    const lines: PaycheckLineItem[] = [
      { label: "Gross pay", amountAnnual: input.annualGross, amountPerPeriod: grossPerPeriod, kind: "gross" },
      {
        label: `Income Tax (PAYE) — ${IE_CIRCUMSTANCE_LABELS[circumstance]}`,
        amountAnnual: tax.tax,
        amountPerPeriod: taxPerPeriod,
        kind: "tax",
        note: `20% to the standard rate cut-off point (€${tax.srcop.toLocaleString("en-IE")}) and 40% above, less tax credits of €${tax.credits.toLocaleString("en-IE")}. Credits reduce the tax bill only — never below €0, never USC or PRSI.`,
      },
      {
        label: "Universal Social Charge (USC)",
        amountAnnual: usc.usc,
        amountPerPeriod: uscPerPeriod,
        kind: "tax",
        note: usc.exempt
          ? "No USC: total income of €13,000 or less is exempt in full."
          : "Charged on gross pay (0.5% / 2% / 3% / 8%) with no credits. Standard rates — the reduced rates for medical-card holders and people aged 70+ are not modelled.",
      },
      {
        label: "PRSI — Class A (employee)",
        amountAnnual: prsi.prsi,
        amountPerPeriod: prsi.perPeriodAverage,
        kind: "tax",
        note: prsi.belowThreshold
          ? "No employee PRSI: pay in each period is at or below the €352/week threshold."
          : `Blended 4.2375% for the year (4.2% Jan–Sep, 4.35% Oct–Dec): €${prsi.perPeriodJanSep.toFixed(2)} per period Jan–Sep, €${prsi.perPeriodOctDec.toFixed(2)} Oct–Dec.`,
      },
    ];
    if (mff && mff.employee > 0) {
      lines.push({
        label: "MyFutureFund — employee contribution (1.5%)",
        amountAnnual: mff.employee,
        amountPerPeriod: mffPerPeriod,
        kind: "deduction",
        note: `Deducted from net pay after tax, with NO income-tax relief (the State top-up replaces relief). Employer pays €${mff.employer.toLocaleString("en-IE")} and the State adds €${mff.stateTopUp.toLocaleString("en-IE")}.`,
      });
    }
    lines.push({
      label: "Employer PRSI — Class A (employer cost)",
      amountAnnual: employerPrsi,
      amountPerPeriod: roundToCents(employerPrsi / periods),
      kind: "info",
      note: "Paid by your employer on top of your pay — never deducted from take-home pay. 9.0% / 11.25% Jan–Sep and 9.15% / 11.40% Oct–Dec, split at €552/week.",
    });

    const netAnnual = roundToCents(input.annualGross - tax.tax - usc.usc - prsi.prsi - (mff?.employee ?? 0));
    const netPerPeriod = roundToCents(netAnnual / periods);

    // Marginal rate on the next euro: Income Tax + USC + PRSI at the
    // forward-looking (Oct–Dec) PRSI rate. For €60,000 married one
    // income that is 40% + 3% + 4.35% = 47.35%.
    const marginal = Math.round((tax.marginal + usc.marginal + prsiMarginalRate(grossPerPeriod, input.frequency)) * 10000) / 10000;

    const warnings: string[] = [];
    if (prsi.inTaperBand) {
      warnings.push("Your pay falls in the PRSI tapered-credit band (weekly €352.01–€424, or the fortnightly/monthly equivalent). A tapered PRSI credit of up to €12/week applies there, but its full formula was not verified — it is NOT applied here, so this result overstates your PRSI by up to €12/week. Cross-check against Revenue's records before relying on it.");
    }
    if (circumstance === "single-parent") {
      warnings.push("The Single Person Child Carer Credit (€1,900) is not included in this version — only the higher standard rate cut-off point (€48,000) is applied. If you qualify for that credit, your tax will be up to €1,900 lower.");
    }
    if (circumstance === "married-two" && lowerEarnerAnnual <= 0) {
      warnings.push("Two incomes are selected, but no lower earner's income was entered — the standard rate cut-off point increase (up to €35,000) and the second Employee Tax Credit are not applied. Enter the lower earner's annual pay for a complete result.");
    }
    if (myFutureFundOn && input.annualGross <= IE_MYFUTUREFUND_MIN_EARNINGS) {
      warnings.push("MyFutureFund auto-enrolment applies to employees earning over €20,000 a year — at this salary you would not be automatically enrolled. The 1.5% shown is what the toggle applies, not an enrolment requirement.");
    }
    if (myFutureFundOn && input.annualGross > IE_MYFUTUREFUND_EARNINGS_CAP) {
      warnings.push("MyFutureFund: employer and State contributions are capped at €80,000 earnings. The employee share is charged here on full gross pay — the NAERSA summary used does not state an employee cap, so confirm it in the NAERSA contributions document for salaries over €80,000 before relying on the employee figure.");
    }
    const assumptions: string[] = [
      `Calendar year 2026 (1 January – 31 December); circumstance: ${IE_CIRCUMSTANCE_LABELS[circumstance]}; pay frequency: ${input.frequency} (${periods} periods).`,
      `Income Tax: 20% to the standard rate cut-off point (€${tax.srcop.toLocaleString("en-IE")}${tax.srcopIncrease > 0 ? `, including a €${tax.srcopIncrease.toLocaleString("en-IE")} two-income increase` : ""}), 40% above, less tax credits of €${tax.credits.toLocaleString("en-IE")}. There is no tax-free allowance in Ireland — credits are subtracted from the tax bill.`,
      "USC is charged on gross pay at the standard rates (0.5% / 2% / 3% / 8%), with no credits; income of €13,000 or less is exempt in full.",
      "PRSI (Class A) is assessed per pay period: no employee PRSI at or below €352/week (€1,525/month); above that, 4.2% Jan–Sep 2026 and 4.35% Oct–Dec 2026 (blended 4.2375% for a full year at even pay). The per-period PRSI shown is the annual average.",
      "Single employer, single job, same pay every period, full year; no other income, no benefits in kind. USC and PRSI are calculated on this earner's pay only — a spouse's USC and PRSI are separate.",
    ];
    if (mff && mff.employee > 0) {
      assumptions.push(`MyFutureFund (optional toggle): employee 1.5% of gross pay (€${mff.employee.toLocaleString("en-IE")} a year) deducted from net pay with no income-tax relief; employer 1.5% (€${mff.employer.toLocaleString("en-IE")}, capped at €80,000 earnings) and State top-up 0.5% (€${mff.stateTopUp.toLocaleString("en-IE")}).`);
    }

    return {
      country: "IE",
      jurisdiction: "IE",
      taxYear: IE_2026_TAX_YEAR,
      currency: "EUR",
      grossAnnual: input.annualGross,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: tax.tax,
      annualWithholding: tax.tax,
      marginalRate: marginal,
      effectiveRate: input.annualGross > 0 ? roundToCents((tax.tax + usc.usc + prsi.prsi) / input.annualGross) : 0,
      ssCapPaycheck: null,
      prsiBlendedRate: prsi.belowThreshold ? 0 : IE_PRSI_BLENDED_RATE,
      prsiTaperBand: prsi.inTaperBand,
      myFutureFundAnnual: mff?.employee ?? 0,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: IE_2026_DATASET_VERSION,
      verifiedAt: IE_2026_VERIFIED_AT,
      sources: IE_2026_SOURCES,
      assumptions,
      exclusions: [
        "USC reduced rates for medical-card holders and people aged 70+ — standard USC rates are applied to everyone.",
        "The PRSI tapered credit (up to €12/week in the €352.01–€424/week band) — not applied; see the warning above.",
        "Single Person Child Carer Credit (€1,900), Home Carer Tax Credit, Rent Tax Credit and other credits — only the Personal and Employee Tax Credits are included.",
        "Normal pension contributions (tax relief at the marginal rate, age-related % limits, €115,000 earnings cap) — a separate later feature; MyFutureFund is the only pension modelled here.",
        "Benefits in kind, statutory payments, emergency tax (40% with no credits for a new employee not registered with Revenue — a common payslip discrepancy, not a normal result).",
        "Employer PRSI — shown as an employer cost above, never deducted from take-home pay.",
        "Overtime is contractual in Ireland — there is no statutory 1.5×. Overtime pay is ordinary pay for Income Tax, USC and PRSI; use the overtime helper with your contract multiplier and Sunday rate.",
      ],
      warnings,
      state: { code: null, name: "Ireland", status: "federal-only", stateTaxAnnual: 0, stateTaxPerPeriod: 0 },
    };
  },
};

// ------------------------------------------------------------ AU adapter ---

export const auAdapter: CountryAdapter = {
  info: countryInfo("AU"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== AU_2026_TAX_YEAR) {
      throw new Error(
        `Australia engine supports financial year 2025–26 (taxYear ${AU_2026_TAX_YEAR}, 1 July 2025 – 30 June 2026) only (requested ${input.taxYear}). The 2026–27 rates are verified in the dataset but no 2026–27 mode is offered yet — the ATO had not published the 2026–27 Medicare low-income thresholds at verification time.`,
      );
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const residency: AuResidency = input.auResidency ?? "resident";
    if (residency === "working-holiday") {
      throw new Error(
        "Working-holiday makers have a separate tax schedule (15% on the first $45,000, then resident rates) that is not implemented. No estimate is shown rather than applying resident or foreign-resident rates to them.",
      );
    }
    const resident = residency === "resident";
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency === "semimonthly" || input.frequency === "four-weekly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not an Australian pay frequency — use weekly, fortnightly or monthly. Semimonthly pay is rare in Australia and 4-weekly pay is not offered.`,
      );
    }
    const grossPerPeriod = roundToCents(input.annualGross / periods);
    const sacrifice = input.auSalarySacrificeAnnual ?? 0;
    if (sacrifice < 0 || sacrifice > input.annualGross) {
      throw new Error("Salary sacrifice must be between $0 and your annual gross salary.");
    }

    // (1) Income tax on taxable income (gross less salary sacrifice).
    const tax = incomeTaxAnnualAU({
      grossAnnual: input.annualGross,
      deductionsAnnual: sacrifice,
      resident,
      financialYear: "2025-26",
    });
    // (2) LITO — residents only, automatic, non-refundable.
    const lito = litoAnnual(tax.taxableIncome, resident);
    const taxAfterLito = Math.max(0, roundToCents(tax.taxBeforeOffsets - lito));
    // (3) Medicare levy on taxable income (residents only; shade-in).
    const medicare = medicareLevyAnnual({
      taxableIncome: tax.taxableIncome,
      resident,
      household: input.auMedicareHousehold ?? "single",
      children: input.auMedicareChildren ?? 0,
    });
    // (4) HELP — on repayment income. Salary-sacrificed super is a
    // reportable super contribution, so it counts back: repayment
    // income = taxable income + sacrificed pay.
    const repaymentIncome = roundToCents(tax.taxableIncome + sacrifice);
    const help = helpAnnual({ repaymentIncome, hasHelpDebt: input.auHasHelpDebt ?? false, financialYear: "2025-26" });
    // Super Guarantee — employer-paid, display-only, on ordinary time
    // earnings (the gross salary here), capped at $250,000.
    const superAnnual = superGuaranteeAnnual(input.annualGross);

    const taxPerPeriod = roundToCents(taxAfterLito / periods);
    const medicarePerPeriod = roundToCents(medicare.levy / periods);
    const helpPerPeriod = roundToCents(help.repayment / periods);
    const sacrificePerPeriod = roundToCents(sacrifice / periods);

    const lines: PaycheckLineItem[] = [
      { label: "Gross pay", amountAnnual: input.annualGross, amountPerPeriod: grossPerPeriod, kind: "gross" },
      {
        label: "Income tax",
        amountAnnual: taxAfterLito,
        amountPerPeriod: taxPerPeriod,
        kind: "tax",
        note: resident
          ? `Annual liability on taxable income of $${tax.taxableIncome.toLocaleString("en-AU")} — 16% / 30% / 37% / 45% above the $18,200 tax-free threshold${lito > 0 ? `, less the Low Income Tax Offset of $${lito.toLocaleString("en-AU")}` : ""}.`
          : "Foreign resident: 30% from the first dollar — no tax-free threshold, no Low Income Tax Offset, no Medicare levy.",
      },
      {
        label: "Medicare levy (2%)",
        amountAnnual: medicare.levy,
        amountPerPeriod: medicarePerPeriod,
        kind: "tax",
        note: !resident
          ? "Foreign residents pay no Medicare levy."
          : medicare.inShadeIn
            ? `Shade-in: your taxable income is between the lower ($${AU_MEDICARE_SINGLE_LOWER.toLocaleString("en-AU")}) and upper ($${AU_MEDICARE_SINGLE_UPPER.toLocaleString("en-AU")}) thresholds, so the levy is the smaller of 2% of income and 10% of income above the lower threshold.`
            : "2% of taxable income. The Medicare Levy Surcharge (1%–1.5% without appropriate private hospital cover) is NOT included — see the limitations.",
      },
    ];
    if (help.repayment > 0) {
      lines.push({
        label: "HELP / HECS repayment",
        amountAnnual: help.repayment,
        amountPerPeriod: helpPerPeriod,
        kind: "deduction",
        note: `New marginal system (2025–26): 15% of repayment income above $67,000 — NOT 15% of your whole income. Repayment income $${repaymentIncome.toLocaleString("en-AU")} (taxable income plus any salary sacrifice, which counts back as a reportable super contribution).`,
      });
    }
    if (sacrifice > 0) {
      lines.push({
        label: "Salary sacrifice into super",
        amountAnnual: sacrifice,
        amountPerPeriod: sacrificePerPeriod,
        kind: "deduction",
        note: "Goes into your super fund instead of your bank account — it is not lost, and it reduces your taxable income (and Medicare levy). It counts back towards HELP repayment income.",
      });
    }
    lines.push({
      label: "Employer Super Guarantee (12%, display only)",
      amountAnnual: superAnnual,
      amountPerPeriod: roundToCents(superAnnual / periods),
      kind: "info",
      note: "Paid by your employer on top of your pay into your super fund — never deducted from take-home pay. Generally not paid on overtime.",
    });

    // Per-pay figures are the annual liability divided by the periods.
    // With no YTD the per-period net is the annual net divided by the
    // periods (exact, no rounding drift).
    const netAnnual = roundToCents(input.annualGross - taxAfterLito - medicare.levy - help.repayment - sacrifice);
    const netPerPeriod = roundToCents(netAnnual / periods);

    const marginal = Math.round((tax.marginal + medicare.marginal + help.marginal) * 10000) / 10000;

    const warnings: string[] = [
      "Per-pay figures are the annual tax liability divided by the pay periods — they are NOT your employer's PAYG withholding. Your employer withholds using the ATO PAYG tax tables each payday; the annual return reconciles the difference. Cross-check against your payslip or the ATO's Tax Withheld Calculator.",
    ];
    if (medicare.inShadeIn || (resident && tax.taxableIncome > 20000 && tax.taxableIncome < 40000)) {
      warnings.push(
        "Medicare levy thresholds are disputed: a secondary source (WealthWorks, citing the Treasury Laws Amendment (Delivering an Efficient and Trusted Tax System) Act 2026) claims the 2025–26 single thresholds rose to $29,033 / $49,383, but the ATO page read on 2026-12-10 still shows $28,011 / $35,013. This engine uses the ATO figures — re-check the ATO before relying on a result near the thresholds.",
      );
    }
    if (resident && (input.auMedicareHousehold === "single-sapto" || input.auMedicareHousehold === "family-sapto")) {
      warnings.push("The SAPTO Medicare thresholds are applied, but the Seniors and Pensioners Tax Offset itself (which reduces income tax) is not modelled — a retiree's income tax will be overstated here.");
    }
    if (sacrifice > 0) {
      warnings.push("Salary sacrifice is modelled only as a reduction in taxable income. Concessional contribution caps ($30,000 a year, plus any unused carry-forward) are not checked — exceeding the cap can attract extra tax.");
    }
    if (!resident) {
      warnings.push("Working-holiday makers are NOT covered by the foreign-resident rates used here — they have a separate schedule (15% on the first $45,000). If you are on a working-holiday visa, do not rely on this result.");
    }

    const assumptions: string[] = [
      `Financial year 2025–26 (1 July 2025 – 30 June 2026); residency: ${resident ? "Australian resident for tax purposes" : "foreign resident"}; pay frequency: ${input.frequency} (${periods} periods). Fortnightly is the most common Australian pay frequency.`,
      "Income tax is the ANNUAL liability: resident rates nil to $18,200, 16% to $45,000, 30% to $135,000, 37% to $190,000, 45% above; foreign residents 30% from the first dollar.",
      `Low Income Tax Offset (residents only): $700 up to $37,500, tapering to $325 at $45,000 and $0 at $66,667.`,
      "Medicare levy 2% of taxable income, with the shade-in for low incomes (the smaller of 2% of income and 10% of income above the lower threshold).",
      "HELP/HECS (only if a debt is declared): the NEW marginal system from 2025–26 — nothing up to $67,000 of repayment income, then 15% of the income above $67,000. The old whole-income system (threshold $54,435) is not used.",
      "Superannuation Guarantee 12% of ordinary time earnings, maximum base $250,000 a year — employer-paid, shown for information only.",
      "Single employer, single job, same pay every period, full financial year; no other income, no deductions beyond the salary sacrifice entered above.",
    ];

    return {
      country: "AU",
      jurisdiction: "AU",
      taxYear: AU_2026_TAX_YEAR,
      currency: "AUD",
      grossAnnual: input.annualGross,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: taxAfterLito,
      annualWithholding: taxAfterLito,
      marginalRate: marginal,
      effectiveRate: input.annualGross > 0 ? roundToCents((taxAfterLito + medicare.levy + help.repayment) / input.annualGross) : 0,
      ssCapPaycheck: null,
      superGuaranteeAnnual: superAnnual,
      helpAnnual: help.repayment,
      medicareLevyAnnual: medicare.levy,
      medicareShadeIn: medicare.inShadeIn,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: AU_2026_DATASET_VERSION,
      verifiedAt: AU_2026_VERIFIED_AT,
      sources: AU_2026_SOURCES,
      assumptions,
      exclusions: [
        "PAYG withholding — per-pay figures are annual-liability estimates, not the ATO withholding tables. Your payslip will differ.",
        "Medicare Levy Surcharge (1%–1.5% without appropriate private hospital cover) — not included.",
        "The Seniors and Pensioners Tax Offset (income-tax offset) — only the SAPTO Medicare thresholds are applied.",
        "Salary-sacrifice concessional cap checks, Division 293 tax (extra 15% on concessional contributions for income over $250,000), and reportable fringe benefits.",
        "State/territory payroll tax — an employer tax, never deducted from take-home pay. Australia has no state income tax on wages.",
        "Overtime is award-based — there is no single statutory overtime rate. Overtime pay is ordinary income for tax, Medicare and HELP; use the overtime helper with your award pattern.",
        "Working-holiday maker rates — a separate schedule, not modelled.",
      ],
      warnings,
      state: { code: null, name: "Australia — no state income tax", status: "no-income-tax", stateTaxAnnual: 0, stateTaxPerPeriod: 0 },
    };
  },
};

function perPeriodFn(annual: number, frequency: Frequency): number {
  return perPeriod(annual, frequency);
}

function resolveUSState(code: string | null): PaycheckResult["state"] {
  if (!code) return { code: null, name: "United States (federal only)", status: "federal-only", stateTaxAnnual: 0, stateTaxPerPeriod: 0 };
  if (US_NO_INCOME_TAX_STATES[code]) {
    return { code, name: US_NO_INCOME_TAX_STATES[code], status: "no-income-tax", stateTaxAnnual: 0, stateTaxPerPeriod: 0 };
  }
  const name = US_STATE_NAMES[code];
  if (!name) return { code, name: code, status: "not-implemented", stateTaxAnnual: 0, stateTaxPerPeriod: 0 };
  return { code, name, status: "not-implemented", stateTaxAnnual: 0, stateTaxPerPeriod: 0 };
}

/** Route an input to its country adapter. Unimplemented countries throw instead of fabricating a result. */
export function calculatePaycheck(input: PaycheckInput): PaycheckResult {
  const info = countryInfo(input.countryCode);
  if (info.status !== "implemented") {
    throw new Error(
      `${info.name} (${info.code}) is not implemented yet — research is complete (${info.researchFile}) but the calculation engine is pending. No estimate is shown rather than a fabricated one.`,
    );
  }
  if (input.countryCode === "US") return usAdapter.calculatePaycheck(input);
  if (input.countryCode === "CA") return caAdapter.calculatePaycheck(input);
  if (input.countryCode === "GB") return gbAdapter.calculatePaycheck(input);
  if (input.countryCode === "IE") return ieAdapter.calculatePaycheck(input);
  if (input.countryCode === "AU") return auAdapter.calculatePaycheck(input);
  throw new Error(`No adapter for ${input.countryCode}.`);
}

/** Gross-pay helpers (refactored from the original src/lib/pay.ts). */
export function grossPay(annual: number, frequency: Frequency) {
  if (!Number.isFinite(annual) || annual < 0) throw new Error("Enter a valid non-negative amount.");
  const count = PERIODS_PER_YEAR[frequency];
  return { perPaycheck: roundToCents(annual / count), monthly: roundToCents(annual / 12), periods: count };
}
