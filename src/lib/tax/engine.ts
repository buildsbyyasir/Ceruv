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
 * See the registry below: each country is implemented as a separate adapter — US (2026),
 * Canada (2026, federal + Ontario), United Kingdom (2026/27),
 * Ireland (2026), Australia (2025–26), Singapore (YA2026),
 * Germany (2026), France (2026), the Netherlands (2026), Italy (2026),
 * Spain (2026), India (FY 2025–26), Japan (2026), Brazil (2026) and
 * Mexico (2026). Research files live in
 * ~/workspace/ceruv/research/countries/.
 */

import { formatJPY, roundToCents, perPeriod, PERIODS_PER_YEAR, FREQUENCY_LABELS, type Frequency } from "../money";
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
import {
  SG_2026_DATASET_VERSION, SG_2026_SOURCES, SG_2026_TAX_YEAR, SG_2026_TAX_YEAR_LABEL, SG_2026_VERIFIED_AT,
  cpfAnnual, incomeTaxAnnualSG,
  type SgCpfStatus, type SgResidency,
} from "./sg-2026";
import {
  DE_2026_DATASET_VERSION, DE_2026_SOURCES, DE_2026_TAX_YEAR, DE_2026_VERIFIED_AT,
  DE_BBG_KV_PV_ANNUAL, DE_BBG_RV_AV_ANNUAL, DE_JAEG_ANNUAL,
  DE_SOLI_FREIGRENZE_SINGLE, DE_SOLI_FREIGRENZE_SPLITTING,
  DE_STEUERKLASSE_LABELS, DE_ZUSATZBEITRAG_AVERAGE,
  churchTaxAnnual, isMinijob, lohnsteuerAnnual,
  socialInsuranceAnnual, soliAnnual,
  type DeChurchLand, type DeSteuerklasse,
} from "./de-2026";
import {
  FR_2026_DATASET_VERSION, FR_2026_SOURCES, FR_2026_TAX_YEAR, FR_2026_VERIFIED_AT,
  FR_ABATTEMENT_MAX, FR_ABATTEMENT_MIN, FR_ABATTEMENT_RATE,
  FR_AGIRC_ARRCO_T1_RATE, FR_AGIRC_ARRCO_T2_RATE,
  FR_APEC_RATE, FR_CEG_T1_RATE, FR_CEG_T2_RATE, FR_CET_RATE,
  FR_CRDS_RATE, FR_CSG_BASE_RATE, FR_CSG_RATE,
  FR_OT_EXEMPTION_CAP, FR_PMASS_MONTHLY,
  FR_HOUSEHOLD_LABELS,
  employeeContributionsMonthly, incomeTaxAnnualFR,
  overtimePayFR, pasDefaultRate, smicMonthlyBrut, smicPeriodLabel,
  type FrHousehold,
} from "./fr-2026";
import {
  NL_2026_DATASET_VERSION, NL_2026_SOURCES, NL_2026_TAX_YEAR, NL_2026_VERIFIED_AT,
  NL_BRACKET_1_LIMIT, NL_BRACKET_2_LIMIT,
  NL_VAKANTIEGELD_CEILING_MONTHLY,
  NL_ZVW_CAP_ANNUAL,
  employerZvwAnnual, incomeTaxAnnualNL,
  overtimePayNL, ruling30TaxableWage,
  vakantiegeldAnnual, vakantiegeldInsideAnnual,
  type NlAowStatus,
} from "./nl-2026";
import {
  IT_2026_DATASET_VERSION, IT_2026_SOURCES, IT_2026_TAX_YEAR, IT_2026_VERIFIED_AT,
  IT_CUNEO_SOMMA_BAND_1_LIMIT, IT_CUNEO_SOMMA_BAND_2_LIMIT,
  IT_DETRAZIONE_PLUS_65_MAX, IT_DETRAZIONE_PLUS_65_MIN,
  IT_HIGH_INCOME_DETRAZIONE_WARNING, IT_INPS_RATES,
  IT_MILANO_COMUNALE_EXEMPTION, IT_MILANO_COMUNALE_RATE,
  IT_REGION_LABELS, IT_SURTAX_LIMIT_2,
  childrenDetrazioneAnnual, cuneoFiscaleAnnual, detrazioneLavoroDipendente,
  inpsAnnual, irpefLordaAnnual, municipalSurchargeAnnual,
  overtimePayIT, regionalMarginalRate, regionalSurchargeAnnual, tfrAccruedAnnual,
  trattamentoIntegrativoAnnual,
  type ItInpsVariant, type ItMunicipality, type ItRegion,
} from "./it-2026";
import {
  ES_2026_DATASET_VERSION, ES_2026_SOURCES, ES_2026_TAX_YEAR, ES_2026_VERIFIED_AT,
  ES_CCAA_LABELS, ES_DA61_END, ES_DA61_GROSS_LIMIT, ES_DA61_MAX, ES_OTROS_GASTOS, ES_SMI_ANNUAL, ES_SS_MAX_BASE_ANNUAL,
  irpfAnnual, overtimePayES,
  ssEmployeeAnnual, withholdingAnnual,
  type EsAgeBand, type EsCcaa, type EsContractType,
} from "./es-2026";
import {
  IN_2026_DATASET_VERSION, IN_2026_SOURCES, IN_2026_TAX_YEAR, IN_2026_VERIFIED_AT,
  IN_EPF_CEILING_2026, IN_PT_STATE_LABELS,
  epfEmployeeAnnual, esiEmployeeAnnual, hraExemptAnnual,
  incomeTaxAnnualIN, overtimePayIN, professionalTaxAnnual,
  type InAgeBand, type InPtGender, type InPtState, type InRegime,
} from "./in-2026";
import {
  JP_2026_DATASET_VERSION, JP_2026_SOURCES, JP_2026_TAX_YEAR, JP_2026_VERIFIED_AT,
  JP_HEALTH_RATES, JP_NONRESIDENT_RATE, JP_PREFECTURE_LABELS,
  incomeTaxAnnualJP, nonResidentTaxAnnualJP, overtimePayJP,
  residentTaxAnnualJP, socialInsuranceAnnualJP,
  type JpIncomeTaxResult, type JpPrefecture, type JpResidentTaxResult,
} from "./jp-2026";
import {
  BR_2026_DATASET_VERSION, BR_2026_SOURCES, BR_2026_TAX_YEAR, BR_2026_VERIFIED_AT,
  BR_FGTS_RATE, BR_INSS_CEILING, BR_MINIMUM_WAGE_MONTHLY, BR_REDUCTION_END,
  brHourlyDivisor, inssMonthly, irrfMonthly, overtimePayBR, thirteenthBR, vacationBR,
} from "./br-2026";
import {
  MX_2026_DATASET_VERSION, MX_2026_SOURCES, MX_2026_TAX_YEAR, MX_2026_VERIFIED_AT,
  MX_AGUINALDO_EXEMPT_2026, MX_IMSS_EMPLOYEE_BASE_RATE, MX_IMSS_EMPLOYEE_EXCESS_RATE,
  MX_OT_DOUBLE_CAP_WEEKLY,
  MX_OT_MAX_WEEKLY, MX_SUBSIDIO_LIMIT_MONTHLY, MX_ZONE_LABELS,
  aguinaldoMX, imssMonthly, isrAnnual, isrMonthly, isrQuincenal, isrWeekly,
  mxMinWageMonthly, mxUmaDaily, overtimePayMX, sbcDaily, subsidioForPeriod,
  type MxZone,
} from "./mx-2026";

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
  { code: "AU", name: "Australia", currency: "AUD", currencySymbol: "$", status: "implemented", researchFile: "research/countries/au-sg.md", taxYearLabel: "2025–26", note: "Annual-liability engine implemented and tested (au-2026.1): resident/foreign-resident rates, LITO, Medicare levy with shade-in, marginal HELP, Super Guarantee display-only. PAYG withholding is NOT implemented — per-pay figures are annual-liability estimates. Singapore is a separate adapter (sg-2026.1), also implemented." },
  { code: "SG", name: "Singapore", currency: "SGD", currencySymbol: "$", status: "implemented", researchFile: "research/countries/au-sg.md", taxYearLabel: "YA2026", note: "Implemented and tested (sg-2026.1): resident progressive rates on chargeable income, $80,000 relief cap, CPF 2026 rates with $8,000/month OW ceiling and $102,000 annual ceiling, non-resident 15%-or-resident-rates comparison, director's fees 24%. NO monthly withholding — tax is billed by IRAS the following year; the calculator shows 'in bank each month' and 'set aside for tax' separately. SDL not modelled." },
  { code: "DE", name: "Germany", currency: "EUR", currencySymbol: "€", status: "implemented", researchFile: "research/countries/eu-de-fr-nl-it-es.md", taxYearLabel: "2026", note: "Implemented and tested (de-2026.1): machine-PAP Lohnsteuer (Steuerklassen I–V), Soli with Freigrenze/Gleitzone, optional church tax (8%/9%), employee social insurance to the 2026 BBGs, Minijob throws, Midijob reduced bases (factor F 0.6619). Kl. VI not implemented; church-tax Kappung and PKV not modelled." },
  { code: "FR", name: "France", currency: "EUR", currencySymbol: "€", status: "implemented", researchFile: "research/countries/eu-de-fr-nl-it-es.md", taxYearLabel: "2026", note: "Implemented and tested (fr-2026.1): barème 2026 per part with quotient familial, plafonnement (€1,807 per demi-part, €4,262 parent isolé first child) and décote, 10% abattement, employee contributions (vieillesse, Agirc-Arrco + CEG + CET, APEC for cadres, CSG/CRDS), PAS personnalisé vs taux neutre (métropole grid from 1 May 2026), date-aware SMIC (3 steps in 2026), banded overtime (+25% 36–43 h, +50% from 44 h) with the €7,500 IR exemption. Alsace-Moselle surcharge, overtime contribution reduction (L241-17) and CDHR not modelled — see the methodology page." },
  { code: "NL", name: "Netherlands", currency: "EUR", currencySymbol: "€", status: "implemented", researchFile: "research/countries/eu-de-fr-nl-it-es.md", taxYearLabel: "2026", note: "Implemented and tested (nl-2026.1): Box 1 (35.75% / 37.56% / 49.50%) with the algemene heffingskorting and arbeidskorting phase-outs, vakantiegeld incl./excl. toggle (8%), optional 30% ruling (gated on the €48,013 / €36,497 thresholds), pension as an input only, AOW-age bracket 1 (17.85%), employer Zvw 6.10% as an info line. No Zvw 4.85% or WW/WIA employee deduction. AOW transition year not modelled — see the methodology page." },
  { code: "IT", name: "Italy", currency: "EUR", currencySymbol: "€", status: "implemented", researchFile: "research/countries/eu-de-fr-nl-it-es.md", taxYearLabel: "2026", note: "Implemented and tested (it-2026.1): IRPEF 23/33/43%, detrazione lavoro dipendente (art. 13 TUIR — the €690/€1,380 minimum attaches only to the ≤ €15,000 band, it does not floor the tapering bands), cuneo fiscale (somma esente + ulteriore detrazione), trattamento integrativo (not flat €100/month), INPS 9.19% + 1% IVS above €56,224 with the €122,295 massimale, regional surcharge (Lombardia, Lazio with the €28,000 cliff, Emilia-Romagna, Campania, Puglia, Toscana, four flat-1.23% regions) and Milano comunale 0.8% with the €23,000 exemption — both surtaxes withheld the following year, never presented as current-month deductions. 13th month included in the RAL; 14th month optional (CCNL-only); TFR accrued 6.91% display-only. Employer INPS rate, OT substitute tax and spouse/family detrazioni not modelled — see the methodology page." },
  { code: "ES", name: "Spain", currency: "EUR", currencySymbol: "€", status: "implemented", researchFile: "research/countries/eu-de-fr-nl-it-es.md", taxYearLabel: "2026", note: "Implemented and tested (es-2026.1): IRPF state scale + five verified CCAA scales (Andalucía, Cataluña, Galicia, Madrid, Comunitat Valenciana) with per-CCAA mínimos, art. 20 reduction, DA 61ª low-income deduction, employee Social Security 6.50% to the €5,101.20/month base + solidaridad, AEAT retención (art. 101, tipo truncated) vs annual liability, 14 pagas with no SS on the extra pays, SMI €17,094. Reference scale only for the other 10 CCAAs; País Vasco and Navarra (foral) excluded; CCAA deducciones not modelled — see the methodology page." },
  { code: "IN", name: "India", currency: "INR", currencySymbol: "₹", status: "implemented", researchFile: "research/countries/in-jp.md", taxYearLabel: "FY 2025–26 (AY 2026–27)", note: "Implemented and tested (in-2026.1): new regime (s.115BAC) + old regime with §87A rebate and marginal relief, surcharge with marginal relief, 4% cess, EPF 12% with the ₹25,000/month ceiling (S.O. 5109(E)) and capped/full toggle, ESI 0.75% with the ₹21,000 coverage ceiling, professional tax for five verified states, HRA exemption (Rule 2A), Factories Act 2× overtime. Tax Year 2026-27 uses the same slabs (Income-tax Act, 2025 s.202). Tamil Nadu professional tax and the EPF September 2026 split month are not modelled — see the methodology page." },
  { code: "JP", name: "Japan", currency: "JPY", currencySymbol: "¥", status: "implemented", researchFile: "research/countries/in-jp.md", taxYearLabel: "2026", note: "Implemented and tested (jp-2026.1): national income tax 5–45% + 2.1% reconstruction surtax (NTA No.2260 read directly), employment income deduction (min ¥740,000) and basic deduction (¥1,040,000 at total income ≤ ¥4.89M) for 2026–27, resident tax 10% on prior-year income with the statutory adjustment deduction and the first-year ¥0 rule, social insurance on actual pay (SMR grades approximated — see methodology), banded overtime (+25% / +50% beyond 60 h / +35% rest-day / +25% night), non-resident flat 20.42%. Five verified Kyōkai Kenpo prefectures + a custom rate; single, no dependents only." },
  { code: "BR", name: "Brazil", currency: "BRL", currencySymbol: "R$", status: "implemented", researchFile: "research/countries/br-mx.md", taxYearLabel: "2026", note: "Implemented and tested (br-2026.1): progressive INSS to the R$ 8,475.55 ceiling, monthly IRRF (base = gross − max(legal deductions, simplified R$ 607.20)) + the Lei 15.270/2025 reduction computed on the GROSS salary (verified on Receita's own published examples), FGTS 8% employer-only display-only, 13th salary with separate INSS/IRRF and the two instalments, vacation month (salary + 1/3), banded overtime (+50% / double Sundays & holidays / +20% night, DSR reflex) with the date-aware EC 141/2026 divisor (220 Jan–Nov, 210 Dec 2026)." },
  { code: "MX", name: "Mexico", currency: "MXN", currencySymbol: "$", status: "implemented", researchFile: "research/countries/br-mx.md", taxYearLabel: "2026", note: "Implemented and tested (mx-2026.1): per-period ISR tables transcribed row-for-row from the Anexo 8 PDF itself (monthly B-V, quincenal B-IV, weekly B-II) + the annual art. 152 table, subsidio para el empleo as a CLIFF at $11,492.66/month ($535.65 Feb–Dec, $536.21 January), employee IMSS 2.375% of the SBC + 0.40% above 3 UMA with the SBC cap at 25 UMA and the integration factor computed from aguinaldo/vacation/prima, minimum-wage exemption (general $9,582.47 / ZLFN $13,409.80 per month), 2026 LFT overtime bands (first 9 h/week double, next ≤4 h triple, hard stop 13 h), Sunday premium +25% and rest-day double pay, aguinaldo (min. 15 days) with the 30-UMA exemption ($3,519.30) taxed in the annual view, and the annual ISR vs withholding refund/payable. The subsidio DOF text and the IMSS table were not read on an official page in this build — see the methodology page." },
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
  /** Singapore: age in years — sets the Earned Income Relief ($1,000 / $6,000 / $8,000) and the CPF age band. Required for SG. */
  sgAge?: number;
  /** Singapore: tax residency. Defaults to "resident". Non-residents pay 15% flat or the resident rates, whichever is higher, with no personal reliefs. */
  sgResidency?: SgResidency;
  /** Singapore: CPF status — full rates (citizen / PR 3rd year onwards, default), PR 1st/2nd year graduated rates, or exempt (foreigner on Employment/S Pass). */
  sgCpfStatus?: SgCpfStatus;
  /** Singapore: annual bonus / AWS (Annual Wage Supplement), annual — Additional Wages for CPF (up to the $102,000 annual ceiling) and ordinary assessable income for tax. */
  sgBonusAnnual?: number;
  /** Singapore: other personal reliefs (spouse/child/parent, SRS, CPF cash top-ups), annual — total reliefs are capped at $80,000. */
  sgOtherReliefsAnnual?: number;
  /** Singapore (non-residents only): director's fees, annual — taxed at 24% flat, separately from salary. */
  sgDirectorFeesAnnual?: number;
  /** Germany: Steuerklasse (tax class). Defaults to "I". "VI" is not supported and throws. */
  deSteuerklasse?: DeSteuerklasse;
  /** Germany: children under 25 in the household — sets the PV rate (child discounts), the Kinderfreibetrag (Soli/church base) and the Kl. II Entlastungsbetrag. Defaults to 0. */
  deChildren?: number;
  /** Germany: true (default when no children) when the childless PV surcharge (+0.6pp, age 23+) applies. Set false if you are under 23. */
  deChildlessSurcharge?: boolean;
  /** Germany: true if the employee lives/works in Sachsen (PV employee +0.5pp, employer PV 1.3%). Defaults to false. */
  deSachsen?: boolean;
  /** Germany: the health fund's Zusatzbeitrag (additional contribution), annual rate — defaults to the 2026 average 2.9%. */
  deZusatzbeitrag?: number;
  /** Germany: true if the person is a registered church member and pays Kirchensteuer. Defaults to false — never on by default. */
  deChurchTax?: boolean;
  /** Germany: Land for the church-tax rate — "BY" (Bayern) or "BW" (Baden-Württemberg) = 8%, "other" = 9%. Defaults to "other". */
  deChurchLand?: DeChurchLand;
  /** France: household for the quotient familial. Defaults to "single". "single" with children is an error — use "single-parent". */
  frHousehold?: FrHousehold;
  /** France: children in the household (parts: +0.5 for each of the first two, +1 from the third). Defaults to 0. */
  frChildren?: number;
  /** France: true for cadres (APEC 0.024% up to €16,020/month). Defaults to false (non-cadre). */
  frCadre?: boolean;
  /** France: PAS mode — "personnalise" (household rate ≈ IR ÷ 12, default) or "neutre" (taux par défaut grid). */
  frPasMode?: "personnalise" | "neutre";
  /** France: calendar month (1–12) the salary applies to — sets the SMIC period and the PAS-grid warning. Defaults to 1. */
  frMonth?: number;
  /** France: overtime hours per week above the legal 35 h week (banded +25% / +50%). Defaults to 0. */
  frOtHoursWeekly?: number;
  /** France: ordinary gross hourly rate (€), to value the overtime hours. Required when frOtHoursWeekly > 0. */
  frOtHourlyRate?: number;
  /** Netherlands: AOW status — "below" (default, below AOW age all year), "at-aow" (at AOW age all year, born 1946 or later), "born-before-1946" (at AOW age, born before 1 Jan 1946). "transition" (reaching AOW age during 2026) is not supported and throws — the month-dependent first-bracket table was not verified. */
  nlAowStatus?: NlAowStatus;
  /** Netherlands: true (default) when the salary entered already INCLUDES vakantiegeld (8%); false when it EXCLUDES it — the calculator then adds 8% to get the taxable wage. The toggle is mandatory: Dutch offers quote annual gross either way. */
  nlVakantiegeldIncluded?: boolean;
  /** Netherlands: employee pension contribution, annual € — reduces the taxable wage. Input only, never a default; 0/absent means no pension. */
  nlPensionAnnual?: number;
  /** Netherlands: include the 30% ruling (up to 30% of the wage tax-free, capped at €78,600). Defaults to off — never on by default. Throws when the salary does not meet the threshold. */
  nlRuling30?: boolean;
  /** Netherlands (30% ruling): true when the employee is under 30 with a Dutch/equivalent master's degree — the salary threshold is €36,497 instead of €48,013. */
  nlRuling30Under30Masters?: boolean;
  /** Netherlands: overtime hours per week (contract/CAO hours above the contract week). Defaults to 0. */
  nlOtHoursWeekly?: number;
  /** Netherlands: ordinary gross hourly rate (€), to value the overtime hours. Required when nlOtHoursWeekly > 0. */
  nlOtHourlyRate?: number;
  /** Netherlands: overtime multiplier from the contract/CAO — default 1.0 (no premium). There is no statutory premium in the Netherlands. */
  nlOtMultiplier?: number;
  /** Italy: region of tax domicile (1 January) for the addizionale regionale. Defaults to "lombardia". Regions whose 2026 bands were not verified (Friuli-Venezia Giulia, Molise, Umbria, Liguria, Marche, Piemonte, Trentino-Alto Adige, Valle d'Aosta, Abruzzo, Calabria) are not offered — use "custom" with a flat rate you verified, or wait for the region to be added. */
  itRegion?: ItRegion;
  /** Italy (custom region): the regional surcharge rate you verified, in percent (e.g. 1.23). Required when itRegion is "custom". */
  itCustomRegionalRatePercent?: number;
  /** Italy: comune of tax domicile (1 January) for the addizionale comunale. Defaults to "milano". */
  itMunicipality?: ItMunicipality;
  /** Italy (custom comune): the municipal surcharge rate you verified, in percent (e.g. 0.8). Required when itMunicipality is "custom". */
  itCustomMunicipalRatePercent?: number;
  /** Italy (custom comune): the exemption threshold (imponibile up to this amount pays no municipal surcharge), if your comune has one. Defaults to 0 (no exemption). */
  itCustomMunicipalExemption?: number;
  /** Italy: INPS employee variant — "standard" 9.19% (default), "cigs" 9.49% (firms subject to the extraordinary wage-guarantee fund), "apprentice" 5.84%. */
  itInpsVariant?: ItInpsVariant;
  /** Italy: true (default) when the worker was first insured after 31 Dec 1995 — the €122,295 massimale caps the pensionable base. False (pre-1996 insured) means no massimale. */
  itPost1995?: boolean;
  /** Italy: children aged 21–29 who are dependants — detrazione up to €950 each, scaled by (threshold − reddito)/threshold. Defaults to 0. Children under 21 have NO IRPEF detrazione (replaced by the INPS Assegno Unico, not in the payslip). The full amount is returned — it is normally split 50/50 between parents. */
  itChildren21to29?: number;
  /** Italy: mensilità — 12, 13 (default, effectively universal) or 14 (only if the CCNL provides it). Changes the monthly net (netto ÷ mensilità), never the annual net. */
  itMensilita?: 12 | 13 | 14;
  /** Italy: overtime hours per week (above the 40 h normal week). Defaults to 0. */
  itOtHoursWeekly?: number;
  /** Italy: ordinary gross hourly rate (€), to value the overtime hours. Required when itOtHoursWeekly > 0. */
  itOtHourlyRate?: number;
  /** Italy: overtime multiplier from the CCNL — default 1.0 (no premium). There is no statutory premium in Italy. */
  itOtMultiplier?: number;
  /** Spain: autonomous community of tax residence for the IRPF autonomous scale. Defaults to "reference" (state = autonomous, art. 65) — NOT a real CCAA, an illustration only. Only Andalucía, Cataluña, Galicia, Madrid and Comunitat Valenciana have verified 2026 scales; the other 10 common-regime CCAAs are not offered, and País Vasco / Navarra are foral and excluded entirely. */
  esCcaa?: EsCcaa;
  /** Spain: pagas per year — 14 (default, legal default: 12 ordinary + 2 pagas extraordinarias) or 12 (prorrateo, only if the convenio allows it). Changes the monthly cash calendar, never the annual figures. */
  esPagas?: 12 | 14;
  /** Spain: contract type — "indefinite" (default, SS 6.50%) or "fixed-term" (SS 6.55% — desempleo 1.60% instead of 1.55%). */
  esContractType?: EsContractType;
  /** Spain: age band for the mínimo personal — "under65" (default), "65-74" (+€1,150 state) or "75plus" (+€1,150 + €1,400 state; CCAA amounts differ). */
  esAgeBand?: EsAgeBand;
  /** Spain: children under 25 (or disabled, any age) who are dependants — for the mínimo familiar. Defaults to 0. The full amount is used; it is normally split 50/50 between parents. */
  esChildrenUnder25?: number;
  /** Spain: children under 3 (a subset of esChildrenUnder25) — extra €2,800 each (state; CCAA amounts differ). Defaults to 0. */
  esChildrenUnder3?: number;
  /** Spain: overtime hours per week (above the 40 h normal week). Defaults to 0. Cap 80 h/year (ET art. 35.2) — the adapter warns above it, it does not refuse the calculation. */
  esOtHoursWeekly?: number;
  /** Spain: ordinary gross hourly rate (€), to value the overtime hours. Required when esOtHoursWeekly > 0. */
  esOtHourlyRate?: number;
  /** Spain: overtime multiplier from the convenio colectivo — default 1.0 (no premium). There is no statutory premium in Spain (common convenio values: 25% / 50% / 75%). */
  esOtMultiplier?: number;
  /** India: which regime's tax is shown as the headline result — "new" (default, s.115BAC) or "old" (opt-in). Both regimes are always computed and shown side by side. */
  inRegime?: InRegime;
  /** India: age band for the old-regime slabs — "under60" (default), "60-79" or "80plus". The new-regime slabs are the same for all ages. */
  inAgeBand?: InAgeBand;
  /** India: true (default) for resident individuals — §87A rebate is residents only. Non-residents get no rebate. */
  inResident?: boolean;
  /** India: basic pay + DA per month (₹) — the PF wages and the HRA "salary". Defaults to 40% of the monthly gross (a common CTC structure) when omitted — the calculator says so. */
  inBasicDaMonthly?: number;
  /** India: true (default) when EPF is charged on PF wages capped at the ceiling; false when the employer contributes on full basic + DA. */
  inEpfCapped?: boolean;
  /** India: EPF wage ceiling per month — ₹25,000 (default, S.O. 5109(E) from 17 Sep 2026) or ₹15,000 (for FY 2025-26 payslips). */
  inEpfCeilingMonthly?: number;
  /** India (old regime): actual HRA received for the year (₹) — for the Rule 2A exemption. */
  inHraReceivedAnnual?: number;
  /** India (old regime): actual rent paid for the year (₹) — for the Rule 2A exemption. */
  inRentPaidAnnual?: number;
  /** India (old regime): true when the rented accommodation is in a metro city (Delhi, Mumbai, Kolkata, Chennai — 50% limb for FY 2025-26). Everywhere else 40%. */
  inHraMetro?: boolean;
  /** India (old regime): §80C deductions for the year (₹) — capped at ₹1,50,000. Includes the employee's EPF contribution. */
  inDeductions80CAnnual?: number;
  /** India (old regime): other Chapter VI-A deductions for the year (₹) — §80D, §24(b), §80CCD(1B) etc., as one figure. */
  inOtherDeductionsAnnual?: number;
  /** India: state for professional tax — "maharashtra", "karnataka", "west-bengal", "telangana", "delhi" (₹0), "other" (enter a monthly amount) or "none" (default, ₹0, with a warning). Tamil Nadu is not offered (half-yearly, local-body rates, conflicting bands) — use "other". */
  inPtState?: InPtState;
  /** India (Maharashtra): gender for the professional-tax slabs — women are exempt to ₹25,000/month, men to ₹7,500. Defaults to "male". */
  inPtGender?: InPtGender;
  /** India ("other" PT state): your monthly professional tax (₹) — the annual figure is 12× this. */
  inCustomPtMonthly?: number;
  /** India: true when the employee is a person with disability — the ESI coverage ceiling is ₹25,000/month instead of ₹21,000. Defaults to false. */
  inEsiDisabled?: boolean;
  /** India: overtime hours per week (above 9 h/day or 48 h/week). Defaults to 0. */
  inOtHoursWeekly?: number;
  /** India: ordinary gross hourly rate (₹), to value the overtime hours. Required when inOtHoursWeekly > 0. */
  inOtHourlyRate?: number;
  /** India: overtime multiplier — default 2.0 (Factories Act, 1948 s.59: twice the ordinary rate). IT/ITeS policy is often 1.5×–2×. */
  inOtMultiplier?: number;
  /** Japan: true (default) for tax residents — progressive national tax + resident tax. False for non-residents: flat 20.42% withholding on salary, no deductions, no resident tax (NTA No.12006). */
  jpResident?: boolean;
  /** Japan: true when this is the employee's first year in Japan — resident tax is ¥0 in year 1 (it is charged on the prior year's income, June–May). Defaults to false (steady state). */
  jpFirstYear?: boolean;
  /** Japan: age in years — sets the care insurance (40–64 only) and the pension (under 70 only). Defaults to 30. */
  jpAge?: number;
  /** Japan: prefecture of the workplace for the Kyōkai Kenpo health rate — "tokyo" (default, 9.85%), "osaka" (10.13%), "hokkaido" (10.28%), "niigata" (9.21%), "saga" (10.55%) or "other" (enter a custom rate). Only these five prefectures have verified FY2026 rates. */
  jpPrefecture?: JpPrefecture;
  /** Japan ("other" prefecture): your Kyōkai Kenpo health insurance rate, in percent (e.g. 9.85). Required when jpPrefecture is "other". */
  jpCustomHealthRatePercent?: number;
  /** Japan: annual bonus (shōyo), annual — included in gross for income tax and resident tax; SI on the bonus is capped (health ¥5,730,000/year, pension ¥1,500,000/payment). Defaults to 0. */
  jpBonusAnnual?: number;
  /** Japan: number of bonus payments a year — sets the pension bonus cap (¥1,500,000 per payment). Defaults to 2 (summer + winter). */
  jpBonusPayments?: number;
  /** Japan: overtime hours per month up to 60 h (premium +25%). Defaults to 0. */
  jpOtHoursMonthly?: number;
  /** Japan: overtime hours per month BEYOND 60 h (premium +50%). Defaults to 0. */
  jpOtOver60HoursMonthly?: number;
  /** Japan: statutory rest-day hours per month (premium +35%). Defaults to 0. */
  jpRestDayHoursMonthly?: number;
  /** Japan: night hours per month, 22:00–05:00 (premium +25%, stacks with overtime: OT at night = 150%). Enter night hours that are also overtime in BOTH the overtime bucket and this one. Defaults to 0. */
  jpNightHoursMonthly?: number;
  /** Japan: ordinary gross hourly rate (¥), to value the overtime hours. Required when any overtime hours are entered. */
  jpOtHourlyRate?: number;
  /** Japan: true when a written Article 36 (36-kyōtei) agreement is in place — overtime without one is prohibited. Defaults to true; set false to see the warning. */
  jpArticle36?: boolean;
  /** Brazil: number of dependants — R$ 189.59/month each off the IRRF base (part of the legal deductions, replaced by the R$ 607.20 simplified discount when that is larger). Defaults to 0. */
  brDependants?: number;
  /** Brazil: court-ordered alimony (pensão alimentícia) per month (R$) — part of the legal deductions. Defaults to 0. */
  brAlimonyMonthly?: number;
  /** Brazil: other post-tax deductions per month (R$) — vale-transporte, vale-refeição/alimentação, health plan and similar contract-specific items. Deducted from the net, never from the IRRF base. Defaults to 0. */
  brOtherDeductionsMonthly?: number;
  /** Brazil: months worked in the year (1–12) — scales the 13th salary (a month counts if ≥15 days worked). Defaults to 12. */
  brMonthsWorked?: number;
  /** Brazil: overtime hours per month at the +50% minimum (Constitution art. 7º, XVI; CLT art. 59, §1º). Defaults to 0. */
  brOtHoursMonthly?: number;
  /** Brazil: hours worked on Sundays / holidays without compensatory time off — paid double (×2) (Lei 605/1949 art. 9º; TST Súmula 146). Defaults to 0. */
  brSundayHoursMonthly?: number;
  /** Brazil: night overtime hours (22:00–05:00) — the +20% night premium stacks on the +50% overtime premium (×1.7). Defaults to 0. */
  brNightOtHoursMonthly?: number;
  /** Brazil: hours at a custom multiplier from the collective agreement (convenção/acordo coletivo). Defaults to 0. */
  brCustomOtHoursMonthly?: number;
  /** Brazil: the custom multiplier (e.g. 2.0 for double time in the agreement). Required when brCustomOtHoursMonthly > 0. Defaults to 1.5. */
  brCustomOtMultiplier?: number;
  /** Brazil: calendar month (1–12) the overtime is worked in — sets the hourly divisor (220 Jan–Nov, 210 Dec 2026 per EC 141/2026). Defaults to 1. */
  brOtMonth?: number;
  /** Brazil: working days in the month, for the DSR reflex (habitual OT ÷ working days × Sundays/holidays). Defaults to 26. */
  brWorkingDays?: number;
  /** Brazil: Sundays + holidays in the month, for the DSR reflex. Defaults to 4. */
  brRestDays?: number;
  /** Brazil: true (default) when the DSR reflex is added to the overtime pay; false to price the overtime hours only. */
  brIncludeDsr?: boolean;
  /** Brazil: optional regional floor (piso regional) per month (R$) — some states have higher floors than the national R$ 1,621. Used as a warning only; no verified regional floors are hard-coded. */
  brRegionalFloorMonthly?: number;
  /** Brazil: true (default) when the annual view includes the 13th salary; false to show 12 monthly nets only. */
  brInclude13th?: boolean;
  /** Brazil: true (default) when the annual view includes the vacation month (salary + 1/3); false to show 12 monthly nets only. */
  brIncludeVacation?: boolean;
  /** Mexico: minimum-wage zone — "general" (rest of Mexico) or "zlfm" (Zona Libre de la Frontera Norte). Defaults to "general". */
  mxZone?: "general" | "zlfm";
  /** Mexico: month of the year (1–12) the payslip is for. January still uses the 2025 UMA; Feb–Dec the 2026 UMA. Defaults to 2. */
  mxMonth?: number;
  /** Mexico: aguinaldo days (minimum 15, LFT art. 87). Defaults to 15. */
  mxAguinaldoDays?: number;
  /** Mexico: vacation days for the SBC integration factor (minimum legal 12 at 1 year). Defaults to 12. */
  mxVacationDays?: number;
  /** Mexico: prima vacacional % (minimum legal 25%). Defaults to 25. */
  mxPrimaVacacionalPercent?: number;
  /** Mexico: optional SBC daily override (e.g. fixed/variable SBC from the payroll system). */
  mxSbcDaily?: number;
  /** Mexico: true (default) when the annual view includes the aguinaldo; false to show 12 monthly nets only. */
  mxIncludeAguinaldo?: boolean;
  /** Mexico: months worked in the year (0–12) — proportional aguinaldo. Defaults to 12. */
  mxMonthsWorked?: number;
  /** Mexico: overtime hours per week above the 48 h ordinary week (2026: first 9 h ×2, next ≤4 h ×3, hard stop 13 h). Defaults to 0. */
  mxOtHoursWeekly?: number;
  /** Mexico: Sunday hours worked per week (prima dominical +25%). Defaults to 0. */
  mxSundayHoursWeekly?: number;
  /** Mexico: rest-day / mandatory-holiday hours worked per week (double pay extra). Defaults to 0. */
  mxRestDayHoursWeekly?: number;
  /** Mexico: true when the overtime is habitual and integrated into the SBC (LSS art. 27). Defaults to false. */
  mxOtIntegrated?: boolean;
  /** Mexico: employer riesgos de trabajo premium % (company-specific, 0.5%–15%) — employer info line only. Defaults to 0 (not entered). */
  mxRiskPremiumPercent?: number;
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
  /** Singapore: employee CPF contribution for the year (deducted from monthly pay — NOT tax). */
  cpfEmployeeAnnual?: number;
  /** Singapore: employer CPF contribution for the year (paid on top of pay — never deducted). */
  cpfEmployerAnnual?: number;
  /** Singapore: what lands in the bank each period (gross − employee CPF). Tax is NOT withheld — it is billed by IRAS the following year. */
  inBankPerPeriod?: number;
  /** Singapore: what to set aside each period for the annual tax bill (annual income tax ÷ periods). */
  taxSetAsidePerPeriod?: number;
  /** Germany: Lohnsteuer for the year (whole euros, machine PAP). */
  deLohnsteuerAnnual?: number;
  /** Germany: Solidaritätszuschlag for the year. */
  deSoliAnnual?: number;
  /** Germany: Kirchensteuer for the year (€0 unless the church-tax toggle is on). */
  deChurchTaxAnnual?: number;
  /** Germany: employee social insurance for the year (RV + AV + KV + PV). */
  deSvEmployeeAnnual?: number;
  /** Germany: employer social insurance for the year (paid on top of pay — never deducted). */
  deSvEmployerAnnual?: number;
  /** Germany: true when the pay is in the Midijob Übergangsbereich (€603.01–€2,000/month) and the reduced assessment bases were used. */
  deMidijob?: boolean;
  /** Germany: Vorsorgepauschale for the year (rounded up to whole euros, machine PAP). */
  deVorsorgepauschaleAnnual?: number;
  /** Germany: zvE (zu versteuerndes Einkommen) for the year, rounded down to whole euros. */
  deZve?: number;
  /** France: impôt sur le revenu for the year (whole euros, after the décote) — the annual liability. */
  frIrAnnual?: number;
  /** France: PAS withheld per month at the taux personnalisé (≈ IR ÷ 12). */
  frPasPersonnaliseMonthly?: number;
  /** France: PAS withheld per month at the taux neutre (default grid on the monthly net imposable). */
  frPasNeutreMonthly?: number;
  /** France: salaire net imposable for the year. */
  frNetImposableAnnual?: number;
  /** France: revenu net imposable for the year (whole euros, after the 10% abattement and the overtime exemption). */
  frRniAnnual?: number;
  /** France: parts de quotient familial. */
  frParts?: number;
  /** France: true when the QF cap (plafonnement) limited the advantage of the extra parts. */
  frQfCapped?: boolean;
  /** France: overtime pay exempt from IR for the year (CGI art. 81 quater, capped at €7,500). */
  frOtExemptAnnual?: number;
  /** France: 10% abattement (frais professionnels) for the year. */
  frAbattementAnnual?: number;
  /** France: décote applied for the year (whole euros). */
  frDecoteAnnual?: number;
  /** Netherlands: Box 1 tax before the heffingskortingen for the year. */
  nlBox1TaxAnnual?: number;
  /** Netherlands: algemene heffingskorting (general tax credit) for the year. */
  nlAlgemeneAnnual?: number;
  /** Netherlands: arbeidskorting (employed person's tax credit) for the year. */
  nlArbeidskortingAnnual?: number;
  /** Netherlands: taxable wage for the year (gross cash pay − pension − 30% ruling tax-free part, if any). */
  nlTaxableWage?: number;
  /** Netherlands: vakantiegeld (holiday allowance, 8%) for the year — inside the salary when nlVakantiegeldIncluded is true, added on top when false. */
  nlVakantiegeldAnnual?: number;
  /** Netherlands: employee pension contribution for the year (€0 unless entered). */
  nlPensionAnnual?: number;
  /** Netherlands: tax-free part of the wage under the 30% ruling (€0 unless the toggle is on). */
  nlRuling30TaxFreeAnnual?: number;
  /** Netherlands: employer Zvw (werkgeversheffing, 6.10% capped at €79,409) for the year — employer cost, never deducted. */
  nlEmployerZvwAnnual?: number;
  /** Italy: IRPEF lorda for the year (before the detrazioni). */
  itIrpefLordaAnnual?: number;
  /** Italy: IRPEF netta for the year (lorda − detrazioni, floored at €0). */
  itIrpefNettaAnnual?: number;
  /** Italy: detrazione per lavoro dipendente (art. 13 TUIR) for the year. */
  itDetrazioneLavoroAnnual?: number;
  /** Italy: cuneo fiscale — ulteriore detrazione for the year (€0 when reddito ≤ €20,000 or > €40,000). */
  itCuneoDetrazioneAnnual?: number;
  /** Italy: cuneo fiscale — somma esente for the year, added to the net tax-free (€0 when reddito > €20,000). */
  itSommaEsenteAnnual?: number;
  /** Italy: trattamento integrativo (ex "Bonus Renzi") for the year, tax-free (€0 unless the conditions are met). */
  itTrattamentoIntegrativoAnnual?: number;
  /** Italy: detrazione for children aged 21–29 for the year (€0 unless children are entered). */
  itChildrenDetrazioneAnnual?: number;
  /** Italy: employee INPS contributions for the year (base rate + 1% IVS above €56,224). */
  itInpsAnnual?: number;
  /** Italy: addizionale regionale for the year. */
  itRegionalAnnual?: number;
  /** Italy: addizionale comunale for the year. */
  itComunaleAnnual?: number;
  /** Italy: imponibile IRPEF for the year (= reddito complessivo for a single-income employee). */
  itImponibileAnnual?: number;
  /** Italy: TFR accrued for the year (≈ 6.91% of gross) — accrued liability, never paid monthly, never deducted. */
  itTfrAccruedAnnual?: number;
  /** Italy: mensilità used for the monthly figures (12, 13 or 14). */
  itMensilita?: number;
  /** Spain: IRPF for the year (annual liability, settled on the Renta return). */
  esIrpfAnnual?: number;
  /** Spain: cuota íntegra — state half of the IRPF. */
  esStateCuotaAnnual?: number;
  /** Spain: cuota íntegra — autonomous half of the IRPF (CCAA scale, or the reference scale). */
  esAutonomousCuotaAnnual?: number;
  /** Spain: employee Social Security for the year (regular + solidaridad + OT additional). */
  esSsAnnual?: number;
  /** Spain: solidaridad contribution for the year (above the €5,101.20/month max base). */
  esSolidarityAnnual?: number;
  /** Spain: base liquidable general for the year. */
  esBaseLiquidableAnnual?: number;
  /** Spain: mínimo personal y familiar — state half. */
  esMinimoStateAnnual?: number;
  /** Spain: mínimo personal y familiar — autonomous half (CCAA-raised where applicable). */
  esMinimoAutonomousAnnual?: number;
  /** Spain: art. 20 reducción por rendimientos del trabajo for the year. */
  esArt20Annual?: number;
  /** Spain: DA 61ª low-income deduction for the year (€0 unless the gross is under €20,048.45). */
  esDa61Annual?: number;
  /** Spain: tipo de retención (withholding rate), truncated to two decimals. */
  esWithholdingRate?: number;
  /** Spain: retención actually withheld during the year (tipo × gross, paid on every paga). */
  esWithholdingAnnual?: number;
  /** Spain: refund (negative) or payment (positive) on the Renta return — annual liability minus withholding paid. */
  esRefundOrPayableAnnual?: number;
  /** Spain: net in an ordinary month (14 pagas: gross/14 − SS/12 − withholding; 12 pagas: the monthly average). */
  esOrdinaryNetMonthly?: number;
  /** Spain: net in an extra-pay month (14 pagas only: gross/14 − withholding, no SS). Null with 12 pagas. */
  esExtraNetMonthly?: number;
  /** Spain: pagas per year used (12 or 14). */
  esPagas?: number;
  /** India: income tax for the year under the NEW regime (s.115BAC). */
  inNewTaxAnnual?: number;
  /** India: income tax for the year under the OLD regime (opt-in). */
  inOldTaxAnnual?: number;
  /** India: taxable income for the year under the new regime (gross − ₹75,000 standard deduction). */
  inNewTaxableAnnual?: number;
  /** India: taxable income for the year under the old regime (gross − ₹50,000 standard deduction − HRA exemption − §80C − other Chapter VI-A deductions). */
  inOldTaxableAnnual?: number;
  /** India: which regime's tax is the headline result ("new" or "old"). */
  inRegime?: InRegime;
  /** India: which regime leaves more in hand ("new" or "old"). */
  inBetterRegime?: InRegime;
  /** India: employee EPF contribution for the year (12% of PF wages, capped or full). */
  inEpfAnnual?: number;
  /** India: employer EPF + EPS for the year (info only — paid on top of pay, never deducted). */
  inEpfEmployerAnnual?: number;
  /** India: employee ESI contribution for the year (0.75% of gross wages when covered; ₹0 above the coverage ceiling). */
  inEsiAnnual?: number;
  /** India: professional tax for the year. */
  inPtAnnual?: number;
  /** India: HRA exemption for the year (old regime only, Rule 2A). */
  inHraExemptAnnual?: number;
  /** India: surcharge for the year under the headline regime. */
  inSurchargeAnnual?: number;
  /** India: Health & Education Cess (4%) for the year under the headline regime. */
  inCessAnnual?: number;
  /** India: §87A marginal relief for the year under the headline regime (new regime only). */
  inMarginalRelief87AAnnual?: number;
  /** India: surcharge marginal relief for the year under the headline regime. */
  inSurchargeMarginalReliefAnnual?: number;
  /** Japan: national income tax for the year (before the surtax). Non-residents: the flat 20.42% amount. */
  jpIncomeTaxAnnual?: number;
  /** Japan: reconstruction surtax for the year (2.1% of the national income tax; ¥0 for non-residents — it is inside the 20.42%). */
  jpSurtaxAnnual?: number;
  /** Japan: resident tax (jūminzei) for the year (¥0 in the first year, ¥0 for non-residents). */
  jpResidentTaxAnnual?: number;
  /** Japan: total employee social insurance for the year (health + child levy + care + pension + employment insurance). */
  jpSiAnnual?: number;
  /** Japan: health insurance (kenkō hoken), employee share, for the year. */
  jpSiHealthAnnual?: number;
  /** Japan: child & childcare support levy, employee share, for the year. */
  jpSiChildLevyAnnual?: number;
  /** Japan: employees' pension (kōsei nenkin), employee share, for the year. */
  jpSiPensionAnnual?: number;
  /** Japan: long-term care insurance (kaigo hoken), employee share, for the year (¥0 under 40 and at 65+). */
  jpSiCareAnnual?: number;
  /** Japan: employment insurance (koyō hoken), employee share, for the year. */
  jpSiEmploymentAnnual?: number;
  /** Japan: employer social insurance for the year (info only — paid on top of pay, never deducted). */
  jpSiEmployerAnnual?: number;
  /** Japan: employment income (gross − employment income deduction). */
  jpEmploymentIncomeAnnual?: number;
  /** Japan: taxable income for national income tax (rounded down to the nearest ¥1,000). */
  jpTaxableAnnual?: number;
  /** Japan: resident-tax taxable base (rounded down to the nearest ¥1,000). */
  jpResidentBaseAnnual?: number;
  /** Japan: adjustment deduction (chōsei kōjo) for the year. */
  jpAdjustmentAnnual?: number;
  /** Japan: overtime pay for the year at the banded premiums. */
  jpOtPayAnnual?: number;
  /** Japan: annual bonus (shōyo) included in the gross. */
  jpBonusAnnual?: number;
  /** Japan: true when the non-resident flat 20.42% rate was used. */
  jpNonResident?: boolean;
  /** Brazil: employee INSS for the year (11 monthly + vacation-month + 13th INSS). */
  brInssAnnual?: number;
  /** Brazil: IRRF withheld for the year (11 monthly + vacation-month + 13th IRRF, after the Lei 15.270 reduction). */
  brIrrfAnnual?: number;
  /** Brazil: Lei 15.270/2025 reduction for the year (11 monthly + vacation-month + 13th reductions). */
  brIrrfReductionAnnual?: number;
  /** Brazil: FGTS for the year (8% of the annual gross, employer-paid — display-only, never deducted). */
  brFgtsAnnual?: number;
  /** Brazil: 13th-salary gross for the year (monthly salary × months worked ÷ 12; R$ 0 when the 13th toggle is off). */
  brThirteenthGrossAnnual?: number;
  /** Brazil: net 13th salary for the year. */
  brThirteenthNetAnnual?: number;
  /** Brazil: 1st instalment of the 13th (50% of the gross, no deductions, by 30 Nov). */
  brThirteenthFirstInstalment?: number;
  /** Brazil: 2nd instalment of the 13th (remainder less INSS + IRRF, by 20 Dec — Fri 18 Dec in 2026). */
  brThirteenthSecondInstalment?: number;
  /** Brazil: vacation-month gross for the year (salary + the 1/3 bonus; R$ 0 when the vacation toggle is off). */
  brVacationGrossAnnual?: number;
  /** Brazil: net vacation month for the year. */
  brVacationNetAnnual?: number;
  /** Brazil: the 1/3 vacation bonus itself for the year. */
  brVacationThirdAnnual?: number;
  /** Brazil: overtime pay for the year (11 months of overtime — none in the vacation month). */
  brOtPayAnnual?: number;
  /** Brazil: hourly divisor used for overtime (220 Jan–Nov 2026, 210 Dec 2026 per EC 141/2026). */
  brDivisor?: number;
  /** Brazil: monthly salary entered (R$). */
  brMonthlySalary?: number;
  /** Brazil: months worked in the year (scales the 13th). */
  brMonthsWorked?: number;
  /** Mexico: ISR withheld for the month (after the subsidio). */
  mxIsrMonthly?: number;
  /** Mexico: subsidio para el empleo for the month (0 when the monthly income is over the $11,492.66 cliff). */
  mxSubsidioMonthly?: number;
  /** Mexico: the annual subsidio credit (sum of the monthly subsidio amounts that corresponded — the full $535.65 / $536.21 — credited against the annual ISR in the ajuste anual, per the decree's artículo décimo). */
  mxSubsidioAnnualCredit?: number;
  /** Mexico: employee IMSS for the month (2.375% of the SBC + 0.40% above 3 UMA). */
  mxImssMonthly?: number;
  /** Mexico: employer IMSS for the month (info only — display, never deducted). */
  mxImssEmployerMonthly?: number;
  /** Mexico: SBC daily (capped at 25 UMA). */
  mxSbcDaily?: number;
  /** Mexico: monthly SBC (SBC daily × 30.4). */
  mxSbcMonthly?: number;
  /** Mexico: aguinaldo gross for the year. */
  mxAguinaldoGrossAnnual?: number;
  /** Mexico: aguinaldo exempt slice for the year (up to 30 UMA = $3,519.30). */
  mxAguinaldoExemptAnnual?: number;
  /** Mexico: aguinaldo taxable excess for the year. */
  mxAguinaldoTaxableAnnual?: number;
  /** Mexico: aguinaldo net for the year (gross less the incremental annual ISR on the taxable excess). */
  mxAguinaldoNetAnnual?: number;
  /** Mexico: incremental annual ISR on the aguinaldo's taxable excess. */
  mxAguinaldoIncrementalTaxAnnual?: number;
  /** Mexico: annual ISR on the full year (12 months + the aguinaldo's taxable excess, art. 152 table). */
  mxAnnualIsrAnnual?: number;
  /** Mexico: annual ISR less the 12 months of withholding (positive = payable on the return, negative = refund). */
  mxRefundOrPayableAnnual?: number;
  /** Mexico: overtime + Sunday + rest-day pay for the month. */
  mxOtPayMonthly?: number;
  /** Mexico: ordinary gross hourly rate (daily salary ÷ 8). */
  mxHourlyRate?: number;
  /** Mexico: UMA (daily) used for the month ($113.14 in January, $117.31 Feb–Dec). */
  mxUmaDaily?: number;
  /** Mexico: true when the minimum-wage exemption applied (ISR $0, employee IMSS $0). */
  mxMinimumWageExempt?: boolean;
  /** Mexico: minimum-wage zone used. */
  mxZone?: "general" | "zlfm";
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
      lines.push({ label: `State income tax — ${state.name}`, amountAnnual: 0, amountPerPeriod: 0, kind: "info", note: "Not included in this result — this is a federal estimate only. Ceruv has separate state paycheck calculators for California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma; other states are not modelled yet." });
    }

    const totalDeductionsPerPeriod = roundToCents(
      withholding.perPeriodWithholding + ficaPeriod.total + perPeriod(preTax401k),
    );
    const netPerPeriod = roundToCents(grossPerPeriod - totalDeductionsPerPeriod);
    const netAnnual = roundToCents(input.annualGross - withholding.annualWithholding - ficaYear.total - preTax401k);

    const warnings: string[] = [];
    // W-4 Step 2 now uses the exact Pub. 15-T Step-2-Checkbox tables
    // (WITHHOLDING_STEP2_BRACKETS_2026 in us-2026.ts); the old
    // "approximation" warning was removed when the tables landed.
    if (state.status === "not-implemented") {
      warnings.push(`State income tax for ${state.name} is not included in this result — Ceruv has separate state paycheck calculators for California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma; other states are not modelled yet. Your take-home pay will be lower once state tax is included.`);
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

// ------------------------------------------------------------ SG adapter ---

export const sgAdapter: CountryAdapter = {
  info: countryInfo("SG"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== SG_2026_TAX_YEAR) {
      throw new Error(
        `Singapore engine supports Year of Assessment ${SG_2026_TAX_YEAR} (income year 2025) only (requested ${input.taxYear}). There is no 2027 mode — the 2027 senior CPF rates were announced but the exact table was not verified on cpf.gov.sg.`,
      );
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency !== "monthly" && input.frequency !== "weekly" && input.frequency !== "fortnightly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not a Singapore pay frequency — pay in Singapore is normally monthly; weekly and fortnightly are offered, but biweekly, semimonthly and 4-weekly are not.`,
      );
    }
    const age = input.sgAge;
    if (age === undefined || !Number.isFinite(age) || age < 16 || age > 100) {
      throw new Error("Age is required for the Singapore calculator — it sets your Earned Income Relief ($1,000 / $6,000 / $8,000) and your CPF age band.");
    }
    const residency: SgResidency = input.sgResidency ?? "resident";
    const cpfStatus: SgCpfStatus = input.sgCpfStatus ?? "full";
    const bonus = input.sgBonusAnnual ?? 0;
    if (bonus < 0) throw new Error("Annual bonus / AWS must be non-negative.");
    const directorFees = input.sgDirectorFeesAnnual ?? 0;
    if (directorFees < 0) throw new Error("Director's fees must be non-negative.");
    if (residency === "resident" && directorFees > 0) {
      throw new Error("Director's fees are entered separately only for non-residents (24% flat). For residents, director's fees are employment income — include them in the annual salary.");
    }

    const grossAnnual = roundToCents(input.annualGross + bonus);
    const grossPerPeriod = roundToCents(grossAnnual / periods);

    // (1) CPF — deducted from monthly pay (employee share); employer
    // share is paid on top. Not tax.
    const cpf = cpfAnnual({
      annualOrdinaryWages: input.annualGross,
      annualBonus: bonus,
      age,
      cpfStatus,
    });

    // (2) Income tax — annual bill, NOT withheld. Residents: progressive
    // rates on chargeable income (assessable − reliefs, capped $80,000).
    // Non-residents: 15% flat or resident rates on the full assessable
    // income, whichever is higher, plus 24% on director's fees.
    const tax = incomeTaxAnnualSG({
      assessableIncome: grossAnnual,
      age,
      cpfEmployeeAnnual: cpf.employee,
      otherReliefsAnnual: input.sgOtherReliefsAnnual ?? 0,
      residency,
      directorFeesAnnual: directorFees,
    });

    const cpfEmployeePerPeriod = roundToCents(cpf.employee / periods);
    const taxSetAsidePerPeriod = roundToCents(tax.tax / periods);
    // What lands in the bank each period: gross less the employee CPF
    // share only. Tax is set aside separately — it is billed by IRAS
    // the following year, never deducted from the payslip.
    const inBankPerPeriod = roundToCents(grossPerPeriod - cpfEmployeePerPeriod);
    const netPerPeriod = roundToCents(inBankPerPeriod - taxSetAsidePerPeriod);
    const netAnnual = roundToCents(grossAnnual - cpf.employee - tax.tax);

    const lines: PaycheckLineItem[] = [
      { label: "Gross pay", amountAnnual: grossAnnual, amountPerPeriod: grossPerPeriod, kind: "gross", note: bonus > 0 ? `Annual salary $${input.annualGross.toLocaleString("en-SG")} + bonus / AWS $${bonus.toLocaleString("en-SG")}.` : undefined },
      {
        label: `CPF — employee share (${(cpf.employeeRate * 100).toFixed(cpf.employeeRate === 0.125 ? 1 : 0)}%)`,
        amountAnnual: cpf.employee,
        amountPerPeriod: cpfEmployeePerPeriod,
        kind: "deduction",
        note: cpf.employeeRate === 0
          ? "No CPF: this worker is exempt (foreigner on Employment/S Pass, or CPF not applicable)."
          : `Deducted from your pay each month into your CPF accounts. Ordinary wages capped at $8,000/month; annual salary ceiling $102,000${cpf.cappedByAnnualLimit ? "; total CPF capped at the $37,740 CPF Annual Limit" : ""}.`,
      },
      {
        label: "Income tax — IRAS (billed next year, NOT withheld)",
        amountAnnual: tax.tax,
        amountPerPeriod: taxSetAsidePerPeriod,
        kind: "tax",
        note: residency === "resident"
          ? `Year of Assessment 2026 on chargeable income of $${tax.chargeableIncome.toLocaleString("en-SG")} (assessable $${grossAnnual.toLocaleString("en-SG")} less reliefs $${tax.reliefs.totalReliefs.toLocaleString("en-SG")}). IRAS bills this the following year — set aside $${taxSetAsidePerPeriod.toLocaleString("en-SG", { style: "currency", currency: "SGD" })} a ${FREQUENCY_LABELS[input.frequency].toLowerCase() === "monthly" ? "month" : "period"}; it is NOT taken from your payslip.`
          : `Non-resident: 15% flat ($${tax.flatTax.toLocaleString("en-SG")}) vs resident rates ($${tax.residentRatesTax.toLocaleString("en-SG")}) — the higher applies, with no personal reliefs${directorFees > 0 ? `, plus 24% on director's fees ($${tax.directorFeesTax.toLocaleString("en-SG")})` : ""}. Billed by IRAS the following year — not withheld from pay.`,
      },
      {
        label: "CPF — employer share (paid on top)",
        amountAnnual: cpf.employer,
        amountPerPeriod: roundToCents(cpf.employer / periods),
        kind: "info",
        note: "Paid by your employer into your CPF accounts on top of your pay — never deducted from take-home pay.",
      },
    ];

    const warnings: string[] = [
      "Income tax is NOT deducted from your monthly pay in Singapore. IRAS assesses the previous year's income and bills you the following year (payable in up to 12 GIRO instalments). The 'set aside for tax' figure above is what you should put aside each period so the bill does not surprise you.",
    ];
    if (tax.reliefs.capped) {
      warnings.push(`Your personal reliefs exceed the $80,000 cap — only $80,000 is deducted from your assessable income. Claiming more than the cap does not reduce your tax further.`);
    }
    if (residency === "non-resident") {
      warnings.push("Non-resident short-term employment of 60 days or less in a calendar year is exempt from Singapore income tax — this calculator does not model that exemption, so a short-term non-resident would be charged tax here that IRAS does not levy. If your employment is 60 days or less, do not rely on this result.");
    }
    if (cpfStatus === "exempt") {
      warnings.push("CPF is switched off — this assumes the worker is not CPF-liable (for example a foreigner on an Employment/S Pass). Citizens and permanent residents in their third year onwards must contribute at the full rates; the result will understate deductions for them.");
    }
    if (cpf.cappedByAnnualLimit) {
      warnings.push("Total CPF contributions hit the $37,740 CPF Annual Limit — both shares were scaled down proportionally to the limit.");
    }
    if (bonus > 0 && cpf.awSubject < bonus) {
      warnings.push(`Only $${cpf.awSubject.toLocaleString("en-SG")} of your $${bonus.toLocaleString("en-SG")} bonus / AWS attracts CPF — the $102,000 annual salary ceiling caps the total wages subject to CPF. The rest of the bonus is still fully taxable.`);
    }
    if (input.annualGross > 0 && input.annualGross / 12 <= 750 && cpf.employee === 0) {
      warnings.push("Monthly ordinary wages of $750 or less use phased CPF rates that are not modelled — this result shows no CPF, which may not match your payslip.");
    }

    const assumptions: string[] = [
      `${SG_2026_TAX_YEAR_LABEL} (income earned 1 January – 31 December 2025, filed 1 March – 18 April 2026); age ${age}; ${residency === "resident" ? "Singapore tax resident" : "non-resident"}; CPF status: ${cpfStatus === "full" ? "full rates (citizen / PR 3rd year onwards)" : cpfStatus === "pr-year1" ? "PR 1st year (graduated rates)" : cpfStatus === "pr-year2" ? "PR 2nd year (graduated rates)" : "exempt (no CPF)"}; pay frequency: ${input.frequency} (${periods} periods). Pay in Singapore is normally monthly.`,
      residency === "resident"
        ? `Income tax: resident progressive rates on chargeable income of $${tax.chargeableIncome.toLocaleString("en-SG")} — 0% to $20,000, 2% to $30,000, 3.5% to $40,000, 7% to $80,000, 11.5% to $120,000, 15% to $160,000, 18% to $200,000, 19% to $240,000, 19.5% to $280,000, 20% to $320,000, 22% to $500,000, 23% to $1,000,000, 24% above. Reliefs: Earned Income Relief $${tax.reliefs.earnedIncomeRelief.toLocaleString("en-SG")} + CPF Relief $${tax.reliefs.cpfRelief.toLocaleString("en-SG")}${tax.reliefs.otherReliefs > 0 ? ` + other reliefs $${tax.reliefs.otherReliefs.toLocaleString("en-SG")}` : ""}, total $${tax.reliefs.totalReliefs.toLocaleString("en-SG")} (capped at $80,000). No personal income tax rebate for YA2026.`
        : `Income tax: non-resident — 15% flat or the resident rates on the full assessable income, whichever is higher, with no personal reliefs${directorFees > 0 ? `; director's fees taxed at 24% flat ($${tax.directorFeesTax.toLocaleString("en-SG")})` : ""}.`,
      `CPF (2026): employee ${(cpf.employeeRate * 100).toFixed(cpf.employeeRate === 0.125 ? 1 : 0)}% / employer ${(cpf.employerRate * 100).toFixed(cpf.employerRate === 0.125 ? 1 : 0)}% on ordinary wages up to $8,000/month and total wages up to the $102,000 annual salary ceiling${bonus > 0 ? `; bonus / AWS of $${bonus.toLocaleString("en-SG")} is Additional Wages, CPF-able up to the ceiling ($${cpf.awSubject.toLocaleString("en-SG")} subject)` : ""}.`,
      "Single employer, single job, same pay every period, full calendar year; no other income, no donations, no rental income.",
    ];

    return {
      country: "SG",
      jurisdiction: "SG",
      taxYear: SG_2026_TAX_YEAR,
      currency: "SGD",
      grossAnnual,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: tax.tax,
      annualWithholding: 0, // Nothing is withheld in Singapore — IRAS bills the following year.
      marginalRate: tax.marginal,
      effectiveRate: grossAnnual > 0 ? roundToCents(tax.tax / grossAnnual) : 0,
      ssCapPaycheck: null,
      cpfEmployeeAnnual: cpf.employee,
      cpfEmployerAnnual: cpf.employer,
      inBankPerPeriod,
      taxSetAsidePerPeriod,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: SG_2026_DATASET_VERSION,
      verifiedAt: SG_2026_VERIFIED_AT,
      sources: SG_2026_SOURCES,
      assumptions,
      exclusions: [
        "Skills Development Levy (SDL, 0.25% employer-only) — the rate could not be verified on an official CPF/MOM page, so it is not shown. It is an employer cost and never affects take-home pay.",
        "CPF reduced/phased rates for monthly ordinary wages of $750 or less — not modelled.",
        "PR graduated CPF rates for ages over 55 in the 1st/2nd year, and platform-worker phased rates (2025–2029) — not modelled.",
        "Non-resident short-term employment exemption (≤60 days a year) — not modelled; see the warning above.",
        "Spouse / child / parent reliefs, SRS and CPF cash top-ups are not itemised — enter them as 'other reliefs' (total reliefs capped at $80,000).",
        "Overtime is statutory (≥1.5×) only for Part IV-covered workers (non-workmen ≤$2,600/month, workmen ≤$4,500/month). Above those salaries — and for managers/executives — overtime is contractual. Overtime pay is ordinary assessable income; use the overtime helper with your multiplier.",
        "Rental income, investment income, donations and other income types — employment income only.",
        "Employer CPF — shown as an employer cost above, never deducted from take-home pay.",
      ],
      warnings,
      state: { code: null, name: "Singapore — single national system", status: "no-income-tax", stateTaxAnnual: 0, stateTaxPerPeriod: 0 },
    };
  },
};

// ------------------------------------------------------------ DE adapter ---

export const deAdapter: CountryAdapter = {
  info: countryInfo("DE"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== DE_2026_TAX_YEAR) {
      throw new Error(`Germany engine supports calendar year ${DE_2026_TAX_YEAR} only (requested ${input.taxYear}). 2027 figures are draft only (cabinet proposal, not passed) — no 2027 mode.`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const steuerklasse: DeSteuerklasse = input.deSteuerklasse ?? "I";
    if (steuerklasse === "VI") {
      throw new Error(
        "Steuerklasse VI (second or further job) uses a special §39b Abs. 2 S.7 formula (W1 €14,071 / W2 €34,939 / W3 €222,260) that is not implemented. No estimate is shown rather than applying the ordinary tariff to a second job.",
      );
    }
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency !== "monthly" && input.frequency !== "weekly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not a German pay frequency — pay in Germany is monthly (12×) as standard; weekly is offered as the annual figures divided by 52.`,
      );
    }
    const monthlyGross = input.annualGross / 12;
    if (isMinijob(monthlyGross)) {
      throw new Error(
        `Monthly pay of €${monthlyGross.toFixed(2)} is a Minijob (≤ €603/month in 2026) — a separate regime: the employee pays no social insurance of their own, the employer pays flat-rate contributions, and Lohnsteuer is usually a 2% flat rate paid by the employer. Minijobs are not modelled by this calculator.`,
      );
    }
    const children = Math.max(0, Math.floor(input.deChildren ?? 0));
    if (steuerklasse === "II" && children === 0) {
      throw new Error("Steuerklasse II is for single parents — it requires at least one child in the household (Entlastungsbetrag). Select Steuerklasse I for a single person without children.");
    }
    const childlessSurcharge = input.deChildlessSurcharge ?? (children === 0);
    const sachsen = input.deSachsen ?? false;
    const zusatz = input.deZusatzbeitrag ?? DE_ZUSATZBEITRAG_AVERAGE;
    if (zusatz < 0 || zusatz > 0.1) {
      throw new Error("Zusatzbeitrag must be between 0% and 10% (the 2026 average is 2.9%; funds charge roughly 2.1–4.4%).");
    }
    const grossPerPeriod = roundToCents(input.annualGross / periods);

    // (1) Social insurance — also tells us whether this is a Midijob
    // and what the reduced assessment bases are.
    const sv = socialInsuranceAnnual({
      grossAnnual: input.annualGross,
      zusatzbeitrag: zusatz,
      childrenUnder25: children,
      childlessSurcharge,
      sachsen,
    });

    // (2) Lohnsteuer (machine PAP) — the Vorsorgepauschale inside it
    // uses the Midijob reduced bases when the pay is in the
    // Übergangsbereich (an approximation — see the warning below).
    const tax = lohnsteuerAnnual({
      grossAnnual: input.annualGross,
      steuerklasse,
      zusatzbeitrag: zusatz,
      childrenUnder25: children,
      childlessSurcharge,
      sachsen,
      midijobTotalBaseAnnual: sv.midijob ? sv.midijobTotalBaseAnnual : undefined,
      midijobEmployeeBaseAnnual: sv.midijob ? sv.midijobEmployeeBaseAnnual : undefined,
    });

    // (3) Soli + church tax on the FICTITIOUS Lohnsteuer (after the
    // Kinderfreibetrag is deducted from the zvE).
    const soli = soliAnnual(tax.fictitiousLohnsteuer, steuerklasse);
    const churchOn = input.deChurchTax ?? false;
    const churchLand: DeChurchLand = input.deChurchLand ?? "other";
    const church = churchOn ? churchTaxAnnual(tax.fictitiousLohnsteuer, churchLand) : 0;

    const taxPerPeriod = roundToCents(tax.lohnsteuer / periods);
    const soliPerPeriod = roundToCents(soli / periods);
    const churchPerPeriod = roundToCents(church / periods);

    const lines: PaycheckLineItem[] = [
      { label: "Gross pay (Brutto)", amountAnnual: input.annualGross, amountPerPeriod: grossPerPeriod, kind: "gross" },
      {
        label: `Lohnsteuer — ${DE_STEUERKLASSE_LABELS[steuerklasse]}`,
        amountAnnual: tax.lohnsteuer,
        amountPerPeriod: taxPerPeriod,
        kind: "tax",
        note: `Machine PAP (Anlage 1) on a zvE of €${tax.zve.toLocaleString("de-DE")} (gross − €1,230 Arbeitnehmer-Pauschbetrag − €36 Sonderausgaben-Pauschbetrag − €${tax.vorsorgepauschale.total.toLocaleString("de-DE")} Vorsorgepauschale${tax.entlastungsbetrag > 0 ? ` − €${tax.entlastungsbetrag.toLocaleString("de-DE")} Entlastungsbetrag` : ""}).`,
      },
      {
        label: "Solidaritätszuschlag (Soli)",
        amountAnnual: soli,
        amountPerPeriod: soliPerPeriod,
        kind: "tax",
        note: soli === 0
          ? `€0: the (fictitious) Lohnsteuer of €${tax.fictitiousLohnsteuer.toLocaleString("de-DE")} is below the Freigrenze of €${(steuerklasse === "III" ? DE_SOLI_FREIGRENZE_SPLITTING : DE_SOLI_FREIGRENZE_SINGLE).toLocaleString("de-DE")}.`
          : `5.5% of the (fictitious) Lohnsteuer, in the Gleitzone where it applies: the smaller of 5.5% of the tax and 11.9% of the amount above the €${(steuerklasse === "III" ? DE_SOLI_FREIGRENZE_SPLITTING : DE_SOLI_FREIGRENZE_SINGLE).toLocaleString("de-DE")} Freigrenze.`,
      },
    ];
    if (churchOn) {
      lines.push({
        label: `Kirchensteuer (${churchLand === "other" ? "9%" : "8%"} — ${churchLand === "BY" ? "Bayern" : churchLand === "BW" ? "Baden-Württemberg" : "other Länder"})`,
        amountAnnual: church,
        amountPerPeriod: churchPerPeriod,
        kind: "tax",
        note: "On the fictitious Lohnsteuer (after the Kinderfreibetrag). Church-tax capping (Kappung) is NOT modelled — see the warning below.",
      });
    }
    lines.push(
      {
        label: "Rentenversicherung (RV, pension) — employee 9.3%",
        amountAnnual: sv.rv,
        amountPerPeriod: roundToCents(sv.rv / periods),
        kind: "tax",
        note: `On pay up to the €${DE_BBG_RV_AV_ANNUAL.toLocaleString("de-DE")} ceiling (€8,450/month)${sv.midijob ? " — Midijob reduced base applies." : ""}.`,
      },
      {
        label: "Arbeitslosenversicherung (AV, unemployment) — employee 1.3%",
        amountAnnual: sv.av,
        amountPerPeriod: roundToCents(sv.av / periods),
        kind: "tax",
        note: `On pay up to the €${DE_BBG_RV_AV_ANNUAL.toLocaleString("de-DE")} ceiling${sv.midijob ? " — Midijob reduced base applies." : ""}.`,
      },
      {
        label: `Krankenversicherung (KV, health) — employee ${(7.3 + zusatz / 2).toFixed(2).replace(/\.00$/, "")}%`,
        amountAnnual: sv.kv,
        amountPerPeriod: roundToCents(sv.kv / periods),
        kind: "tax",
        note: `7.3% + half the Zusatzbeitrag (${(zusatz * 100).toFixed(2).replace(/\.00$/, "")}%), on pay up to the €${DE_BBG_KV_PV_ANNUAL.toLocaleString("de-DE")} ceiling (€5,812.50/month)${sv.midijob ? " — Midijob reduced base applies." : ""}.`,
      },
      {
        label: `Pflegeversicherung (PV, care) — employee ${(sv.pv > 0 && input.annualGross > 0 ? (sv.pv / Math.min(input.annualGross, DE_BBG_KV_PV_ANNUAL) * 100).toFixed(2).replace(/\.00$/, "") : "0")} %`,
        amountAnnual: sv.pv,
        amountPerPeriod: roundToCents(sv.pv / periods),
        kind: "tax",
        note: `${children === 0 ? (childlessSurcharge ? "Childless (23+): 2.4% — the 0.6pp surcharge is employee-only." : "Under 23 and childless: 1.8%, no surcharge.") : `${children} child${children > 1 ? "ren" : ""} under 25: ${(sv.pv / Math.min(input.annualGross, DE_BBG_KV_PV_ANNUAL) * 100).toFixed(2).replace(/\.00$/, "")}% (the rate falls 0.25pp per child from the second).`}${sachsen ? " Sachsen: +0.5pp employee." : ""} On pay up to the €${DE_BBG_KV_PV_ANNUAL.toLocaleString("de-DE")} ceiling${sv.midijob ? " — Midijob reduced base applies." : ""}.`,
      },
      {
        label: "Employer social insurance (paid on top)",
        amountAnnual: sv.employerTotal,
        amountPerPeriod: roundToCents(sv.employerTotal / periods),
        kind: "info",
        note: `RV €${sv.employerRv.toLocaleString("de-DE")} + AV €${sv.employerAv.toLocaleString("de-DE")} + KV €${sv.employerKv.toLocaleString("de-DE")} + PV €${sv.employerPv.toLocaleString("de-DE")} — paid by your employer on top of your pay, never deducted from take-home pay. (Unfallversicherung and the Insolvenzgeldumlage 0.15% are employer-only extras and are not included.)`,
      },
    );

    const netAnnual = roundToCents(input.annualGross - tax.lohnsteuer - soli - church - sv.employeeTotal);
    const netPerPeriod = roundToCents(netAnnual / periods);

    // Marginal rate on the next euro: §32a marginal + Soli marginal
    // (5.5% of the tax marginal above the Freigrenze, 11.9% inside
    // the Gleitzone) + church marginal (if on) + SV marginal (each
    // branch 0 above its ceiling; Midijob: the reduced base rises
    // 1.4316× as fast as the pay).
    const soliMarginalRate = (() => {
      const freigrenze = steuerklasse === "III" ? DE_SOLI_FREIGRENZE_SPLITTING : DE_SOLI_FREIGRENZE_SINGLE;
      const t = tax.fictitiousLohnsteuer;
      if (t <= freigrenze) return 0;
      return 0.119 * (t - freigrenze) < 0.055 * t ? 0.119 : 0.055;
    })();
    const churchMarginalRate = churchOn ? (churchLand === "other" ? 0.09 : 0.08) : 0;
    const svMarginal = (() => {
      const midijobSlope = sv.midijob ? 2000 / (2000 - 603) : 1;
      const rvAv = input.annualGross < DE_BBG_RV_AV_ANNUAL ? (0.093 + 0.013) * midijobSlope : 0;
      const kvPv = input.annualGross < DE_BBG_KV_PV_ANNUAL ? ((0.073 + zusatz / 2) + (sv.pv > 0 ? sv.pv / Math.min(input.annualGross, DE_BBG_KV_PV_ANNUAL) : 0)) * midijobSlope : 0;
      return rvAv + kvPv;
    })();
    const marginal = Math.round((tax.marginalTaxRate * (1 + soliMarginalRate + churchMarginalRate) + svMarginal) * 10000) / 10000;

    const warnings: string[] = [
      "PAP check: the BMF online calculator (bmf-steuerrechner.de) is an interactive form — its result was NOT run directly for this salary. These figures follow the machine PAP (Anlage 1) formulas and match the worked examples cross-checked against three independent PAP calculators (see the methodology page). If your payslip differs, check it against the BMF calculator before relying on this result.",
    ];
    if (sv.midijob) {
      warnings.push(
        "Midijob (Übergangsbereich): factor F 2026 = 0.6619 is published by BMAS under §20 Abs. 2a SGB IV and was corroborated by five independent sources citing BMAS/Deutsche Rentenversicherung, but it was NOT read directly on a BMAS page in this session. The Vorsorgepauschale here is computed from the reduced assessment bases (your actual contributions) — an approximation. Cross-check a Midijob result against your payslip or the BMF calculator.",
      );
    }
    if (churchOn) {
      warnings.push("Church-tax capping (Kappung, roughly 2.75–4% of the zvE) varies by Land and church and is NOT modelled — if it applies to you, your church tax will be lower than shown here. Bavaria has no cap.");
    }
    if (steuerklasse === "III" || steuerklasse === "V") {
      warnings.push(`Steuerklasse ${steuerklasse} is the splitting tariff for YOUR pay only. Your spouse is taxed separately in Steuerklasse ${steuerklasse === "III" ? "V" : "III"} — run this calculator for their pay too and add the two results for the household total. The couple's combined withholding depends on both incomes; no spouse's income is assumed here.`);
    }
    if (steuerklasse === "IV") {
      warnings.push("Steuerklasse IV uses the Grundtarif for your own pay. The optional Faktorverfahren (which splits the couple's tax by income share) is not modelled — with the factor, your monthly withholding can be lower and your spouse's higher.");
    }
    if (input.annualGross > DE_JAEG_ANNUAL) {
      warnings.push(`Your pay is above the Jahresarbeitsentgeltgrenze (€${DE_JAEG_ANNUAL.toLocaleString("de-DE")}/yr), so you may opt for private health insurance (PKV) instead of the statutory fund. This result assumes statutory health insurance (GKV) at the Zusatzbeitrag entered above — PKV is not modelled.`);
    }
    if (steuerklasse === "II" && children > 0) {
      warnings.push("Steuerklasse II assumes the other parent's half of the Kinderfreibetrag is transferred to you (sole custody) for the Soli/church-tax base — €9,756 per child instead of €4,878. If the other parent claims their half, your Soli and church tax will be slightly higher.");
    }
    if (children === 0 && !childlessSurcharge) {
      warnings.push("Childless PV surcharge switched off — this assumes you are under 23. From age 23 the childless surcharge (+0.6pp PV, employee only) applies.");
    }

    const assumptions: string[] = [
      `Calendar year 2026 (1 January – 31 December); ${DE_STEUERKLASSE_LABELS[steuerklasse]}; pay frequency: ${input.frequency} (${periods} periods). Pay in Germany is monthly as standard; monthly figures are the annual PAP amounts divided by 12 — a payroll run computes the monthly Lohnsteuer directly from the monthly zvE, so a payslip can differ by a few euros over the year.`,
      `Lohnsteuer (machine PAP, Anlage 1): gross − €1,230 Arbeitnehmer-Pauschbetrag − €36 Sonderausgaben-Pauschbetrag − €${tax.vorsorgepauschale.total.toLocaleString("de-DE")} Vorsorgepauschale (RV €${tax.vorsorgepauschale.rvPart.toLocaleString("de-DE")} + KV/PV €${tax.vorsorgepauschale.kvPvPart.toLocaleString("de-DE")}${tax.vorsorgepauschale.avPart > 0 ? ` + AV €${tax.vorsorgepauschale.avPart.toLocaleString("de-DE")}` : ""})${tax.entlastungsbetrag > 0 ? ` − €${tax.entlastungsbetrag.toLocaleString("de-DE")} Entlastungsbetrag` : ""} = zvE €${tax.zve.toLocaleString("de-DE")}, then the §32a tariff (14% rising to 24% to €17,799, 24% to 42% to €69,878, 42% to €277,825, 45% above), rounded down to whole euros.`,
      `Social insurance (employee): RV 9.3% and AV 1.3% to the €${DE_BBG_RV_AV_ANNUAL.toLocaleString("de-DE")} ceiling; KV ${(7.3 + zusatz / 2).toFixed(2).replace(/\.00$/, "")}% (7.3% + half the ${(zusatz * 100).toFixed(2).replace(/\.00$/, "")}% Zusatzbeitrag) and PV to the €${DE_BBG_KV_PV_ANNUAL.toLocaleString("de-DE")} ceiling. The Vorsorgepauschale uses the REDUCED KV rate 7.0% — not the 7.3% actually paid — which is why the table PAP (which ignores the childless PV surcharge there) gives a higher Lohnsteuer.`,
      `Soli: 5.5% of the fictitious Lohnsteuer (after the Kinderfreibetrag of €${tax.kinderfreibetrag.toLocaleString("de-DE")} is deducted from the zvE), only above the €${(steuerklasse === "III" ? DE_SOLI_FREIGRENZE_SPLITTING : DE_SOLI_FREIGRENZE_SINGLE).toLocaleString("de-DE")} Freigrenze, with the 11.9% Gleitzone.${churchOn ? ` Kirchensteuer: ${churchLand === "other" ? "9%" : "8%"} of the same fictitious Lohnsteuer.` : " No church tax: the toggle is off."}`,
      "Single employer, single job, same pay every month, full calendar year; no other income, no Freibetrag/Hinzurechnungsbetrag on the Lohnsteuerkarte, no taxable benefits, no Einmalzahlung (13th month / bonus).",
    ];
    if (sv.midijob) {
      assumptions.push(`Midijob (Übergangsbereich): monthly pay €${monthlyGross.toFixed(2)} is between €603.01 and €2,000, so social insurance is charged on the reduced bases — total base €${(sv.midijobTotalBaseAnnual / 12).toFixed(2)}/month, employee base €${(sv.midijobEmployeeBaseAnnual / 12).toFixed(2)}/month (factor F 2026 = 0.6619, §20 Abs. 2a SGB IV). Lohnsteuer is charged on the actual gross pay.`);
    }

    return {
      country: "DE",
      jurisdiction: "DE",
      taxYear: DE_2026_TAX_YEAR,
      currency: "EUR",
      grossAnnual: input.annualGross,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: tax.lohnsteuer,
      annualWithholding: tax.lohnsteuer,
      marginalRate: marginal,
      effectiveRate: input.annualGross > 0 ? roundToCents((tax.lohnsteuer + soli + church + sv.employeeTotal) / input.annualGross) : 0,
      ssCapPaycheck: null,
      deLohnsteuerAnnual: tax.lohnsteuer,
      deSoliAnnual: soli,
      deChurchTaxAnnual: church,
      deSvEmployeeAnnual: sv.employeeTotal,
      deSvEmployerAnnual: sv.employerTotal,
      deMidijob: sv.midijob,
      deVorsorgepauschaleAnnual: tax.vorsorgepauschale.total,
      deZve: tax.zve,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: DE_2026_DATASET_VERSION,
      verifiedAt: DE_2026_VERIFIED_AT,
      sources: DE_2026_SOURCES,
      assumptions,
      exclusions: [
        "Steuerklasse VI (second or further job) — the special §39b formula is not implemented; it throws instead of showing a wrong figure.",
        "Minijobs (≤ €603/month) — a separate regime, not modelled; it throws instead of showing a wrong figure.",
        "Church-tax capping (Kappung) — varies by Land and church, not modelled.",
        "Private health insurance (PKV) above the €77,400 Jahresarbeitsentgeltgrenze — GKV is assumed.",
        "Steuerklasse IV Faktorverfahren, sonstige Bezüge / 13th month / Weihnachtsgeld (taxed as a one-off payment under §39b Abs. 3), Fünftelregelung, and the employer extras (Unfallversicherung, Insolvenzgeldumlage 0.15%).",
        "Kinderfreibetrag / Kindergeld Günstigerprüfung at assessment — the Kinderfreibetrag here only lowers the Soli/church-tax base, as in withholding; the annual return may favour Kindergeld instead.",
        "Overtime is contractual in Germany — there is no statutory premium. Overtime pay is fully taxable and subject to social insurance; use the overtime helper with your contract multiplier. The Arbeitszeitgesetz caps the average working week at 48 hours.",
        "Employer social insurance — shown as an employer cost above, never deducted from take-home pay.",
      ],
      warnings,
      state: { code: null, name: "Germany — single national system", status: "federal-only", stateTaxAnnual: 0, stateTaxPerPeriod: 0 },
    };
  },
};

// ------------------------------------------------------------ FR adapter ---

export const frAdapter: CountryAdapter = {
  info: countryInfo("FR"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== FR_2026_TAX_YEAR) {
      throw new Error(`France engine supports calendar year ${FR_2026_TAX_YEAR} only (requested ${input.taxYear}). 2027 figures are draft only (projet de loi de finances pour 2027, not voted at verification time) — no 2027 mode.`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency !== "monthly" && input.frequency !== "weekly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not a French pay frequency — pay in France is monthly as standard; weekly is offered as the annual figures divided by 52.`,
      );
    }
    const household: FrHousehold = input.frHousehold ?? "single";
    const children = Math.max(0, Math.floor(input.frChildren ?? 0));
    if (household === "single" && children > 0) {
      throw new Error(
        "A single person with children is a single parent (parent isolé) — select 'single-parent' so the extra half-part and the €4,262 first-child QF cap apply.",
      );
    }
    const cadre = input.frCadre ?? false;
    const month = input.frMonth ?? 1;
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new Error("Month must be a whole number between 1 and 12.");
    }
    const pasMode = input.frPasMode ?? "personnalise";

    // Overtime pay is ADDITIONAL to the base salary entered — the
    // annual gross below is the base salary plus the overtime pay.
    const otHoursWeekly = input.frOtHoursWeekly ?? 0;
    const otHourlyRate = input.frOtHourlyRate ?? 0;
    if (otHoursWeekly < 0 || otHourlyRate < 0) {
      throw new Error("Overtime hours and hourly rate must be non-negative.");
    }
    if (otHoursWeekly > 0 && otHourlyRate <= 0) {
      throw new Error("Enter your ordinary gross hourly rate to value the overtime hours.");
    }
    const ot = otHoursWeekly > 0
      ? overtimePayFR({ hourlyRate: otHourlyRate, overtimeHoursWeekly: otHoursWeekly })
      : null;
    const grossAnnual = roundToCents(input.annualGross + (ot?.overtimePayAnnual ?? 0));
    const grossPerPeriod = roundToCents(grossAnnual / periods);

    // (1) Employee contributions on the monthly brut (12 equal months).
    const monthlyBrut = grossAnnual / 12;
    const contribMonthly = employeeContributionsMonthly(monthlyBrut, cadre);
    const contribAnnual = roundToCents(contribMonthly.total * 12);
    const netAvantImpotAnnual = roundToCents(contribMonthly.netAvantImpot * 12);
    const netImposableAnnual = roundToCents(contribMonthly.netImposable * 12);
    const netImposableMonthly = contribMonthly.netImposable;

    // (2) Overtime exemption (CGI art. 81 quater): the overtime pay's
    // share of the net imposable, capped at €7,500/yr.
    const otNetImposable = ot && grossAnnual > 0
      ? roundToCents((ot.overtimePayAnnual / grossAnnual) * netImposableAnnual)
      : 0;
    const otExempt = ot ? Math.min(otNetImposable, FR_OT_EXEMPTION_CAP) : 0;

    // (3) RNI: net imposable − exempt overtime, then the 10%
    // abattement (min €509, max €14,555).
    const niAfterOt = roundToCents(netImposableAnnual - otExempt);
    const abattement = Math.min(
      Math.max(roundToCents(FR_ABATTEMENT_RATE * niAfterOt), FR_ABATTEMENT_MIN),
      FR_ABATTEMENT_MAX,
      niAfterOt,
    );
    const tax = incomeTaxAnnualFR({ rni: niAfterOt - abattement, household, children });

    // (4) PAS — withholding ON ACCOUNT. Personnalisé ≈ IR ÷ 12;
    // neutre from the métropole grid on the monthly net imposable.
    const pasPersonnaliseMonthly = roundToCents(tax.irNet / 12);
    const pasNeutreRate = pasDefaultRate(netImposableMonthly);
    const pasNeutreMonthly = roundToCents(pasNeutreRate * netImposableMonthly);
    const pasMonthly = pasMode === "neutre" ? pasNeutreMonthly : pasPersonnaliseMonthly;
    const pasAnnual = roundToCents(pasMonthly * 12);

    const netAnnual = roundToCents(netAvantImpotAnnual - pasAnnual);
    const netPerPeriod = roundToCents(netAnnual / periods);

    // Marginal rate on the next euro of gross: the employee
    // contributions on that euro, plus the barème marginal rate on
    // the RNI it creates (× 0.9 for the abattement, on the net
    // imposable that euro creates).
    const svMarginal = (() => {
      let rate = 0.004; // vieillesse déplafonnée, whole salary
      if (monthlyBrut <= FR_PMASS_MONTHLY) rate += 0.069 + FR_AGIRC_ARRCO_T1_RATE + FR_CEG_T1_RATE;
      else if (monthlyBrut <= 8 * FR_PMASS_MONTHLY) rate += FR_AGIRC_ARRCO_T2_RATE + FR_CEG_T2_RATE + FR_CET_RATE;
      if (cadre && monthlyBrut <= 16020) rate += FR_APEC_RATE;
      rate += (FR_CSG_RATE + FR_CRDS_RATE) * (monthlyBrut <= 16020 ? FR_CSG_BASE_RATE : 1);
      return rate;
    })();
    const niFactor = 1 - svMarginal + (FR_CSG_RATE - 0.068 + FR_CRDS_RATE) * (monthlyBrut <= 16020 ? FR_CSG_BASE_RATE : 1);
    const marginal = Math.round((svMarginal + tax.marginalRate * 0.9 * niFactor) * 10000) / 10000;

    const lines: PaycheckLineItem[] = [
      { label: "Gross pay (salaire brut)", amountAnnual: grossAnnual, amountPerPeriod: grossPerPeriod, kind: "gross", note: ot ? `Base salary €${input.annualGross.toLocaleString("fr-FR")} + overtime pay €${ot.overtimePayAnnual.toLocaleString("fr-FR")} (${ot.overtimeHoursAnnual} h/year: first 8 h/week at 1.25×, the rest at 1.5×).` : undefined },
      {
        label: `Impôt sur le revenu — prélèvement à la source (${pasMode === "neutre" ? "taux neutre" : "taux personnalisé"})`,
        amountAnnual: pasAnnual,
        amountPerPeriod: pasMonthly,
        kind: "tax",
        note: pasMode === "neutre"
          ? `Taux neutre ${(pasNeutreRate * 100).toFixed(1).replace(/\.0$/, "")}% on the monthly net imposable of €${netImposableMonthly.toLocaleString("fr-FR")} (métropole grid, from 1 May 2026). Withholding on account — your annual IR is €${tax.irNet.toLocaleString("fr-FR")}, computed on the return and regularised.`
          : `Taux personnalisé ≈ annual IR ÷ 12. Your annual IR is €${tax.irNet.toLocaleString("fr-FR")} (barème on ${tax.parts} part${tax.parts > 1 ? "s" : ""}, RNI €${tax.rni.toLocaleString("fr-FR")}); the PAS is withholding on account, regularised on the return.`,
      },
      {
        label: "Vieillesse plafonnée (6.90%)",
        amountAnnual: roundToCents(contribMonthly.vieillessePlafonnee * 12),
        amountPerPeriod: contribMonthly.vieillessePlafonnee,
        kind: "tax",
        note: `On pay up to 1 PMSS (€${FR_PMASS_MONTHLY.toLocaleString("fr-FR")}/mo).`,
      },
      {
        label: "Vieillesse déplafonnée (0.40%)",
        amountAnnual: roundToCents(contribMonthly.vieillesseDeplafonnee * 12),
        amountPerPeriod: contribMonthly.vieillesseDeplafonnee,
        kind: "tax",
        note: "On the whole salary.",
      },
      {
        label: `Retraite complémentaire Agirc-Arrco + CEG${monthlyBrut > FR_PMASS_MONTHLY ? " + CET" : ""}`,
        amountAnnual: roundToCents(contribMonthly.retraiteComplementaire * 12),
        amountPerPeriod: contribMonthly.retraiteComplementaire,
        kind: "tax",
        note: monthlyBrut > FR_PMASS_MONTHLY
          ? "Agirc-Arrco 3.15% + CEG 0.86% up to 1 PMSS; 8.64% + CEG 1.08% + CET 0.14% from 1 to 8 PMSS."
          : "Agirc-Arrco 3.15% + CEG 0.86% on pay up to 1 PMSS (€4,005/mo).",
      },
    ];
    if (cadre && contribMonthly.apec > 0) {
      lines.push({
        label: "APEC (0.024% — cadres)",
        amountAnnual: roundToCents(contribMonthly.apec * 12),
        amountPerPeriod: contribMonthly.apec,
        kind: "tax",
        note: "Cadres only, on pay up to 4 PMSS (€16,020/mo).",
      });
    }
    lines.push(
      {
        label: "CSG (9.2%)",
        amountAnnual: roundToCents(contribMonthly.csg * 12),
        amountPerPeriod: contribMonthly.csg,
        kind: "tax",
        note: `On 98.25% of the brut (up to €192,240/yr). 6.8 pts are deductible from taxable income; 2.4 pts (€${contribMonthly.csgNonDeductible.toLocaleString("fr-FR")}/mo) are not.`,
      },
      {
        label: "CRDS (0.5%)",
        amountAnnual: roundToCents(contribMonthly.crds * 12),
        amountPerPeriod: contribMonthly.crds,
        kind: "tax",
        note: "On the same base as the CSG; not deductible.",
      },
      {
        label: `Impôt sur le revenu — annual liability (${pasMode === "neutre" ? "taux personnalisé" : "taux neutre"} for comparison)`,
        amountAnnual: pasMode === "neutre" ? tax.irNet : roundToCents(pasNeutreMonthly * 12),
        amountPerPeriod: pasMode === "neutre" ? pasPersonnaliseMonthly : pasNeutreMonthly,
        kind: "info",
        note: pasMode === "neutre"
          ? `At your household's taux personnalisé you would pay €${pasPersonnaliseMonthly.toLocaleString("fr-FR")}/mo — the annual IR is €${tax.irNet.toLocaleString("fr-FR")} either way; the PAS mode only changes the timing.`
          : `At the taux neutre you would pay €${pasNeutreMonthly.toLocaleString("fr-FR")}/mo (${(pasNeutreRate * 100).toFixed(1).replace(/\.0$/, "")}% of the monthly net imposable) — the annual IR is €${tax.irNet.toLocaleString("fr-FR")} either way; the PAS mode only changes the timing.`,
      },
    );

    const warnings: string[] = [];
    if (tax.qfCapped) {
      warnings.push(`Quotient familial capped (plafonnement): the advantage of your ${tax.parts} parts over the base ${household === "couple" ? 2 : 1} part${household === "couple" ? "s" : ""} exceeded the cap (€1,807 per demi-part${household === "single-parent" ? ", €4,262 for a single parent's first child" : ""}), so your IR is €${tax.irBrut.toLocaleString("fr-FR")} instead of the uncapped figure.`);
    }
    if (month < 5) {
      warnings.push("The taux neutre grid shown applies from 1 May 2026 (BOFiP BOI-BAREME-000037). For January–April 2026 a different grid applied — the neutre figure for those months may differ slightly.");
    }
    if (ot) {
      warnings.push("Overtime contribution reduction (Code de la sécurité sociale L241-17): the rates and conditions were not verified, so it is NOT modelled — your overtime pay is charged the ordinary employee contributions here, and your real payslip may be slightly higher. The IR exemption (up to €7,500/yr) IS applied.");
    }
    if ((household === "couple" && tax.rni > 500000) || (household !== "couple" && tax.rni > 250000)) {
      warnings.push("CDHR (contribution différentielle sur les hauts revenus, 20% minimum tax above €250,000 RFR single / €500,000 couple) is not modelled — it was seen only in secondary summaries. Above those thresholds your IR will be understated.");
    }
    if (monthlyBrut > 0 && monthlyBrut < smicMonthlyBrut(month)) {
      warnings.push(`Your monthly brut (€${monthlyBrut.toFixed(2)}) is below the full-time SMIC for ${smicPeriodLabel(month)}. That is normal for part-time work — the SMIC is a 35-hour-week figure — but check your hours if you work full time.`);
    }

    const assumptions: string[] = [
      `Calendar year 2026 (1 January – 31 December); household: ${FR_HOUSEHOLD_LABELS[household]}${children > 0 ? `, ${children} child${children > 1 ? "ren" : ""}` : ""} (${tax.parts} part${tax.parts > 1 ? "s" : ""}); ${cadre ? "cadre" : "non-cadre"}; pay frequency: ${input.frequency} (${periods} periods). Pay in France is monthly as standard; monthly figures are the annual amounts divided by 12.`,
      "Barème 2026 (loi 2026-103) — the 2026 barème taxes 2025 income declared in 2026; it is applied here to the salary entered as the year's income, as the official impots.gouv.fr simulator does for the current year. Rates per part: 0% to €11,600, 11% to €29,579, 30% to €84,577, 41% to €181,917, 45% above.",
      `Employee contributions on the monthly brut: vieillesse 6.90% up to 1 PMSS (€4,005/mo) + 0.40% on the whole salary; retraite complémentaire Agirc-Arrco + CEG (+ CET above 1 PMSS)${cadre ? "; APEC 0.024% (cadres, up to 4 PMSS)" : ""}; CSG 9.2% + CRDS 0.5% on 98.25% of the brut (up to €192,240/yr). Employee maladie and chômage are 0% — employer-only.`,
      `Salaire net imposable €${netImposableAnnual.toLocaleString("fr-FR")}/yr (net avant impôt + CSG non déductible + CRDS); abattement 10% frais professionnels €${abattement.toLocaleString("fr-FR")}${otExempt > 0 ? `; overtime IR exemption €${otExempt.toLocaleString("fr-FR")} (capped at €7,500/yr)` : ""}; revenu net imposable €${tax.rni.toLocaleString("fr-FR")}.`,
      `Impôt sur le revenu €${tax.irNet.toLocaleString("fr-FR")}/yr (impôt brut €${tax.irBrut.toLocaleString("fr-FR")}${tax.decoteAmount > 0 ? `, décote €${tax.decoteAmount.toLocaleString("fr-FR")}` : ", no décote"}${tax.qfCapped ? ", QF cap applied" : ""}). PAS is withholding on account — the annual IR is computed on the return and regularised; the taux neutre is not your final tax.`,
      `SMIC period for the month entered: ${smicPeriodLabel(month)}. The SMIC changed three times in 2026 — a single SMIC figure would be wrong.`,
      "Single employer, single job, same pay every month, full calendar year; no other income, no tax reductions or credits (donations, childcare, etc.) beyond the abattement and the overtime exemption.",
    ];
    if (ot) {
      assumptions.push(`Overtime: ${ot.overtimeHoursAnnual} h/year above the 35 h legal week at €${otHourlyRate}/h — first 8 h/week at 1.25×, the rest at 1.5× — overtime pay €${ot.overtimePayAnnual.toLocaleString("fr-FR")}/yr, of which €${otExempt.toLocaleString("fr-FR")} is exempt from IR (CGI art. 81 quater, cap €7,500/yr of net taxable overtime pay). Exempt pay still counts in the revenu fiscal de référence.`);
    }

    return {
      country: "FR",
      jurisdiction: "FR",
      taxYear: FR_2026_TAX_YEAR,
      currency: "EUR",
      grossAnnual,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: tax.irNet,
      annualWithholding: pasAnnual,
      marginalRate: marginal,
      effectiveRate: grossAnnual > 0 ? roundToCents((tax.irNet + contribAnnual) / grossAnnual) : 0,
      ssCapPaycheck: null,
      frIrAnnual: tax.irNet,
      frPasPersonnaliseMonthly: pasPersonnaliseMonthly,
      frPasNeutreMonthly: pasNeutreMonthly,
      frNetImposableAnnual: netImposableAnnual,
      frRniAnnual: tax.rni,
      frParts: tax.parts,
      frQfCapped: tax.qfCapped,
      frOtExemptAnnual: otExempt,
      frAbattementAnnual: abattement,
      frDecoteAnnual: tax.decoteAmount,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: FR_2026_DATASET_VERSION,
      verifiedAt: FR_2026_VERIFIED_AT,
      sources: FR_2026_SOURCES,
      assumptions,
      exclusions: [
        "Alsace-Moselle employee maladie surcharge (1.30%, reported by secondary sources only — unverified and not modelled).",
        "Overtime employee contribution reduction (Code de la sécurité sociale L241-17) — rates/conditions unverified, not modelled; see the warning above.",
        "CDHR (20% minimum tax on very high incomes) — unverified, not modelled; see the warning above.",
        "PAS taux neutre grids for overseas departments (Guadeloupe/Réunion/Martinique, Guyane/Mayotte) — métropole grid only.",
        "Tax reductions and credits (donations, childcare, home services, etc.) and the frais réels alternative to the 10% abattement.",
        "Mutuelle / prévoyance (employer-specific, a user input — not modelled) and the 13th month (not statutory — only if your contract or collective agreement provides it).",
        "Employer social insurance (maladie, chômage, allocations familiales, etc.) — an employer cost, never deducted from take-home pay.",
        "Overtime is banded (+25% 36–43 h, +50% from 44 h) — there is no flat 1.5× in France. A collective agreement may set other rates (minimum 10%).",
      ],
      warnings,
      state: { code: null, name: "France — single national system", status: "federal-only", stateTaxAnnual: 0, stateTaxPerPeriod: 0 },
    };
  },
};

// ------------------------------------------------------------ NL adapter ---

export const nlAdapter: CountryAdapter = {
  info: countryInfo("NL"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== NL_2026_TAX_YEAR) {
      throw new Error(`Netherlands engine supports calendar year ${NL_2026_TAX_YEAR} only (requested ${input.taxYear}). 2027 figures are not law — no 2027 mode.`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency !== "monthly" && input.frequency !== "four-weekly" && input.frequency !== "weekly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not a Netherlands pay frequency — pay in the Netherlands is monthly as standard (also 4-weekly); weekly is offered as the annual figures divided by 52.`,
      );
    }
    const aowStatus: NlAowStatus = input.nlAowStatus ?? "below";
    if (aowStatus === "transition") {
      throw new Error(
        "Reaching AOW age during 2026 is not supported yet — the first-bracket rate in the transition year is month-dependent (Belastingdienst month table) and was not verified. No estimate is shown rather than applying the 17.85% AOW-age rate for the whole year.",
      );
    }
    const vakantiegeldIncluded = input.nlVakantiegeldIncluded ?? true;
    const pension = input.nlPensionAnnual ?? 0;
    if (pension < 0) throw new Error("Pension contribution must be non-negative.");
    const ruling30 = input.nlRuling30 ?? false;

    // Overtime pay is ADDITIONAL to the base salary entered.
    const otHoursWeekly = input.nlOtHoursWeekly ?? 0;
    const otHourlyRate = input.nlOtHourlyRate ?? 0;
    const otMultiplier = input.nlOtMultiplier ?? 1;
    if (otHoursWeekly < 0 || otHourlyRate < 0) {
      throw new Error("Overtime hours and hourly rate must be non-negative.");
    }
    if (otHoursWeekly > 0 && otHourlyRate <= 0) {
      throw new Error("Enter your ordinary gross hourly rate to value the overtime hours.");
    }
    const ot = otHoursWeekly > 0
      ? overtimePayNL({ hourlyRate: otHourlyRate, overtimeHoursWeekly: otHoursWeekly, multiplier: otMultiplier })
      : null;

    // (1) Gross cash pay: the salary entered, plus vakantiegeld when
    // the salary excludes it, plus overtime pay.
    const baseSalary = input.annualGross;
    const vakantiegeld = vakantiegeldIncluded
      ? vakantiegeldInsideAnnual(baseSalary)
      : vakantiegeldAnnual(baseSalary);
    const grossAnnual = roundToCents(baseSalary + (vakantiegeldIncluded ? 0 : vakantiegeld) + (ot?.overtimePayAnnual ?? 0));
    const grossPerPeriod = roundToCents(grossAnnual / periods);
    if (pension > grossAnnual) {
      throw new Error("Pension contribution cannot exceed your annual gross pay.");
    }

    // (2) Taxable wage: gross cash pay − pension, then the 30%
    // ruling (30% tax-free, capped at €78,600) if the toggle is on.
    // The ruling's threshold is checked on the taxable wage
    // EXCLUDING the reimbursement, inside ruling30TaxableWage.
    const rulingBase = roundToCents(grossAnnual - pension);
    const ruling = ruling30 ? ruling30TaxableWage({ grossAnnual: rulingBase, under30Masters: input.nlRuling30Under30Masters ?? false }) : null;
    const taxableWage = ruling ? ruling.taxableWage : rulingBase;

    // (3) Box 1 + heffingskortingen.
    const tax = incomeTaxAnnualNL({ taxableWage, aowStatus });

    // (4) Employer Zvw — an employer cost, never deducted.
    const employerZvw = employerZvwAnnual(grossAnnual);

    const taxPerPeriod = roundToCents(tax.tax / periods);
    const pensionPerPeriod = roundToCents(pension / periods);

    const lines: PaycheckLineItem[] = [
      { label: "Gross pay (bruto salaris)", amountAnnual: grossAnnual, amountPerPeriod: grossPerPeriod, kind: "gross", note: vakantiegeldIncluded ? `Salary as quoted, including vakantiegeld (8% = €${vakantiegeld.toLocaleString("nl-NL")} of it).` : `Salary €${baseSalary.toLocaleString("nl-NL")} excluding vakantiegeld + vakantiegeld 8% (€${vakantiegeld.toLocaleString("nl-NL")}).` },
      {
        label: "Box 1 income tax + national insurance (loonheffing)",
        amountAnnual: tax.tax,
        amountPerPeriod: taxPerPeriod,
        kind: "tax",
        note: `Box 1 on a taxable wage of €${taxableWage.toLocaleString("nl-NL")}: €${tax.taxBeforeCredits.toLocaleString("nl-NL")} before the credits, less the algemene heffingskorting (€${tax.algemene.toLocaleString("nl-NL")}) and the arbeidskorting (€${tax.arbeidskorting.toLocaleString("nl-NL")}). Annual liability — monthly withholding uses the loonbelastingtabellen and can differ by a few euros over the year.`,
      },
    ];
    if (pension > 0) {
      lines.push({
        label: "Pension contribution (employee)",
        amountAnnual: pension,
        amountPerPeriod: pensionPerPeriod,
        kind: "deduction",
        note: "Deducted from gross pay before Box 1 tax, into your pension scheme — it is not lost, and it reduces your taxable wage. The amount and the scheme are your employer's; this calculator takes it as an input, never a default %.",
      });
    }
    if (ruling) {
      lines.push({
        label: "30% ruling — tax-free part of the wage",
        amountAnnual: ruling.taxFreeAmount,
        amountPerPeriod: roundToCents(ruling.taxFreeAmount / periods),
        kind: "info",
        note: `30% of the wage is tax-free as extraterritorial-costs reimbursement${ruling.capped ? ", capped at the €78,600 WNT maximum" : ""}. Taxable wage excluding the reimbursement: €${ruling.taxableWage.toLocaleString("nl-NL")} (threshold €${(input.nlRuling30Under30Masters ? 36497 : 48013).toLocaleString("nl-NL")}). The ruling lasts max 5 years and your employer must apply to the Belastingdienst.`,
      });
    }
    lines.push(
      {
        label: "Vakantiegeld (holiday allowance, 8%)",
        amountAnnual: vakantiegeld,
        amountPerPeriod: roundToCents(vakantiegeld / periods),
        kind: "info",
        note: vakantiegeldIncluded
          ? "Already inside the salary quoted above — it is paid as a lump sum, usually in May/June, so your regular monthly pay is lower than the ÷12 average shown here."
          : "Added on top of the salary quoted — it is paid as a lump sum, usually in May/June, so your regular monthly pay is lower than the ÷12 average shown here.",
      },
      {
        label: "Employer Zvw (werkgeversheffing, 6.10% — employer cost)",
        amountAnnual: employerZvw,
        amountPerPeriod: roundToCents(employerZvw / periods),
        kind: "info",
        note: `Paid by your employer on top of your pay (on wages up to €${NL_ZVW_CAP_ANNUAL.toLocaleString("nl-NL")}/yr) — never deducted from take-home pay. The 4.85% Zvw withholding in Belastingdienst Table 12 does NOT apply to a regular employee's payslip, so it is not deducted here. Your own health-insurance premium is paid directly to your insurer and is not a payroll item.`,
      },
    );

    const netAnnual = roundToCents(grossAnnual - tax.tax - pension);
    const netPerPeriod = roundToCents(netAnnual / periods);

    const warnings: string[] = [
      "Per-pay figures are the ANNUAL Box 1 liability divided by the pay periods — they are NOT your employer's monthly loonheffing. Your employer withholds with the loonbelastingtabellen each payday (and one-off payments like vakantiegeld with the special-remuneration table, the bijzonder tarief); the annual return reconciles the difference.",
      "Monthly net is the annual net ÷ 12 (average). Your regular monthly pay is lower, because the vakantiegeld arrives as a lump sum, usually in May/June — it is not spread across the months.",
    ];
    if (!vakantiegeldIncluded && baseSalary / 12 > NL_VAKANTIEGELD_CEILING_MONTHLY) {
      warnings.push(`Your monthly salary (€${(baseSalary / 12).toFixed(2)}) is above €${NL_VAKANTIEGELD_CEILING_MONTHLY.toLocaleString("nl-NL")} — three times the minimum wage. The statutory 8% vakantiegeld is only guaranteed up to that ceiling; above it, the amount depends on your contract or CAO. This calculator applies 8% to the full salary, as most contracts and CAOs do — check your contract if it says otherwise.`);
    }
    if (ruling) {
      warnings.push("30% ruling: the 2027 change to 27% is reported in secondary sources only and was not verified on an official page — this calculator uses the 2026 rate of 30% and offers no 2027 mode.");
    }
    if (ruling?.capped) {
      warnings.push("30% ruling: the €78,600 WNT cap binds at this salary (30% of the wage would exceed it), so only €78,600 of the wage is tax-free.");
    }
    if (aowStatus !== "below") {
      warnings.push("AOW-age bracket 1 (17.85%) applies because you are at AOW age all year. If you reach AOW age DURING 2026, the first-bracket rate is month-dependent and is not modelled — this result does not apply to a transition year.");
    }
    if (ot && otHoursWeekly > 0) {
      warnings.push(`Overtime at ${otMultiplier.toFixed(2).replace(/\.00$/, "")}× — the multiplier comes from your contract or CAO; Dutch law sets no statutory overtime premium. The Working Hours Act caps hours at 12 per shift, 60 per week and an average of 48 per week over 16 weeks.`);
    }

    const assumptions: string[] = [
      `Calendar year 2026 (1 January – 31 December); ${aowStatus === "below" ? "below AOW age all year" : aowStatus === "at-aow" ? "at AOW age all year (born 1946 or later)" : "at AOW age all year, born before 1 Jan 1946"}; pay frequency: ${input.frequency} (${periods} periods). Pay in the Netherlands is monthly as standard; monthly figures are the annual amounts divided by 12.`,
      `Box 1 (werk en woning) on a taxable wage of €${taxableWage.toLocaleString("nl-NL")}: 35.75% to €${NL_BRACKET_1_LIMIT.toLocaleString("nl-NL")}${aowStatus === "born-before-1946" ? " (€41,123 at AOW age, born before 1946)" : ""}, 37.56% to €${NL_BRACKET_2_LIMIT.toLocaleString("nl-NL")}, 49.50% above. Bracket 1 is income tax 8.10% + national insurance 27.65% (AOW 17.90% + Anw 0.10% + Wlz 9.65%)${aowStatus === "below" ? "" : "; at AOW age bracket 1 is 17.85% (no AOW premium)"}. Brackets 2–3 are income tax only — the national-insurance cap is reached at €${NL_BRACKET_1_LIMIT.toLocaleString("nl-NL")}.`,
      `Heffingskortingen on the taxable wage: algemene heffingskorting €${tax.algemene.toLocaleString("nl-NL")} (max €3,115, phasing out 6.398% above €29,736, €0 at €78,426); arbeidskorting €${tax.arbeidskorting.toLocaleString("nl-NL")} (max €5,685 at €45,592, phasing out 6.510% above it, €0 at €132,920). Credits reduce the tax due, never below €0; they are applied from one employer only (loonheffingskorting).`,
      `Vakantiegeld (vakantiebijslag): 8% of gross wage, statutory minimum (WML art. 15), accrued June–May, paid usually in May/June, at least once a year, paid out on leaving. Salary entered ${vakantiegeldIncluded ? "INCLUDING" : "EXCLUDING"} vakantiegeld — gross cash pay €${grossAnnual.toLocaleString("nl-NL")} a year, of which €${vakantiegeld.toLocaleString("nl-NL")} is vakantiegeld.`,
      "No Zvw 4.85% employee deduction and no WW / WIA / ZW employee deduction: the Zvw werkgeversheffing (6.10%, capped at €79,409) and the UWV schemes (AWf / Aof / Wko) are employer-paid only. Your own health-insurance premium is paid directly to your insurer and is not a payroll item.",
      "Single employer, single job, same pay every period, full calendar year; no other income, no deductions beyond the pension amount entered above.",
    ];
    if (ruling) {
      assumptions.push(`30% ruling (optional toggle): 30% of the wage (€${ruling.taxFreeAmount.toLocaleString("nl-NL")}) is tax-free as extraterritorial-costs reimbursement${ruling.capped ? ", capped at the €78,600 WNT maximum" : ""}; taxable wage excluding the reimbursement €${ruling.taxableWage.toLocaleString("nl-NL")} (threshold €${(input.nlRuling30Under30Masters ? 36497 : 48013).toLocaleString("nl-NL")}${input.nlRuling30Under30Masters ? ", under 30 with a Dutch/equivalent master's degree" : ""}). Decision max 5 years, employer must apply to the Belastingdienst.`);
    }
    if (ot) {
      assumptions.push(`Overtime: ${ot.overtimeHoursAnnual} h/year at €${otHourlyRate}/h × ${otMultiplier.toFixed(2).replace(/\.00$/, "")} = €${ot.overtimePayAnnual.toLocaleString("nl-NL")}/yr (premium over the ordinary rate €${ot.overtimePremiumAnnual.toLocaleString("nl-NL")}). Overtime pay is ordinary taxable pay; the multiplier comes from your contract or CAO.`);
    }
    if (pension > 0) {
      assumptions.push(`Pension: employee contribution €${pension.toLocaleString("nl-NL")}/yr deducted from gross pay before Box 1 tax (scheme-specific — the amount and the scheme are your employer's; maximum pensionable wage €137,800 is a cap, not a rate).`);
    }

    return {
      country: "NL",
      jurisdiction: "NL",
      taxYear: NL_2026_TAX_YEAR,
      currency: "EUR",
      grossAnnual,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: tax.tax,
      annualWithholding: tax.tax,
      marginalRate: tax.marginalRate,
      // A rate, not money: round to 4 decimals (26.51% = 0.2651), not
      // to the cent — roundToCents would turn 0.2651 into 0.27.
      effectiveRate: grossAnnual > 0 ? Math.round((tax.tax / grossAnnual) * 10000) / 10000 : 0,
      ssCapPaycheck: null,
      nlBox1TaxAnnual: tax.taxBeforeCredits,
      nlAlgemeneAnnual: tax.algemene,
      nlArbeidskortingAnnual: tax.arbeidskorting,
      nlTaxableWage: taxableWage,
      nlVakantiegeldAnnual: vakantiegeld,
      nlPensionAnnual: pension,
      nlRuling30TaxFreeAnnual: ruling?.taxFreeAmount ?? 0,
      nlEmployerZvwAnnual: employerZvw,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: NL_2026_DATASET_VERSION,
      verifiedAt: NL_2026_VERIFIED_AT,
      sources: NL_2026_SOURCES,
      assumptions,
      exclusions: [
        "The AOW transition year (reaching AOW age during 2026) — the month-dependent first-bracket table is unverified and not modelled; the calculator refuses it rather than applying the 17.85% rate for the whole year.",
        "The special-remuneration table (bijzonder tarief) for one-off payments (vakantiegeld, 13th month, bonus) — a withholding timing difference only; the annual tax on those payments is the ordinary Box 1 + credits calculation.",
        "Other heffingskortingen (ouderenkorting, jonggehandicaptenkorting €923 and others) — only the algemene heffingskorting and the arbeidskorting are modelled.",
        "The 13th month / eindejaarsuitkering — not statutory; only if your contract, CAO or company practice provides it (enter it as part of the annual salary).",
        "The employee's own health-insurance premium (paid directly to the insurer, insurer-specific) and the Zvw 4.85% withholding (applies to specific non-regular-employee categories, not to a regular employee's payslip).",
        "Employer social insurance (Zvw 6.10% shown above as an employer cost; AWf low 2.74% / high 7.74%, Aof low 6.27% / high 7.63%, Wko surcharge 0.50%, Whk variable per employer decision) — an employer cost, never deducted from take-home pay.",
        "Overtime is contractual — there is no statutory premium in the Netherlands. The multiplier is a user input, never a hard-coded 1.5×.",
        "2027 rates and the reported 2027 change of the 30% ruling to 27% — not law / not verified on an official page, no 2027 mode.",
      ],
      warnings,
      state: { code: null, name: "Netherlands — single national system", status: "federal-only", stateTaxAnnual: 0, stateTaxPerPeriod: 0 },
    };
  },
};

// ------------------------------------------------------------ IT adapter ---

export const itAdapter: CountryAdapter = {
  info: countryInfo("IT"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== IT_2026_TAX_YEAR) {
      throw new Error(`Italy engine supports calendar year ${IT_2026_TAX_YEAR} only (requested ${input.taxYear}). 2027 figures are not law — no 2027 mode.`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency !== "monthly" && input.frequency !== "weekly" && input.frequency !== "fortnightly" && input.frequency !== "four-weekly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not an Italy pay frequency — Italian pay is monthly as standard (also weekly / fortnightly / 4-weekly as the annual figures divided by the periods).`,
      );
    }
    const region: ItRegion = input.itRegion ?? "lombardia";
    const municipality: ItMunicipality = input.itMunicipality ?? "milano";
    const customRegionalRate = input.itCustomRegionalRatePercent ?? 0;
    const customMunicipalRate = input.itCustomMunicipalRatePercent ?? 0;
    const customMunicipalExemption = input.itCustomMunicipalExemption ?? 0;
    if (region === "custom" && customRegionalRate <= 0) {
      throw new Error("Enter the regional surcharge rate you verified (in percent, e.g. 1.23) — the calculator does not guess a rate for a region whose 2026 bands were not verified.");
    }
    if (municipality === "custom" && customMunicipalRate <= 0) {
      throw new Error("Enter the municipal surcharge rate you verified (in percent, e.g. 0.8) — the calculator does not guess a rate for a comune whose 2026 delibera was not verified.");
    }
    const mensilita = input.itMensilita ?? 13;
    const children21to29 = input.itChildren21to29 ?? 0;
    if (children21to29 < 0 || !Number.isInteger(children21to29)) {
      throw new Error("The number of children aged 21–29 must be a whole number of 0 or more.");
    }

    // Overtime pay is ADDITIONAL to the salary entered.
    const otHoursWeekly = input.itOtHoursWeekly ?? 0;
    const otHourlyRate = input.itOtHourlyRate ?? 0;
    const otMultiplier = input.itOtMultiplier ?? 1;
    if (otHoursWeekly < 0 || otHourlyRate < 0) {
      throw new Error("Overtime hours and hourly rate must be non-negative.");
    }
    if (otHoursWeekly > 0 && otHourlyRate <= 0) {
      throw new Error("Enter your ordinary gross hourly rate to value the overtime hours.");
    }
    const ot = otHoursWeekly > 0
      ? overtimePayIT({ hourlyRate: otHourlyRate, overtimeHoursWeekly: otHoursWeekly, multiplier: otMultiplier })
      : null;

    // (1) RAL: the salary entered, plus overtime pay.
    const grossAnnual = roundToCents(input.annualGross + (ot?.overtimePayAnnual ?? 0));

    // (2) INPS, then the imponibile.
    const inps = inpsAnnual({ ral: grossAnnual, variant: input.itInpsVariant ?? "standard", post1995: input.itPost1995 ?? true });
    const imponibile = roundToCents(grossAnnual - inps.total);

    // (3)–(6) IRPEF lorda, detrazioni, cuneo, trattamento integrativo.
    const irpef = irpefLordaAnnual(imponibile);
    const detrLavoro = detrazioneLavoroDipendente(imponibile);
    const detrChildren = childrenDetrazioneAnnual({ reddito: imponibile, children21to29 });
    const cuneo = cuneoFiscaleAnnual({ reddito: imponibile, employmentIncome: grossAnnual });
    const trattamento = trattamentoIntegrativoAnnual({
      reddito: imponibile,
      impostaLorda: irpef.total,
      detrazioneLavoro: detrLavoro,
      altreDetrazioni: cuneo.ulterioreDetrazione + detrChildren,
    });
    const irpefNetta = Math.max(0, roundToCents(irpef.total - detrLavoro - cuneo.ulterioreDetrazione - detrChildren));

    // (8) Surtaxes on the same imponibile — not due when IRPEF netta is €0.
    const regionale = regionalSurchargeAnnual({
      region,
      imponibile,
      irpefNetta,
      customRatePercent: customRegionalRate,
    });
    const comunale = municipalSurchargeAnnual({
      municipality,
      imponibile,
      irpefNetta,
      customRatePercent: customMunicipalRate,
      customExemption: customMunicipalExemption,
    });

    // TFR — accrued, never paid monthly.
    const tfr = tfrAccruedAnnual(grossAnnual);

    // Monthly figures use the mensilità (netto ÷ 13 or ÷ 14); other
    // frequencies divide the annual amounts by the periods.
    const monthly = input.frequency === "monthly";
    const divisor = monthly ? mensilita : periods;
    const grossPerPeriod = roundToCents(grossAnnual / divisor);
    const netAnnual = roundToCents(grossAnnual - inps.total - irpefNetta - regionale - comunale + cuneo.sommaEsente + trattamento);
    const netPerPeriod = roundToCents(netAnnual / divisor);

    const inpsPerPeriod = roundToCents(inps.total / divisor);
    const irpefPerPeriod = roundToCents(irpefNetta / divisor);
    const regionalePerPeriod = roundToCents(regionale / divisor);
    const comunalePerPeriod = roundToCents(comunale / divisor);

    const lines: PaycheckLineItem[] = [
      { label: "Gross pay (RAL — retribuzione annua lorda)", amountAnnual: grossAnnual, amountPerPeriod: grossPerPeriod, kind: "gross", note: mensilita === 13 ? "The RAL already includes the 13th month (tredicesima), paid in December — the monthly figure is the annual net ÷ 13." : mensilita === 14 ? "The RAL already includes the 13th and 14th months — the monthly figure is the annual net ÷ 14." : "12 mensilità — no 13th month included; the monthly figure is the annual net ÷ 12." },
      {
        label: `INPS employee contributions (${(IT_INPS_RATES[input.itInpsVariant ?? "standard"] * 100).toFixed(2).replace(/\.00$/, "")}%)`,
        amountAnnual: inps.total,
        amountPerPeriod: inpsPerPeriod,
        kind: "tax",
        note: inps.ivsAdditional > 0
          ? `Base €${inps.base.toLocaleString("it-IT")} on a pensionable base of €${inps.pensionableBase.toLocaleString("it-IT")} + €${inps.ivsAdditional.toLocaleString("it-IT")} additional IVS (1% on pay above €56,224).${(input.itPost1995 ?? true) ? " Massimale €122,295 applies (first insured after 31 Dec 1995)." : " No massimale (first insured before 1 Jan 1996)."}` 
          : `On a pensionable base of €${inps.pensionableBase.toLocaleString("it-IT")}.${(input.itPost1995 ?? true) ? " Massimale €122,295 applies (first insured after 31 Dec 1995)." : " No massimale (first insured before 1 Jan 1996)."}`,
      },
      {
        label: "IRPEF netta (imposta sul reddito)",
        amountAnnual: irpefNetta,
        amountPerPeriod: irpefPerPeriod,
        kind: "tax",
        note: `IRPEF lorda €${irpef.total.toLocaleString("it-IT")} on an imponibile of €${imponibile.toLocaleString("it-IT")} (23% to €28,000, 33% to €50,000, 43% above), less the detrazione per lavoro dipendente (€${detrLavoro.toLocaleString("it-IT")})${cuneo.ulterioreDetrazione > 0 ? `, the cuneo ulteriore detrazione (€${cuneo.ulterioreDetrazione.toLocaleString("it-IT")})` : ""}${detrChildren > 0 ? ` and the children detrazione (€${detrChildren.toLocaleString("it-IT")})` : ""}.`,
      },
      {
        label: `Addizionale regionale — ${IT_REGION_LABELS[region]}`,
        amountAnnual: regionale,
        amountPerPeriod: regionalePerPeriod,
        kind: "tax",
        note: "Charged on the same imponibile as IRPEF, with no detrazioni of its own. Withheld the FOLLOWING year (Jan–Nov) — it is part of the annual liability shown here, not a deduction from this year's monthly pay.",
      },
      {
        label: `Addizionale comunale — ${municipality === "milano" ? "Milano" : municipality === "custom" ? "comune entered by you" : "none"}`,
        amountAnnual: comunale,
        amountPerPeriod: comunalePerPeriod,
        kind: "tax",
        note: municipality === "milano"
          ? `0.8% flat on the imponibile${imponibile <= IT_MILANO_COMUNALE_EXEMPTION ? ` — €0 here, because the imponibile (€${imponibile.toLocaleString("it-IT")}) does not exceed the €${IT_MILANO_COMUNALE_EXEMPTION.toLocaleString("it-IT")} exemption threshold.` : ", no exemption (imponibile above €23,000)." } Withheld the FOLLOWING year (Jan–Nov, plus a 30% acconto) — it is part of the annual liability shown here, not a deduction from this year's monthly pay.`
          : municipality === "custom"
            ? "Rate entered by you, on the imponibile. Withheld the FOLLOWING year (Jan–Nov, plus a 30% acconto) — part of the annual liability shown here, not a deduction from this year's monthly pay."
            : "Your comune does not levy a municipal surcharge, so none is charged.",
      },
    ];
    if (cuneo.sommaEsente > 0) {
      lines.push({
        label: "Cuneo fiscale — somma esente (tax-free)",
        amountAnnual: cuneo.sommaEsente,
        amountPerPeriod: roundToCents(cuneo.sommaEsente / divisor),
        kind: "info",
        note: "Tax-free amount added to your net (a fiscal benefit, not a contribution cut — INPS is charged in full, so your pension base is unaffected).",
      });
    }
    if (trattamento > 0) {
      lines.push({
        label: "Trattamento integrativo (ex Bonus Renzi)",
        amountAnnual: trattamento,
        amountPerPeriod: roundToCents(trattamento / divisor),
        kind: "info",
        note: "Up to €1,200/yr, tax-free, paid by your employer — NOT a flat €100/month: it is only due when the conditions in DL 3/2020 are met (see the assumptions).",
      });
    }
    lines.push({
      label: "TFR accrued (trattamento di fine rapporto, ≈ 6.91%)",
      amountAnnual: tfr,
      amountPerPeriod: roundToCents(tfr / divisor),
      kind: "info",
      note: "Accrued liability, paid on termination for any reason — NOT paid monthly, so it is not in your monthly net. Shown here so you can see what your employer is setting aside.",
    });

    // Marginal rate: IRPEF marginal + regional marginal + municipal
    // marginal. Detrazione / cuneo phase-outs are NOT in this figure.
    const regionalMarginal =
      region === "lazio"
        ? imponibile <= IT_SURTAX_LIMIT_2 ? 0.0173 : 0.0333
        : region === "custom"
          ? customRegionalRate / 100
          : regionalMarginalRate(region, imponibile);
    const municipalMarginal =
      municipality === "milano"
        ? imponibile > IT_MILANO_COMUNALE_EXEMPTION ? IT_MILANO_COMUNALE_RATE : 0
        : municipality === "custom"
          ? imponibile > customMunicipalExemption ? customMunicipalRate / 100 : 0
          : 0;
    const marginalRate = Math.round((irpef.marginal + regionalMarginal + municipalMarginal) * 10000) / 10000;
    const totalTaxAnnual = roundToCents(irpefNetta + regionale + comunale);

    const warnings: string[] = [
      "The addizionali (regional + municipal surcharges) are WITHHELD THE FOLLOWING YEAR, in 11 instalments from January to November (plus a 30% comunale acconto) — they are part of the annual liability in this result, not deductions from this year's monthly pay. Your 2026 monthly cash pay is higher than the ÷13 average shown here by roughly the surcharges ÷ 13; next year the 2026 surcharges will be withheld from your 2027 pay.",
      "Monthly figures are the annual net ÷ 13 (or ÷ 14 with a 14th month) — an average. The 13th month is paid in December, so your regular monthly pay is lower; the December payslip is higher.",
      "Per-pay figures are the ANNUAL liability divided by the pay periods — they are NOT your employer's monthly withholding. Your employer withholds IRPEF each payday as sostituto d'imposta and reconciles it at year end (conguaglio); the annual return reconciles any remaining difference.",
    ];
    if (region === "lazio" && imponibile > IT_SURTAX_LIMIT_2 && imponibile <= 30000) {
      warnings.push("Lazio: your imponibile is just above €28,000, where the regional surcharge jumps from 1.73% on the whole income (€484.40 at €28,000) to the ordinary scale (€692.43 at €28,001), softened only by the €60 detrazione (€632.43). One euro of extra income costs about €148 of extra regional surcharge at this threshold — a deductible charge (e.g. a pension contribution) that takes you back under €28,000 is worth checking.");
    }
    if (region === "lazio" && imponibile > IT_SURTAX_LIMIT_2) {
      warnings.push("Lazio: above €28,000 the ordinary scale applies from the first euro (1.73% to €15,000, 3.33% above) — the 1.73% whole-income rate only applies when the imponibile is €28,000 or less.");
    }
    if (imponibile > IT_HIGH_INCOME_DETRAZIONE_WARNING) {
      warnings.push("Your reddito is above €200,000: L. 199/2025 provides a proportional reduction of the detrazioni that cancels the benefit of the 33% band. The exact mechanism was not verified, so it is NOT modelled here — your detrazioni may be overstated and your IRPEF understated.");
    }
    if (ot && otHoursWeekly > 0) {
      warnings.push(`Overtime at ${otMultiplier.toFixed(2).replace(/\.00$/, "")}× — the multiplier comes from your CCNL; Italian law sets no statutory overtime premium. The 15% substitute tax on night/holiday/rest-day/shift supplements (L. 199/2025, up to €1,500/yr) was not verified for scope and is NOT applied — overtime pay is taxed here as ordinary income, so a real payslip may be slightly higher.`);
    }
    if (mensilita === 14) {
      warnings.push("14th month (quattordicesima): only if your CCNL provides it (e.g. Commercio/Terziario, Turismo, Alimentare — absent in Metalmeccanici). If your CCNL does not provide it, switch back to 13 mensilità.");
    }
    if (children21to29 > 0) {
      warnings.push("Children 21–29: the detrazione shown is the FULL amount — it is normally split 50/50 between parents, so if you share it, enter half the children or halve the amount in your own check. Children under 21 have no IRPEF detrazione (replaced by the INPS Assegno Unico, paid by INPS, not in the payslip).");
    }
    if (irpefNetta === 0) {
      warnings.push("Your IRPEF netta is €0, so no regional or municipal surcharge is due at all this year (surtaxes are only due when the IRPEF netta is above zero).");
    }

    const assumptions: string[] = [
      `Calendar year 2026 (1 January – 31 December); single, no dependants unless entered; resident in ${IT_REGION_LABELS[region]}${municipality === "milano" ? ", domiciled in Milano" : municipality === "custom" ? ", comune rate entered by you" : ", no municipal surcharge"}; pay frequency: ${input.frequency} (${periods} periods); ${mensilita} mensilità.`,
      `RAL (retribuzione annua lorda) €${grossAnnual.toLocaleString("it-IT")}${ot ? `, including overtime pay of €${ot.overtimePayAnnual.toLocaleString("it-IT")}` : ""}. INPS employee ${(IT_INPS_RATES[input.itInpsVariant ?? "standard"] * 100).toFixed(2).replace(/\.00$/, "")}% (€${inps.total.toLocaleString("it-IT")})${inps.ivsAdditional > 0 ? `, including the +1% IVS on pay above €56,224 (€${inps.ivsAdditional.toLocaleString("it-IT")})` : ""}; imponibile IRPEF €${imponibile.toLocaleString("it-IT")}.`,
      `IRPEF lorda €${irpef.total.toLocaleString("it-IT")}: 23% to €28,000, 33% to €50,000 (cut from 35% by Budget Law 2026, L. 199/2025), 43% above. Detrazione per lavoro dipendente €${detrLavoro.toLocaleString("it-IT")}${imponibile >= IT_DETRAZIONE_PLUS_65_MIN && imponibile <= IT_DETRAZIONE_PLUS_65_MAX ? " (including the +€65 for reddito €25,000–€35,000)" : ""} — the €690 / €1,380 minimum in art. 13 c. 1 attaches only to the ≤ €15,000 band and only binds for part-year work, so it does not floor the tapering bands; at €50,000 the detrazione is €0.`,
      cuneo.sommaEsente > 0
        ? `Cuneo fiscale: somma esente €${cuneo.sommaEsente.toLocaleString("it-IT")} added to the net tax-free (${grossAnnual <= IT_CUNEO_SOMMA_BAND_1_LIMIT ? "7.1%" : grossAnnual <= IT_CUNEO_SOMMA_BAND_2_LIMIT ? "5.3%" : "4.8%"} of the employment income — the band is chosen on the RAL, not on the imponibile).`
        : cuneo.ulterioreDetrazione > 0
          ? `Cuneo fiscale: ulteriore detrazione €${cuneo.ulterioreDetrazione.toLocaleString("it-IT")} from the IRPEF lorda (reddito €20,001–€40,000).`
          : "Cuneo fiscale: no somma esente and no ulteriore detrazione at this reddito (both end above €40,000).",
      `Trattamento integrativo €${trattamento.toLocaleString("it-IT")}/yr${trattamento > 0 ? " — due under DL 3/2020, paid by your employer, tax-free" : " — €0: it is only due when the gross tax exceeds the detrazioni (≤ €15,000) or the detrazioni exceed the gross tax (€15,001–€28,000), and never above €28,000"}.`,
      `Addizionale regionale €${regionale.toLocaleString("it-IT")} (${IT_REGION_LABELS[region]}) and addizionale comunale €${comunale.toLocaleString("it-IT")} (${municipality === "milano" ? "Milano 0.8%, exempt up to €23,000 imponibile" : municipality === "custom" ? "rate entered by you" : "none"}) — both on the same imponibile as IRPEF, with no detrazioni of their own, withheld the FOLLOWING year (Jan–Nov in 11 instalments, plus a 30% comunale acconto).`,
      `TFR accrued €${tfr.toLocaleString("it-IT")}/yr (≈ 6.91% of gross) — an accrued liability paid on termination, not in your monthly pay.`,
      "Single employer, single job, same pay every period, full calendar year; the salary is the only income; no oneri deducibili (deductible charges) beyond the INPS contributions.",
    ];
    if (ot) {
      assumptions.push(`Overtime: ${ot.overtimeHoursAnnual} h/year at €${otHourlyRate}/h × ${otMultiplier.toFixed(2).replace(/\.00$/, "")} = €${ot.overtimePayAnnual.toLocaleString("it-IT")}/yr (premium over the ordinary rate €${ot.overtimePremiumAnnual.toLocaleString("it-IT")}). Overtime pay is ordinary taxable income; the multiplier comes from your CCNL. D.Lgs. 66/2003: normal week 40 h, average max 48 h incl. overtime, 250 h/yr cap if the CCNL is silent.`);
    }
    if (detrChildren > 0) {
      assumptions.push(`Children 21–29: ${children21to29} dependant(s), detrazione €${detrChildren.toLocaleString("it-IT")} — the FULL amount (normally split 50/50 between parents).`);
    }

    return {
      country: "IT",
      jurisdiction: `IT-${region.toUpperCase()}`,
      taxYear: IT_2026_TAX_YEAR,
      currency: "EUR",
      grossAnnual,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: irpefNetta,
      annualWithholding: irpefNetta,
      marginalRate,
      // A rate, not money: round to 4 decimals, not to the cent.
      effectiveRate: grossAnnual > 0 ? Math.round((totalTaxAnnual / grossAnnual) * 10000) / 10000 : 0,
      ssCapPaycheck: null,
      itIrpefLordaAnnual: irpef.total,
      itIrpefNettaAnnual: irpefNetta,
      itDetrazioneLavoroAnnual: detrLavoro,
      itCuneoDetrazioneAnnual: cuneo.ulterioreDetrazione,
      itSommaEsenteAnnual: cuneo.sommaEsente,
      itTrattamentoIntegrativoAnnual: trattamento,
      itChildrenDetrazioneAnnual: detrChildren,
      itInpsAnnual: inps.total,
      itRegionalAnnual: regionale,
      itComunaleAnnual: comunale,
      itImponibileAnnual: imponibile,
      itTfrAccruedAnnual: tfr,
      itMensilita: mensilita,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: IT_2026_DATASET_VERSION,
      verifiedAt: IT_2026_VERIFIED_AT,
      sources: IT_2026_SOURCES,
      assumptions,
      exclusions: [
        "Spouse and other dependants' detrazioni (art. 12 TUIR) — the exact phase-out formulas were not verified, so they are not modelled. Children under 21 have no IRPEF detrazione (replaced by the INPS Assegno Unico, paid by INPS, not in the payslip).",
        "The employer INPS rate — unverified (secondary claims conflict, ~24% vs ~29–32%), so no employer-cost figure is shown. Employer social insurance is an employer cost, never deducted from take-home pay.",
        "The 15% substitute tax on night/holiday/rest-day/shift supplements and the 5% on CCNL pay rises (L. 199/2025) — scope unverified, not modelled; overtime pay is taxed as ordinary income here.",
        "The proportional detrazioni reduction for reddito over €200,000 (L. 199/2025) — mechanism unverified, not modelled; see the warning above.",
        "Regions whose 2026 bands were not verified (Friuli-Venezia Giulia, Molise, Umbria, Liguria, Marche, Piemonte, Trentino-Alto Adige, Valle d'Aosta, Abruzzo, Calabria) — use the custom flat rate with a rate you verified, or wait for the region to be added.",
        "Oneri deducibili (deductible charges — e.g. pension fund contributions, medical expenses) beyond the INPS contributions; tax credits (donations, renovations, etc.).",
        "Fringe benefits, company car, meal vouchers (buoni pasto) and other non-cash benefits — employer-specific, not modelled.",
        "2027 rates and the Budget 2027 draft (33% band to €55,000) — not law, no 2027 mode.",
      ],
      warnings,
      state: { code: region.toUpperCase(), name: IT_REGION_LABELS[region], status: "implemented", stateTaxAnnual: regionale, stateTaxPerPeriod: regionalePerPeriod },
    };
  },
};

// ------------------------------------------------------------ ES adapter ---

export const esAdapter: CountryAdapter = {
  info: countryInfo("ES"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== ES_2026_TAX_YEAR) {
      throw new Error(`Spain engine supports calendar year ${ES_2026_TAX_YEAR} only (requested ${input.taxYear}). 2027 figures are not law — no 2027 mode.`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency !== "monthly" && input.frequency !== "weekly" && input.frequency !== "fortnightly" && input.frequency !== "four-weekly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not a Spain pay frequency — Spanish pay is monthly as standard (also weekly / fortnightly / 4-weekly as the annual figures divided by the periods).`,
      );
    }
    const ccaa: EsCcaa = input.esCcaa ?? "reference";
    const pagas = input.esPagas ?? 14;
    const ageBand: EsAgeBand = input.esAgeBand ?? "under65";
    const childrenUnder25 = input.esChildrenUnder25 ?? 0;
    const childrenUnder3 = input.esChildrenUnder3 ?? 0;
    if (childrenUnder25 < 0 || !Number.isInteger(childrenUnder25)) {
      throw new Error("The number of children under 25 must be a whole number of 0 or more.");
    }
    if (childrenUnder3 < 0 || !Number.isInteger(childrenUnder3)) {
      throw new Error("The number of children under 3 must be a whole number of 0 or more.");
    }

    // Overtime pay is ADDITIONAL to the salary entered.
    const otHoursWeekly = input.esOtHoursWeekly ?? 0;
    const otHourlyRate = input.esOtHourlyRate ?? 0;
    const otMultiplier = input.esOtMultiplier ?? 1;
    if (otHoursWeekly < 0 || otHourlyRate < 0) {
      throw new Error("Overtime hours and hourly rate must be non-negative.");
    }
    if (otHoursWeekly > 0 && otHourlyRate <= 0) {
      throw new Error("Enter your ordinary gross hourly rate to value the overtime hours.");
    }
    const ot = otHoursWeekly > 0
      ? overtimePayES({ hourlyRate: otHourlyRate, overtimeHoursWeekly: otHoursWeekly, multiplier: otMultiplier })
      : null;

    // (1) Gross: the salary entered, plus overtime pay.
    const grossAnnual = roundToCents(input.annualGross + (ot?.overtimePayAnnual ?? 0));

    // (2) Social Security on the gross (base = gross ÷ 12, prorated
    // pagas extraordinarias; capped at €5,101.20/month) + solidaridad
    // above the cap + the additional 4.70% on paid overtime.
    const ss = ssEmployeeAnnual({
      gross: grossAnnual,
      contractType: input.esContractType ?? "indefinite",
      overtimePayAnnual: ot?.overtimePayAnnual ?? 0,
    });

    // (3)–(5) Base liquidable, cuota íntegra (state + autonomous,
    // each less its own mínimo), DA 61ª, IRPF.
    const irpf = irpfAnnual({
      gross: grossAnnual,
      ssTotal: ss.total,
      ccaa,
      ageBand,
      childrenUnder25,
      childrenUnder3,
    });

    // (6) Retención: the common art. 101 scale on the same base,
    // less the same scale on the STATE mínimo; tipo truncated.
    const retencion = withholdingAnnual({ gross: grossAnnual, baseLiquidable: irpf.baseLiquidable });

    // Monthly cash calendar. The SS base is prorated, so the SS is
    // paid in the 12 ordinary months and the extra pays carry NO SS
    // — but they DO carry withholding at the same tipo.
    const monthly = input.frequency === "monthly";
    const divisor = monthly ? pagas : periods;
    const grossPerPeriod = roundToCents(grossAnnual / divisor);
    const ssPerMonth = roundToCents(ss.total / 12);
    const withholdingPerPaga = roundToCents(retencion.tipo * grossPerPeriod);
    const withholdingAnnualPaid = roundToCents(withholdingPerPaga * divisor);
    const refundOrPayable = roundToCents(irpf.irpf - withholdingAnnualPaid);

    // Net annual is on the LIABILITY basis (what you keep after the
    // year's tax is settled). Cash received during the year is
    // gross − SS − withholding; the difference arrives with Renta.
    const netAnnual = roundToCents(grossAnnual - ss.total - irpf.irpf);
    const netPerPeriod = roundToCents(netAnnual / divisor);
    const ordinaryNetMonthly = monthly
      ? pagas === 14
        ? roundToCents(grossPerPeriod - ssPerMonth - withholdingPerPaga)
        : roundToCents(grossPerPeriod - ssPerMonth - withholdingPerPaga)
      : null;
    const extraNetMonthly = monthly && pagas === 14
      ? roundToCents(grossPerPeriod - withholdingPerPaga)
      : null;

    const ssRateLabel = (input.esContractType ?? "indefinite") === "fixed-term" ? "6.55% (fixed-term)" : "6.50% (indefinite)";
    const lines: PaycheckLineItem[] = [
      { label: "Gross pay (salario bruto)", amountAnnual: grossAnnual, amountPerPeriod: grossPerPeriod, kind: "gross", note: pagas === 14 ? "14 pagas — 12 ordinary pays plus 2 pagas extraordinarias (June and December, or the dates your convenio sets). The monthly figure is the annual gross ÷ 14." : "12 pagas — the pagas extraordinarias are prorated into the 12 monthly pays (only if your convenio allows it). The monthly figure is the annual gross ÷ 12." },
      {
        label: `Social Security employee contributions (${ssRateLabel})`,
        amountAnnual: ss.total,
        amountPerPeriod: monthly ? ssPerMonth : roundToCents(ss.total / divisor),
        kind: "tax",
        note: `Contingencias comunes 4.70% + desempleo ${(input.esContractType ?? "indefinite") === "fixed-term" ? "1.60%" : "1.55%"} + formación profesional 0.10% + MEI 0.15% on a base of €${ss.base.toLocaleString("es-ES")} (gross ÷ 12, capped at €${ES_SS_MAX_BASE_ANNUAL.toLocaleString("es-ES")}).${ss.solidaridad > 0 ? ` Includes the solidaridad contribution of €${ss.solidaridad.toLocaleString("es-ES")} on pay above the max base.` : ""}${ss.otAdditional > 0 ? ` Includes the additional 4.70% on paid overtime (€${ss.otAdditional.toLocaleString("es-ES")}).` : ""} Paid in the 12 ordinary months — the extra pays carry no Social Security.`,
      },
      {
        label: "IRPF — annual liability (Renta)",
        amountAnnual: irpf.irpf,
        amountPerPeriod: roundToCents(irpf.irpf / divisor),
        kind: "tax",
        note: `State cuota €${irpf.stateCuota.toLocaleString("es-ES")} (scale 9.5%–24.5% on a base liquidable of €${irpf.baseLiquidable.toLocaleString("es-ES")}, less the state scale on the state mínimo of €${irpf.minimoState.toLocaleString("es-ES")}) + autonomous cuota €${irpf.autonomousCuota.toLocaleString("es-ES")} (${ES_CCAA_LABELS[ccaa]}, less the scale on the autonomous mínimo of €${irpf.minimoAutonomous.toLocaleString("es-ES")})${irpf.da61 > 0 ? ` − DA 61ª low-income deduction €${irpf.da61.toLocaleString("es-ES")}` : ""}. This is the tax for the year, settled on the Renta return — not what is withheld each month.`,
      },
      {
        label: "Retención withheld during the year (pago a cuenta)",
        amountAnnual: withholdingAnnualPaid,
        amountPerPeriod: withholdingPerPaga,
        kind: "info",
        note: `Tipo de retención ${(retencion.tipo * 100).toFixed(2)}% (cuota de retención €${retencion.cuotaRetencion.toLocaleString("es-ES")} ÷ gross €${grossAnnual.toLocaleString("es-ES")}, truncated to two decimals) — the common art. 101 scale (19% / 24% / 30% / 37% / 45% / 47%), applied in every CCAA. Withheld on every paga, including the extra pays.`,
      },
    ];
    lines.push({
      label: refundOrPayable < 0 ? "Refund on your Renta return" : refundOrPayable > 0 ? "Extra to pay on your Renta return" : "Renta return — nothing more to pay or refund",
      amountAnnual: Math.abs(refundOrPayable),
      amountPerPeriod: 0,
      kind: "info",
      note: refundOrPayable < 0
        ? `Your employer withheld €${withholdingAnnualPaid.toLocaleString("es-ES")} but your annual liability is €${irpf.irpf.toLocaleString("es-ES")} — you get €${Math.abs(refundOrPayable).toLocaleString("es-ES")} back when you file Renta (spring 2027 for 2026 income).`
        : refundOrPayable > 0
          ? `Your employer withheld €${withholdingAnnualPaid.toLocaleString("es-ES")} but your annual liability is €${irpf.irpf.toLocaleString("es-ES")} — you owe €${refundOrPayable.toLocaleString("es-ES")} more when you file Renta (spring 2027 for 2026 income).`
          : "Withholding and liability match — nothing more to pay or refund on Renta.",
    });
    if (ot) {
      lines.push({
        label: "Overtime pay (horas extraordinarias)",
        amountAnnual: ot.overtimePayAnnual,
        amountPerPeriod: roundToCents(ot.overtimePayAnnual / divisor),
        kind: "info",
        note: `${ot.overtimeHoursAnnual} h/year at €${otHourlyRate}/h × ${otMultiplier.toFixed(2).replace(/\.00$/, "")} = €${ot.overtimePayAnnual.toLocaleString("es-ES")}/yr (premium over the ordinary rate €${ot.overtimePremiumAnnual.toLocaleString("es-ES")}). The multiplier comes from your convenio — Spanish law sets no statutory premium. Overtime pay is ordinary taxable income and bears the additional 4.70% SS contribution.`,
      });
    }
    if (irpf.art20 > 0) {
      lines.push({
        label: "Reducción por rendimientos del trabajo (art. 20)",
        amountAnnual: irpf.art20,
        amountPerPeriod: roundToCents(irpf.art20 / divisor),
        kind: "info",
        note: `€${irpf.art20.toLocaleString("es-ES")} deducted from the base (net work income €${roundToCents(grossAnnual - ss.total).toLocaleString("es-ES")} before the €${ES_OTROS_GASTOS.toLocaleString("es-ES")} otros gastos). The reduction is €7,302 to €14,852 net, then tapers to €0 at €19,747.50.`,
      });
    }

    const marginalRate = Math.round(irpf.marginal * 10000) / 10000;
    const effectiveRate = grossAnnual > 0 ? Math.round((irpf.irpf / grossAnnual) * 10000) / 10000 : 0;

    const warnings: string[] = [
      "Two different tax figures: the IRPF line above is your ANNUAL LIABILITY (settled on Renta); the retención line is what your employer actually withholds each month. They differ in every CCAA except the reference mode, because the employer uses the common art. 101 scale, not your CCAA's scale. Your monthly bank pay is gross − Social Security − withholding; the refund or extra payment comes with the Renta return in spring 2027.",
    ];
    if (ccaa === "reference") {
      warnings.push("Reference scale: the autonomous half is set equal to the state scale (art. 65) — this is NOT any real CCAA's result. Every common-regime CCAA has its own scale: with a €30,000 salary the IRPF is €4,598.02 in Madrid, €4,743.06 in the Comunitat Valenciana, €4,794.60 in Galicia, €4,862.45 in Andalucía and €4,958.75 in Cataluña, against €4,926.00 on the reference scale. Pick your CCAA for a real result.");
    }
    if (grossAnnual <= ES_SMI_ANNUAL + 3000 && irpf.irpf === 0) {
      warnings.push(`Your annual IRPF is €0 (the DA 61ª low-income deduction covers the cuota), but your payslip still shows withholding — tipo ${(retencion.tipo * 100).toFixed(2)}%, about €${withholdingPerPaga.toLocaleString("es-ES")} per paga — which is refunded in full on Renta. Do not read the monthly payslip net as your annual net ÷ ${pagas}. One secondary source (TaxDown) quotes ~3.06% for the SMI withholding; that figure was not re-derived from the AEAT algorithm PDF and does not match the algorithm's own arithmetic (cuota €590.89 ÷ €17,094 = 3.45% truncated), so this engine uses its own 3.45%.`);
    }
    if (ccaa !== "reference") {
      warnings.push("CCAA deducciones are NOT modelled (e.g. Madrid's 23 deductions, Cataluña's 13 + 4 rural deductions, Valencia's 32) — only the scale and the mínimo. If you are entitled to one, you pay less than this result. Joint taxation (declaración conjunta) and savings income are also not modelled.");
    }
    if (ot && ot.overtimeHoursAnnual > 80) {
      warnings.push(`Overtime is capped at 80 hours a year (ET art. 35.2) — ${ot.overtimeHoursAnnual} hours were entered. The cap is pro-rated for shorter annual working time and hours compensated with rest within 4 months do not count; the calculation above still prices all ${ot.overtimeHoursAnnual} hours, so check whether your convenio compensates some of them with rest instead.`);
    }
    if (ot) {
      warnings.push("Overtime multiplier: the premium comes from your convenio colectivo or contract (common: 25% / 50% / 75%). Fuerza-mayor overtime bears a 2.00% employee additional SS contribution, not the 4.70% applied here — a payslip with fuerza-mayor hours is slightly higher.");
    }
    if (childrenUnder25 > 0) {
      warnings.push("Children: the mínimo shown is the FULL amount — it is normally split 50/50 between parents (art. 61), so if you share it, halve the children amounts in your own check. Ascendientes (parents/grandparents in your care) and disability mínimos are not modelled.");
    }
    if (ss.solidaridad > 0) {
      warnings.push("Solidaridad: your pay exceeds the €5,101.20/month maximum contribution base, so the additional solidarity contribution (0.19% / 0.21% / 0.24%) applies on the part above it. Your employer also pays the employer share of the solidaridad — an employer cost, never deducted from your pay.");
    }
    if (pagas === 12) {
      warnings.push("12 pagas (prorrateo): the pagas extraordinarias are spread into the 12 monthly pays — only if your convenio allows it. The annual figures are identical to 14 pagas; only the cash calendar changes.");
    }

    const assumptions: string[] = [
      `Calendar year 2026 (1 January – 31 December); single, ${ageBand === "under65" ? "under 65" : ageBand === "65-74" ? "aged 65–74" : "aged 75 or over"}${childrenUnder25 > 0 ? `, ${childrenUnder25} dependant child(ren) under 25${childrenUnder3 > 0 ? ` (${childrenUnder3} under 3)` : ""}` : ", no dependants"}; resident in ${ES_CCAA_LABELS[ccaa]}; ${input.esContractType ?? "indefinite"} contract; pay frequency: ${input.frequency} (${periods} periods); ${pagas} pagas.`,
      `Salario bruto €${grossAnnual.toLocaleString("es-ES")}${ot ? `, including overtime pay of €${ot.overtimePayAnnual.toLocaleString("es-ES")}` : ""}. Social Security employee ${ssRateLabel} (€${ss.total.toLocaleString("es-ES")}) on a base of €${ss.base.toLocaleString("es-ES")} (gross ÷ 12, capped at €${ES_SS_MAX_BASE_ANNUAL.toLocaleString("es-ES")}/yr)${ss.solidaridad > 0 ? ` + solidaridad €${ss.solidaridad.toLocaleString("es-ES")}` : ""}${ss.otAdditional > 0 ? ` + additional OT contribution €${ss.otAdditional.toLocaleString("es-ES")}` : ""}; FOGASA (0.20%) and AT/EP are employer-only and never in this total.`,
      `Rendimiento neto €${irpf.rendimientoNeto.toLocaleString("es-ES")} (gross − SS − €${ES_OTROS_GASTOS.toLocaleString("es-ES")} otros gastos, art. 19.2.f)${irpf.art20 > 0 ? `, less the art. 20 reducción of €${irpf.art20.toLocaleString("es-ES")}` : ", no art. 20 reducción at this income"} → base liquidable €${irpf.baseLiquidable.toLocaleString("es-ES")}.`,
      `Cuota íntegra €${roundToCents(irpf.stateCuota + irpf.autonomousCuota).toLocaleString("es-ES")}: state €${irpf.stateCuota.toLocaleString("es-ES")} (scale 9.5% to €12,450, 12% to €20,200, 15% to €35,200, 18.5% to €60,000, 22.5% to €300,000, 24.5% above, less the state scale on the state mínimo of €${irpf.minimoState.toLocaleString("es-ES")}) + autonomous €${irpf.autonomousCuota.toLocaleString("es-ES")} (${ES_CCAA_LABELS[ccaa]}, less the scale on the autonomous mínimo of €${irpf.minimoAutonomous.toLocaleString("es-ES")}). The mínimo is NOT subtracted from the base — the scale on the mínimo is deducted from the cuota (art. 63.1.2º).`,
      irpf.da61 > 0
        ? `DA 61ª low-income deduction €${irpf.da61.toLocaleString("es-ES")} (RDL 5/2026: €${ES_DA61_MAX.toLocaleString("es-ES")} to €${ES_DA61_GROSS_LIMIT.toLocaleString("es-ES")} gross, tapering 0.2× the excess to €0 at €${ES_DA61_END.toLocaleString("es-ES")}) → IRPF €${irpf.irpf.toLocaleString("es-ES")}/yr.`
        : `No DA 61ª deduction at this income (it ends at €${ES_DA61_END.toLocaleString("es-ES")} gross) → IRPF €${irpf.irpf.toLocaleString("es-ES")}/yr.`,
      `Retención: tipo ${(retencion.tipo * 100).toFixed(2)}% — cuota de retención €${retencion.cuotaRetencion.toLocaleString("es-ES")} (common art. 101 scale 19% / 24% / 30% / 37% / 45% / 47% on the same base, less the same scale on the state mínimo), truncated to two decimals, AEAT algorithm version 10 Sept 2026. Withheld on every paga, including the extra pays: €${withholdingAnnualPaid.toLocaleString("es-ES")}/yr. ${refundOrPayable < 0 ? `Refund of €${Math.abs(refundOrPayable).toLocaleString("es-ES")} on Renta.` : refundOrPayable > 0 ? `Extra €${refundOrPayable.toLocaleString("es-ES")} to pay on Renta.` : "Withholding matches the liability."}`,
      pagas === 14
        ? `14 pagas: ordinary month €${(ordinaryNetMonthly ?? 0).toLocaleString("es-ES")} (gross ${formatEUR0(grossPerPeriod)} − SS ${formatEUR0(ssPerMonth)} − withholding ${formatEUR0(withholdingPerPaga)}); extra-pay month €${(extraNetMonthly ?? 0).toLocaleString("es-ES")} (gross ${formatEUR0(grossPerPeriod)} − withholding ${formatEUR0(withholdingPerPaga)}, no SS — already paid in the 12 ordinary months).`
        : `12 pagas (prorrateo): monthly net €${(ordinaryNetMonthly ?? 0).toLocaleString("es-ES")} (gross ${formatEUR0(grossPerPeriod)} − SS ${formatEUR0(ssPerMonth)} − withholding ${formatEUR0(withholdingPerPaga)}).`,
      "Single employer, single job, same pay every period, full calendar year; the salary is the only income (other non-exempt income ≤ €6,500, as the art. 20 reduction and the DA 61ª deduction require); no pension-plan contributions or oneri deducibili beyond the Social Security contributions and the €2,000 otros gastos.",
    ];
    if (ot) {
      assumptions.push(`Overtime: ${ot.overtimeHoursAnnual} h/year at €${otHourlyRate}/h × ${otMultiplier.toFixed(2).replace(/\.00$/, "")} = €${ot.overtimePayAnnual.toLocaleString("es-ES")}/yr (premium over the ordinary rate €${ot.overtimePremiumAnnual.toLocaleString("es-ES")}). Overtime pay is ordinary taxable income; the multiplier comes from your convenio. ET art. 35: normal week 40 h, cap 80 h/year, voluntary unless the convenio/contract makes it obligatory.`);
    }

    return {
      country: "ES",
      jurisdiction: `ES-${ccaa.toUpperCase()}`,
      taxYear: ES_2026_TAX_YEAR,
      currency: "EUR",
      grossAnnual,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: irpf.irpf,
      annualWithholding: withholdingAnnualPaid,
      marginalRate,
      effectiveRate,
      ssCapPaycheck: null,
      esIrpfAnnual: irpf.irpf,
      esStateCuotaAnnual: irpf.stateCuota,
      esAutonomousCuotaAnnual: irpf.autonomousCuota,
      esSsAnnual: ss.total,
      esSolidarityAnnual: ss.solidaridad,
      esBaseLiquidableAnnual: irpf.baseLiquidable,
      esMinimoStateAnnual: irpf.minimoState,
      esMinimoAutonomousAnnual: irpf.minimoAutonomous,
      esArt20Annual: irpf.art20,
      esDa61Annual: irpf.da61,
      esWithholdingRate: retencion.tipo,
      esWithholdingAnnual: withholdingAnnualPaid,
      esRefundOrPayableAnnual: refundOrPayable,
      esOrdinaryNetMonthly: ordinaryNetMonthly ?? undefined,
      esExtraNetMonthly: extraNetMonthly ?? undefined,
      esPagas: pagas,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: ES_2026_DATASET_VERSION,
      verifiedAt: ES_2026_VERIFIED_AT,
      sources: ES_2026_SOURCES,
      assumptions,
      exclusions: [
        "CCAA deducciones (e.g. Madrid's 23 deductions, Cataluña's 13 + 4 rural deductions, Valencia's 32) — only the scales and the mínimos are modelled. If you are entitled to one, you pay less than this result.",
        "The other 10 common-regime CCAAs (Aragón, Asturias, Baleares, Canarias, Cantabria, Castilla y León, Castilla-La Mancha, Extremadura, La Rioja, Murcia) — their 2026 scales were not verified; use the reference mode as an illustration only, or wait for the CCAA to be added. Extremadura changed its first two rates in 2026 — unverified here, so it is NOT offered.",
        "País Vasco and Navarra (foral) — own IRPF scales, excluded entirely; the common scale is never applied there. Ceuta and Melilla (50% deduction) are also not modelled.",
        "Joint taxation (declaración conjunta), savings income (base del ahorro, art. 66 scale), autónomo/RETA rules, employer Social Security (including the employer share of the solidaridad and FOGASA 0.20% / AT/EP), pension-plan contributions, and other deductible charges.",
        "Ascendientes (parents/grandparents in your care) and disability mínimos — only the contribuyente, age and children mínimos are modelled. The children mínimo shown is the FULL amount — normally split 50/50 between parents (art. 61).",
        "The 2% minimum withholding tipo for contracts under one year (AEAT) — the result assumes an indefinite, full-year contract. Fuerza-mayor overtime (2.00% employee additional SS) — the 4.70% non-fuerza-mayor rate is applied to all paid overtime.",
        "2027 rates and the 2027 SMI (€1,286/month, RD 1013/2026) — not law for 2026, no 2027 mode.",
      ],
      warnings,
      state: { code: ccaa.toUpperCase(), name: ES_CCAA_LABELS[ccaa], status: "implemented", stateTaxAnnual: irpf.autonomousCuota, stateTaxPerPeriod: roundToCents(irpf.autonomousCuota / divisor) },
    };
  },
};

// ------------------------------------------------------------ IN adapter ---

export const inAdapter: CountryAdapter = {
  info: countryInfo("IN"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== IN_2026_TAX_YEAR) {
      throw new Error(`India engine supports tax year ${IN_2026_TAX_YEAR} (FY 2025–26, AY 2026–27) only (requested ${input.taxYear}). Tax Year 2026-27 uses the same slabs (Income-tax Act, 2025 s.202) — the rates are identical, so this engine covers it; no separate 2027 mode is offered.`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency !== "monthly" && input.frequency !== "fortnightly" && input.frequency !== "weekly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not an India pay frequency — Indian salary is monthly as standard (also weekly / fortnightly as the annual figures divided by the periods).`,
      );
    }
    const regime: InRegime = input.inRegime ?? "new";
    const ageBand: InAgeBand = input.inAgeBand ?? "under60";
    const resident = input.inResident ?? true;
    const ptState: InPtState = input.inPtState ?? "none";
    const epfCeiling = input.inEpfCeilingMonthly ?? IN_EPF_CEILING_2026;
    if (epfCeiling !== 25000 && epfCeiling !== 15000) {
      throw new Error("The EPF wage ceiling is ₹25,000/month from 17 Sep 2026 (S.O. 5109(E)) or ₹15,000/month before that — pick one of the two.");
    }

    // Overtime pay is ADDITIONAL to the salary entered.
    const otHoursWeekly = input.inOtHoursWeekly ?? 0;
    const otHourlyRate = input.inOtHourlyRate ?? 0;
    const otMultiplier = input.inOtMultiplier ?? 2;
    if (otHoursWeekly < 0 || otHourlyRate < 0) {
      throw new Error("Overtime hours and hourly rate must be non-negative.");
    }
    if (otHoursWeekly > 0 && otHourlyRate <= 0) {
      throw new Error("Enter your ordinary gross hourly rate to value the overtime hours.");
    }
    const ot = otHoursWeekly > 0
      ? overtimePayIN({ hourlyRate: otHourlyRate, overtimeHoursWeekly: otHoursWeekly, multiplier: otMultiplier })
      : null;

    // (1) Gross: the salary entered, plus overtime pay.
    const grossAnnual = roundToCents(input.annualGross + (ot?.overtimePayAnnual ?? 0));
    const monthlyGross = roundToCents(grossAnnual / 12);

    // Basic + DA (PF wages and the HRA "salary"): entered, or 40% of
    // the monthly gross — a common CTC structure, stated as an
    // assumption and warned about below.
    const basicDaMonthly = input.inBasicDaMonthly !== undefined && input.inBasicDaMonthly !== null
      ? Math.max(0, input.inBasicDaMonthly)
      : roundToCents(monthlyGross * 0.4);
    const basicDaAnnual = roundToCents(basicDaMonthly * 12);
    const basicDefaulted = input.inBasicDaMonthly === undefined || input.inBasicDaMonthly === null;

    // (2) Income tax under BOTH regimes.
    const hraExempt = hraExemptAnnual({
      basicDaAnnual,
      hraReceivedAnnual: input.inHraReceivedAnnual ?? 0,
      rentPaidAnnual: input.inRentPaidAnnual ?? 0,
      metro: input.inHraMetro ?? false,
    });
    const taxNew = incomeTaxAnnualIN({ gross: grossAnnual, regime: "new", ageBand, resident });
    const taxOld = incomeTaxAnnualIN({
      gross: grossAnnual,
      regime: "old",
      ageBand,
      resident,
      hraExempt,
      deductions80C: input.inDeductions80CAnnual ?? 0,
      otherDeductions: input.inOtherDeductionsAnnual ?? 0,
    });
    const chosen = regime === "new" ? taxNew : taxOld;
    const other = regime === "new" ? taxOld : taxNew;
    const betterRegime: InRegime = taxNew.totalTax <= taxOld.totalTax ? "new" : "old";

    // (3) EPF employee 12% of PF wages (capped or full).
    const epf = epfEmployeeAnnual({
      basicDaMonthly,
      capped: input.inEpfCapped ?? true,
      ceilingMonthly: epfCeiling,
    });

    // (4) ESI employee 0.75% when covered. The coverage test runs on
    // the base monthly gross (overtime does not decide coverage);
    // the contribution runs on the gross including overtime.
    const esi = esiEmployeeAnnual({
      monthlyGrossBase: roundToCents(input.annualGross / 12),
      monthlyGrossForContribution: monthlyGross,
      disabled: input.inEsiDisabled ?? false,
    });

    // (5) Professional tax by state.
    const pt = professionalTaxAnnual({
      state: ptState,
      monthlyGross,
      gender: input.inPtGender ?? "male",
      customMonthly: input.inCustomPtMonthly ?? 0,
    });

    // (6) In-hand on the CHOSEN regime. The other regime's tax is
    // shown as an info line so the comparison is always visible.
    const netAnnual = roundToCents(grossAnnual - chosen.totalTax - epf.employeeAnnual - esi.employeeAnnual - pt.annual);
    const grossPerPeriod = roundToCents(grossAnnual / periods);
    const netPerPeriod = roundToCents(netAnnual / periods);
    const perPeriod = (annual: number) => perPeriodFn(annual, input.frequency);

    const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;
    const lines: PaycheckLineItem[] = [
      { label: "Gross pay (in-hand salary before deductions)", amountAnnual: grossAnnual, amountPerPeriod: grossPerPeriod, kind: "gross", note: `Annual gross salary ${fmt(input.annualGross)}${ot ? ` + overtime pay ${fmt(ot.overtimePayAnnual)}` : ""}. Indian pay is monthly as standard; the per-period figure is the annual gross ÷ ${periods}.` },
      {
        label: `Income tax — ${regime === "new" ? "new regime (s.115BAC)" : "old regime (opt-in)"}`,
        amountAnnual: chosen.totalTax,
        amountPerPeriod: perPeriod(chosen.totalTax),
        kind: "tax",
        note: `Taxable income ${fmt(chosen.taxableIncome)} (gross − standard deduction ${fmt(chosen.standardDeduction)}${regime === "old" ? ` − HRA exemption ${fmt(chosen.hraExempt)} − §80C ${fmt(chosen.deductions80C)} − other Chapter VI-A ${fmt(chosen.otherDeductions)}` : ""}); slab tax ${fmt(chosen.slabTax)}${chosen.rebate87A > 0 ? ` − §87A rebate ${fmt(chosen.rebate87A)}` : ""}${chosen.marginalRelief87A > 0 ? ` − §87A marginal relief ${fmt(chosen.marginalRelief87A)}` : ""}${chosen.surcharge > 0 ? ` + surcharge ${fmt(chosen.surcharge)}` : ""} + 4% cess ${fmt(chosen.cess)}. This is the ANNUAL liability — TDS is this figure spread over the year (s.192), not a statutory monthly table.`,
      },
      {
        label: `Income tax — ${regime === "new" ? "old regime (opt-in)" : "new regime (s.115BAC)"} (comparison)`,
        amountAnnual: other.totalTax,
        amountPerPeriod: perPeriod(other.totalTax),
        kind: "info",
        note: `The ${other.regime} regime would cost ${fmt(other.totalTax)} a year (taxable ${fmt(other.taxableIncome)}). The ${betterRegime} regime leaves more in hand by ${fmt(Math.abs(taxNew.totalTax - taxOld.totalTax))} a year on tax alone${regime !== betterRegime ? ` — switch the regime toggle to see it as the headline result` : ""}.`,
      },
      {
        label: "Employee EPF (12% of basic + DA)",
        amountAnnual: epf.employeeAnnual,
        amountPerPeriod: perPeriod(epf.employeeAnnual),
        kind: "deduction",
        note: `12% of PF wages ${fmt(epf.pfWagesMonthly)}/month, ${epf.capped ? `capped at the ₹${epf.ceilingMonthly.toLocaleString("en-IN")}/month wage ceiling` : "on full basic + DA"} (₹${(epf.employeeAnnual / 12).toLocaleString("en-IN", { maximumFractionDigits: 2 })}/month). Employer pays another 12% (₹${fmt(epf.employerTotalAnnual)}/yr: EPS ${fmt(epf.employerEpsAnnual)} + EPF ${fmt(epf.employerEpfAnnual)}) on top of your pay — never deducted from it.`,
      },
    ];
    if (esi.covered) {
      lines.push({
        label: "Employee ESI (0.75% of gross wages)",
        amountAnnual: esi.employeeAnnual,
        amountPerPeriod: perPeriod(esi.employeeAnnual),
        kind: "deduction",
        note: `0.75% of gross wages — covered because the monthly gross (₹${esi.monthlyGross.toLocaleString("en-IN")}) is within the ₹${(input.inEsiDisabled ? 25000 : 21000).toLocaleString("en-IN")}/month coverage ceiling. Employer pays 3.25% (₹${fmt(esi.employerAnnual)}/yr) on top of your pay.`,
      });
    } else {
      lines.push({
        label: "Employee ESI (0.75% of gross wages)",
        amountAnnual: 0,
        amountPerPeriod: 0,
        kind: "info",
        note: `₹0 — not covered: the monthly gross (₹${esi.monthlyGross.toLocaleString("en-IN")}) is above the ₹${(input.inEsiDisabled ? 25000 : 21000).toLocaleString("en-IN")}/month coverage ceiling. The ceiling is a coverage test, not a cap on the base — above it the contribution is ₹0. If your wages crossed the ceiling mid-period you stay covered until the end of that 6-month contribution period (Apr–Sep / Oct–Mar).`,
      });
    }
    if (pt.annual > 0) {
      lines.push({
        label: `Professional tax — ${IN_PT_STATE_LABELS[ptState]}`,
        amountAnnual: pt.annual,
        amountPerPeriod: perPeriod(pt.annual),
        kind: "deduction",
        note: `₹${pt.monthly.toLocaleString("en-IN")}/month${pt.februaryMonthly !== null ? `, ₹${pt.februaryMonthly.toLocaleString("en-IN")} in February (11 × ₹200 + ₹300 = ₹2,500, the art. 276 cap)` : ""}. Professional tax is a state levy on monthly gross salary — never a single national figure.`,
      });
    } else {
      lines.push({
        label: "Professional tax",
        amountAnnual: 0,
        amountPerPeriod: 0,
        kind: "info",
        note: ptState === "delhi"
          ? "₹0 — Delhi does not levy professional tax."
          : "₹0 — no state selected. Professional tax is a state levy (up to ₹2,500/year) and varies by state: Maharashtra ₹2,500/year at the top slab (men above ₹10,000/month, women above ₹25,000), Karnataka ₹2,500/year from ₹25,000/month, West Bengal up to ₹2,400/year, Telangana up to ₹2,500/year. Pick your state for a real result — a flat ₹200/month is wrong for many states.",
      });
    }
    if (ot) {
      lines.push({
        label: "Overtime pay (Factories Act 2×)",
        amountAnnual: ot.overtimePayAnnual,
        amountPerPeriod: perPeriod(ot.overtimePayAnnual),
        kind: "info",
        note: `${ot.overtimeHoursAnnual} h/year at ₹${otHourlyRate}/h × ${otMultiplier.toFixed(2).replace(/\.00$/, "")} = ${fmt(ot.overtimePayAnnual)}/yr (premium over the ordinary rate ${fmt(ot.overtimePremiumAnnual)}). Factories Act, 1948 s.59: work beyond 9 h/day or 48 h/week is paid at twice the ordinary rate; ordinary rate = (basic + DA + regular allowances) ÷ 26 days ÷ 8 hours. Overtime is ordinary taxable income and is generally NOT part of PF wages.`,
      });
    }

    const marginalRate = Math.round(chosen.marginal * 10000) / 10000;
    const effectiveRate = grossAnnual > 0 ? Math.round((chosen.totalTax / grossAnnual) * 10000) / 10000 : 0;

    const warnings: string[] = [
      "TDS vs liability: the monthly tax figure is the annual liability ÷ 12 — an ESTIMATE of the TDS your employer deducts (s.192). India has no statutory monthly tax table; the final liability is settled when you file your return.",
    ];
    if (regime !== betterRegime) {
      warnings.push(`The ${betterRegime} regime would save you ${fmt(Math.abs(taxNew.totalTax - taxOld.totalTax))} a year in income tax on this salary — the result above uses the ${regime} regime because that is what you selected. The comparison line shows both figures; switch the toggle to see the cheaper regime as the headline.`);
    }
    if (basicDefaulted) {
      warnings.push("Basic + DA was not entered, so it is assumed to be 40% of the monthly gross (a common CTC structure). EPF and the HRA exemption are both computed on basic + DA — enter your actual basic + DA from your payslip for a real result.");
    }
    if (epfCeiling === 15000) {
      warnings.push("EPF ceiling ₹15,000/month: this is the ceiling that applied to FY 2025-26 payslips. From 17 Sep 2026 the ceiling is ₹25,000/month (S.O. 5109(E)) — switch the ceiling toggle for a current payslip.");
    } else {
      warnings.push("EPF ceiling ₹25,000/month from 17 Sep 2026 (S.O. 5109(E)). September 2026 is a split month (₹15,000 ceiling 1–16 Sep, ₹25,000 17–30 Sep) — this annual calculation uses one ceiling for the whole year and does NOT blend the split month; a September 2026 payslip needs the two-part calculation.");
    }
    if (ptState === "none") {
      warnings.push("Professional tax is ₹0 because no state is selected. It is a state levy of up to ₹2,500/year and is deducted from most salaried payslips in Maharashtra, Karnataka, West Bengal, Telangana and 17 other states — pick your state above.");
    }
    if (ptState === "other") {
      warnings.push("Professional tax is your own entered amount — the calculator does not verify it. Tamil Nadu is not offered as a state (half-yearly, levied by local bodies, published bands conflict) — enter your half-yearly amount ÷ 6 as the monthly figure, or your actual monthly deduction.");
    }
    if (esi.covered && monthlyGross > 18000) {
      warnings.push("ESI: you are close to the ₹21,000/month coverage ceiling. If your wages cross it mid-period you stay covered — and keep contributing on full wages — until the end of that 6-month contribution period (Apr–Sep / Oct–Mar); the coverage test above uses this month's gross only.");
    }
    if (regime === "old" && (input.inDeductions80CAnnual ?? 0) === 0 && hraExempt === 0) {
      warnings.push("Old regime with no §80C deductions and no HRA exemption entered: the old regime almost never wins without deductions. Enter your §80C (up to ₹1,50,000 — your EPF contribution counts toward it) and HRA details, or compare with the new regime.");
    }
    if (chosen.surcharge > 0) {
      warnings.push(`Surcharge ${fmt(chosen.surcharge)} is included (taxable income ${fmt(chosen.taxableIncome)} is above ₹50 lakh)${chosen.surchargeMarginalRelief > 0 ? `, after marginal relief of ${fmt(chosen.surchargeMarginalRelief)} — the tax + surcharge is capped at the tax at the threshold plus the excess income` : ""}. The new regime caps surcharge at 25%; the old regime reaches 37% above ₹5 crore.`);
    }
    if (chosen.marginalRelief87A > 0) {
      warnings.push(`§87A marginal relief ${fmt(chosen.marginalRelief87A)} applied: your taxable income is just above ₹12 lakh, so the tax is capped at the excess over ₹12 lakh (${fmt(chosen.taxableIncome - 1200000)}) instead of the full slab tax.`);
    }
    if (!resident) {
      warnings.push("Non-resident: no §87A rebate. The new-regime slabs are the same for all ages; the old-regime senior (60–79) and super-senior (80+) slabs are applied here as printed on the ITD rates page — confirm the residency treatment of the 80+ band with your adviser, as it is a resident-only benefit in the Act.");
    }
    if (ot && ot.overtimeHoursAnnual > 260) {
      warnings.push(`Overtime is capped at 50 hours a quarter (Factories Act s.59) — ${ot.overtimeHoursAnnual} hours a year were entered. The calculation above still prices all of them; check whether your establishment's Shops & Establishments Act sets a different quarterly cap.`);
    }

    const assumptions: string[] = [
      `Financial year 2025–26 (1 Apr 2025 – 31 Mar 2026), Assessment Year 2026–27, Income-tax Act, 1961; ${resident ? "resident" : "non-resident"} individual, ${ageBand === "under60" ? "under 60" : ageBand === "60-79" ? "aged 60–79" : "aged 80 or over"}; pay frequency: ${input.frequency} (${periods} periods). Tax Year 2026-27 (1 Apr 2026, Income-tax Act, 2025 s.202 / s.156) uses the SAME slabs, rebate, surcharge and cess — the rates are identical, so this engine covers it.`,
      `New regime (s.115BAC, default): taxable income ${fmt(taxNew.taxableIncome)} (gross ${fmt(grossAnnual)} − standard deduction ₹75,000); slabs nil to ₹4L, 5% to ₹8L, 10% to ₹12L, 15% to ₹16L, 20% to ₹20L, 25% to ₹24L, 30% above; slab tax ${fmt(taxNew.slabTax)}${taxNew.rebate87A > 0 ? ` − §87A rebate ${fmt(taxNew.rebate87A)} (taxable ≤ ₹12L)` : ""}${taxNew.marginalRelief87A > 0 ? ` − §87A marginal relief ${fmt(taxNew.marginalRelief87A)}` : ""}${taxNew.surcharge > 0 ? ` + surcharge ${fmt(taxNew.surcharge)}` : ""} + 4% cess ${fmt(taxNew.cess)} → ${fmt(taxNew.totalTax)}/yr.`,
      `Old regime (opt-in): taxable income ${fmt(taxOld.taxableIncome)} (gross ${fmt(grossAnnual)} − standard deduction ₹50,000 − HRA exemption ${fmt(taxOld.hraExempt)} − §80C ${fmt(taxOld.deductions80C)} − other Chapter VI-A ${fmt(taxOld.otherDeductions)}); slabs ${ageBand === "under60" ? "nil to ₹2.5L, 5% to ₹5L, 20% to ₹10L, 30% above" : ageBand === "60-79" ? "nil to ₹3L, 5% to ₹5L, 20% to ₹10L, 30% above" : "nil to ₹5L, 20% to ₹10L, 30% above"}; slab tax ${fmt(taxOld.slabTax)}${taxOld.rebate87A > 0 ? ` − §87A rebate ${fmt(taxOld.rebate87A)} (taxable ≤ ₹5L)` : ""}${taxOld.surcharge > 0 ? ` + surcharge ${fmt(taxOld.surcharge)}` : ""} + 4% cess ${fmt(taxOld.cess)} → ${fmt(taxOld.totalTax)}/yr.`,
      hraExempt > 0
        ? `HRA exemption ${fmt(hraExempt)} (old regime only, s.10(13A) / Rule 2A — least of HRA received ${fmt(input.inHraReceivedAnnual ?? 0)}, rent paid − 10% of basic + DA, and ${input.inHraMetro ? "50%" : "40%"} of basic + DA on basic + DA of ${fmt(basicDaAnnual)}). Metro = Delhi, Mumbai, Kolkata, Chennai for FY 2025-26; Bengaluru, Hyderabad, Pune and Ahmedabad join the 50% list only from FY 2026-27.`
        : "HRA exemption ₹0 — no HRA received or rent paid was entered (old regime only; the new regime gives no HRA benefit).",
      `EPF employee ${fmt(epf.employeeAnnual)}/yr (12% of PF wages ${fmt(epf.pfWagesMonthly)}/month, ${epf.capped ? `capped at the ₹${epf.ceilingMonthly.toLocaleString("en-IN")}/month ceiling` : "on full basic + DA"}); employer pays another ${fmt(epf.employerTotalAnnual)}/yr (EPS ${fmt(epf.employerEpsAnnual)} capped at the ceiling + EPF ${fmt(epf.employerEpfAnnual)}) on top of your pay. EPF is not a deduction from taxable income under the new regime; under the old regime it counts toward the ₹1,50,000 §80C limit.`,
      esi.covered
        ? `ESI employee ${fmt(esi.employeeAnnual)}/yr (0.75% of gross wages, covered — monthly gross ₹${esi.monthlyGross.toLocaleString("en-IN")} within the ₹${(input.inEsiDisabled ? 25000 : 21000).toLocaleString("en-IN")}/month ceiling); employer pays 3.25% (${fmt(esi.employerAnnual)}/yr) on top of your pay.`
        : `ESI ₹0 — monthly gross ₹${esi.monthlyGross.toLocaleString("en-IN")} is above the ₹${(input.inEsiDisabled ? 25000 : 21000).toLocaleString("en-IN")}/month coverage ceiling.`,
      pt.annual > 0
        ? `Professional tax ${fmt(pt.annual)}/yr (${IN_PT_STATE_LABELS[ptState]}: ₹${pt.monthly.toLocaleString("en-IN")}/month${pt.februaryMonthly !== null ? `, ₹${pt.februaryMonthly.toLocaleString("en-IN")} in February` : ""}, on monthly gross ${fmt(monthlyGross)}).`
        : `Professional tax ₹0 (${ptState === "delhi" ? "Delhi does not levy it" : "no state selected"}).`,
      "Single employer, single job, same pay every period, full financial year; salary is the only income; no capital gains or other special-rate income (the §87A rebate does not cover tax on capital gains at special rates).",
    ];
    if (ot) {
      assumptions.push(`Overtime: ${ot.overtimeHoursAnnual} h/year at ₹${otHourlyRate}/h × ${otMultiplier.toFixed(2).replace(/\.00$/, "")} = ${fmt(ot.overtimePayAnnual)}/yr (premium over the ordinary rate ${fmt(ot.overtimePremiumAnnual)}). Factories Act, 1948 s.59: beyond 9 h/day or 48 h/week at twice the ordinary rate; cap 50 h/quarter, 60 h/week incl. OT. Overtime is ordinary taxable income and is generally NOT part of PF wages.`);
    }

    return {
      country: "IN",
      jurisdiction: `IN-${ptState.toUpperCase()}`,
      taxYear: IN_2026_TAX_YEAR,
      currency: "INR",
      grossAnnual,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: chosen.totalTax,
      annualWithholding: chosen.totalTax,
      marginalRate,
      effectiveRate,
      ssCapPaycheck: null,
      inNewTaxAnnual: taxNew.totalTax,
      inOldTaxAnnual: taxOld.totalTax,
      inNewTaxableAnnual: taxNew.taxableIncome,
      inOldTaxableAnnual: taxOld.taxableIncome,
      inRegime: regime,
      inBetterRegime: betterRegime,
      inEpfAnnual: epf.employeeAnnual,
      inEpfEmployerAnnual: epf.employerTotalAnnual,
      inEsiAnnual: esi.employeeAnnual,
      inPtAnnual: pt.annual,
      inHraExemptAnnual: hraExempt,
      inSurchargeAnnual: chosen.surcharge,
      inCessAnnual: chosen.cess,
      inMarginalRelief87AAnnual: chosen.marginalRelief87A,
      inSurchargeMarginalReliefAnnual: chosen.surchargeMarginalRelief,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: IN_2026_DATASET_VERSION,
      verifiedAt: IN_2026_VERIFIED_AT,
      sources: IN_2026_SOURCES,
      assumptions,
      exclusions: [
        "Tamil Nadu professional tax — half-yearly, levied by local bodies, published bands conflict (₹135/₹315/₹690 vs the Greater Chennai Corporation's revised ₹180/₹425/₹930 from H2 2024-25). Use the custom-PT input for Tamil Nadu. The other 21 PT-levying states/UTs are also not offered — their slabs were not verified; never apply one state's PT to another state.",
        "Old-regime deductions beyond §80C (₹1,50,000 cap) and the HRA exemption are a single user input — §80D (₹25,000/₹50,000), §24(b) home-loan interest (₹2,00,000 self-occupied), §80CCD(1B) NPS (₹50,000) and the rest are NOT itemised.",
        "Employer NPS contribution §80CCD(2) (14% of salary, new regime) — not modelled. Gratuity, leave encashment, superannuation and other retirement benefits — not modelled.",
        "The EPF September 2026 split month (₹15,000 ceiling 1–16 Sep, ₹25,000 17–30 Sep) — one ceiling is used for the whole year; a September 2026 payslip needs the two-part calculation.",
        "Employees whose average daily wage is ≤ ₹176 are exempt from the employee ESI share (employer still pays) — not modelled.",
        "Employer EPF/EPS/ESI/EDLI and administrative charges — employer costs, shown as info lines only, never deducted from take-home pay.",
        "Capital gains and other special-rate income — the §87A rebate does not cover them; this calculator is salary income only.",
        "2027 rates beyond Tax Year 2026-27 — no FY 2026-27 (AY 2027-28) mode.",
      ],
      warnings,
      state: { code: ptState.toUpperCase(), name: IN_PT_STATE_LABELS[ptState], status: "implemented", stateTaxAnnual: pt.annual, stateTaxPerPeriod: perPeriod(pt.annual) },
    };
  },
};

export const jpAdapter: CountryAdapter = {
  info: countryInfo("JP"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== JP_2026_TAX_YEAR) {
      throw new Error(`Japan engine supports tax year ${JP_2026_TAX_YEAR} (calendar 2026, Reiwa 8) only (requested ${input.taxYear}).`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    const periods = PERIODS_PER_YEAR[input.frequency];
    if (input.frequency !== "monthly" && input.frequency !== "fortnightly" && input.frequency !== "weekly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not a Japan pay frequency — Japanese salary is monthly as standard (also weekly / fortnightly as the annual figures divided by the periods).`,
      );
    }
    const resident = input.jpResident ?? true;
    const firstYear = input.jpFirstYear ?? false;
    const age = input.jpAge ?? 30;
    if (!Number.isFinite(age) || age < 0 || age > 120) {
      throw new Error("Enter a valid age.");
    }
    const prefecture: JpPrefecture = input.jpPrefecture ?? "tokyo";
    const healthRateTotal = prefecture === "other"
      ? (input.jpCustomHealthRatePercent !== undefined && input.jpCustomHealthRatePercent !== null
          ? input.jpCustomHealthRatePercent / 100
          : NaN)
      : JP_HEALTH_RATES[prefecture];
    if (!Number.isFinite(healthRateTotal) || healthRateTotal <= 0 || healthRateTotal > 0.2) {
      throw new Error("Enter your Kyōkai Kenpo health insurance rate in percent (e.g. 9.85) — only Tokyo, Osaka, Hokkaidō, Niigata and Saga have verified FY2026 rates in this engine.");
    }

    // Overtime pay is ADDITIONAL to the salary entered (banded premiums).
    const otHoursMonthly = input.jpOtHoursMonthly ?? 0;
    const otOver60HoursMonthly = input.jpOtOver60HoursMonthly ?? 0;
    const restDayHoursMonthly = input.jpRestDayHoursMonthly ?? 0;
    const nightHoursMonthly = input.jpNightHoursMonthly ?? 0;
    const otHourlyRate = input.jpOtHourlyRate ?? 0;
    if (otHoursMonthly < 0 || otOver60HoursMonthly < 0 || restDayHoursMonthly < 0 || nightHoursMonthly < 0 || otHourlyRate < 0) {
      throw new Error("Overtime hours and hourly rate must be non-negative.");
    }
    if ((otHoursMonthly + otOver60HoursMonthly + restDayHoursMonthly + nightHoursMonthly) > 0 && otHourlyRate <= 0) {
      throw new Error("Enter your ordinary gross hourly rate to value the overtime hours.");
    }
    const ot = (otHoursMonthly + otOver60HoursMonthly + restDayHoursMonthly + nightHoursMonthly) > 0
      ? overtimePayJP({
          hourlyRate: otHourlyRate,
          otHoursMonthly,
          otOver60HoursMonthly,
          restDayHoursMonthly,
          nightHoursMonthly,
        })
      : null;
    const article36 = input.jpArticle36 ?? true;

    // Bonus (shōyo) is part of the gross for income tax and resident
    // tax; SI on the bonus is capped (health ¥5,730,000/year, pension
    // ¥1,500,000/payment).
    const bonusAnnual = Math.max(0, input.jpBonusAnnual ?? 0);
    const bonusPayments = Math.max(1, input.jpBonusPayments ?? 2);

    // (1) Gross: the salary entered, plus bonus, plus overtime pay.
    const salaryAnnual = input.annualGross;
    const grossAnnual = Math.round(salaryAnnual + bonusAnnual + (ot?.overtimePayAnnual ?? 0));
    const monthlySalary = Math.round(salaryAnnual / 12);

    // (2) Social insurance, employee share (approximated on actual pay — SMR grades are NOT implemented).
    const si = socialInsuranceAnnualJP({
      monthlySalary,
      bonusAnnual,
      bonusPayments,
      age,
      healthRateTotal,
      eiWagesAnnual: grossAnnual,
    });

    // (3) National income tax (residents) or the flat 20.42% (non-residents).
    let national: JpIncomeTaxResult | null = null;
    let nonResidentTax = 0;
    let residentTax: JpResidentTaxResult | null = null;
    if (resident) {
      national = incomeTaxAnnualJP({ gross: grossAnnual, siAnnual: si.totalAnnual, resident: true });
      residentTax = residentTaxAnnualJP({
        employmentIncome: national.employmentIncome,
        siAnnual: si.totalAnnual,
        totalIncome: national.employmentIncome,
        firstYear,
      });
    } else {
      nonResidentTax = nonResidentTaxAnnualJP(grossAnnual);
    }
    const nationalTaxBase = resident ? national!.tax : nonResidentTax;
    const surtax = resident ? national!.surtax : 0;
    const nationalTaxTotal = resident ? national!.totalTax : nonResidentTax;
    const residentTaxTotal = resident ? residentTax!.total : 0;

    // (5) Take-home (tedori).
    const netAnnual = Math.round(grossAnnual - si.totalAnnual - nationalTaxTotal - residentTaxTotal);
    const grossPerPeriod = roundToCents(grossAnnual / periods);
    const netPerPeriod = roundToCents(netAnnual / periods);
    const perPeriod = (annual: number) => perPeriodFn(annual, input.frequency);
    const fmt = (n: number) => formatJPY(n);

    const lines: PaycheckLineItem[] = [
      { label: "Gross pay (nenshū before deductions)", amountAnnual: grossAnnual, amountPerPeriod: grossPerPeriod, kind: "gross", note: `Annual salary ${fmt(salaryAnnual)}${bonusAnnual > 0 ? ` + bonus (shōyo) ${fmt(bonusAnnual)}` : ""}${ot ? ` + overtime pay ${fmt(ot.overtimePayAnnual)}` : ""}. Japanese pay is monthly as standard (12 equal payments + bonus); the per-period figure is the annual gross ÷ ${periods}.` },
    ];
    if (resident) {
      lines.push({
        label: "National income tax (shotokuzei)",
        amountAnnual: nationalTaxTotal,
        amountPerPeriod: perPeriod(nationalTaxTotal),
        kind: "tax",
        note: `Employment income ${fmt(national!.employmentIncome)} (gross ${fmt(grossAnnual)} − employment income deduction ${fmt(national!.employmentIncomeDeduction)}); taxable ${fmt(national!.taxableIncome)} (employment income − social insurance ${fmt(national!.socialInsurance)} − basic deduction ${fmt(national!.basicDeduction)}, rounded down to the nearest ¥1,000); tax ${fmt(national!.tax)} + 2.1% reconstruction surtax ${fmt(national!.surtax)}. This is the ANNUAL liability — monthly withholding uses the NTA withholding tables and is reconciled at the December year-end adjustment (nenmatsu chōsei).`,
      });
      lines.push({
        label: "Resident tax (jūminzei)",
        amountAnnual: residentTaxTotal,
        amountPerPeriod: perPeriod(residentTaxTotal),
        kind: firstYear ? "info" : "tax",
        note: firstYear
          ? "¥0 — a first-year employee pays no resident tax in year 1: resident tax is charged on the PRIOR year's income, payable June–May. It will appear in year 2, based on this year's income."
          : `Base ${fmt(residentTax!.base)} (employment income − social insurance − resident basic deduction ¥430,000, rounded down to the nearest ¥1,000); 10% = ${fmt(residentTax!.incomePortion)} − adjustment deduction ${fmt(residentTax!.adjustment)} + per-capita levy ${fmt(residentTax!.perCapita)}. Charged on the PRIOR year's income, payable June (following year) – May and withheld monthly — the figure shown is what THIS year's income will produce next year (as if last year's income were the same).`,
      });
    } else {
      lines.push({
        label: "National income tax — non-resident withholding (20.42%)",
        amountAnnual: nonResidentTax,
        amountPerPeriod: perPeriod(nonResidentTax),
        kind: "tax",
        note: "Flat 20.42% of gross salary (20% + the 2.1% reconstruction surtax, NTA No.12006) — no deductions, no basic deduction, no resident tax. Withholding is generally final for non-residents; no return is filed.",
      });
      lines.push({
        label: "Resident tax (jūminzei)",
        amountAnnual: 0,
        amountPerPeriod: 0,
        kind: "info",
        note: "¥0 — non-residents do not pay resident tax.",
      });
    }
    lines.push(
      {
        label: `Health insurance (kenkō hoken, Kyōkai Kenpo ${JP_PREFECTURE_LABELS[prefecture]})`,
        amountAnnual: si.healthAnnual,
        amountPerPeriod: perPeriod(si.healthAnnual),
        kind: "deduction",
        note: `Employee share ${(healthRateTotal * 50).toFixed(3).replace(/\.?0+$/, "")}% of the standard monthly remuneration (approximated by the actual monthly pay ${fmt(si.monthlySalary)}${si.healthCapped ? `, capped at the ¥1,390,000/month SMR cap` : ""})${bonusAnnual > 0 ? ` + bonus (capped at ¥5,730,000/year)` : ""}. Employer pays the other half on top of your pay. Health insurance unions (kenpo kumiai) and mutual aid associations set their own rates — this engine is Kyōkai Kenpo only.`,
      },
      {
        label: "Child & childcare support levy",
        amountAnnual: si.childLevyAnnual,
        amountPerPeriod: perPeriod(si.childLevyAnnual),
        kind: "deduction",
        note: "Employee share 0.115% (total 0.23% from Apr 2026), collected with health insurance. Employer pays the other 0.115% on top of your pay; the levy rises to 0.4% total by 2028.",
      },
    );
    if (si.careAnnual > 0) {
      lines.push({
        label: "Long-term care insurance (kaigo hoken)",
        amountAnnual: si.careAnnual,
        amountPerPeriod: perPeriod(si.careAnnual),
        kind: "deduction",
        note: "Employee share 0.81% (total 1.62%) — charged only at ages 40–64 (Category 2 insured persons). Employer pays the other 0.81% on top of your pay.",
      });
    } else {
      lines.push({
        label: "Long-term care insurance (kaigo hoken)",
        amountAnnual: 0,
        amountPerPeriod: 0,
        kind: "info",
        note: age >= 65
          ? "¥0 from salary — at 65+ you are a Category 1 insured person and pay care insurance separately (deducted from your pension or billed by your municipality), not from your salary."
          : "¥0 — care insurance is charged only at ages 40–64 (Category 2 insured persons).",
      });
    }
    lines.push(
      {
        label: "Employees' pension (kōsei nenkin)",
        amountAnnual: si.pensionAnnual,
        amountPerPeriod: perPeriod(si.pensionAnnual),
        kind: "deduction",
        note: `Employee share 9.15% (total 18.3%, fixed since Sep 2017) of the standard monthly remuneration (approximated by the actual monthly pay ${fmt(si.monthlySalary)}${si.pensionCapped ? `, capped at the ¥650,000/month SMR cap` : ""})${bonusAnnual > 0 ? ` + bonus (capped at ¥1,500,000 per payment)` : ""}. Employer pays another 9.15% on top of your pay.`,
      },
      {
        label: "Employment insurance (koyō hoken)",
        amountAnnual: si.employmentAnnual,
        amountPerPeriod: perPeriod(si.employmentAnnual),
        kind: "deduction",
        note: "Employee share 0.5% of total wages (salary + bonus + overtime), no cap — general business, FY2026 (from 1 Apr 2026). Employer pays 0.85% on top of your pay. Jan–Mar 2026 was 0.55%, so the blended calendar-2026 rate would be 0.5125% — this engine uses 0.5% flat (as the research worked examples do).",
      },
      {
        label: "Employer social insurance (info only)",
        amountAnnual: si.employerAnnual,
        amountPerPeriod: perPeriod(si.employerAnnual),
        kind: "info",
        note: `Your employer pays ${fmt(si.employerAnnual)}/yr on top of your pay (health + child levy + care + pension + employment insurance 0.85% + child-rearing contribution 0.36% of ${fmt(monthlySalary * 12 + bonusAnnual)}/yr total wages) — never deducted from your take-home pay. Workers' accident compensation (0.25%–8.8% by industry) is also employer-only and is not in this figure.`,
      },
    );
    if (bonusAnnual > 0) {
      lines.push({
        label: "Bonus (shōyo)",
        amountAnnual: bonusAnnual,
        amountPerPeriod: perPeriod(bonusAnnual),
        kind: "info",
        note: `${fmt(bonusAnnual)}/yr in ${bonusPayments} payment${bonusPayments === 1 ? "" : "s"} — included in the gross for income tax and resident tax. Social insurance on the bonus: health capped at ¥5,730,000/year cumulative${si.bonusHealthCapped ? " (cap applied)" : ""}, pension capped at ¥1,500,000 per payment${si.bonusPensionCapped ? " (cap applied)" : ""}. A payment made 4+ times a year is not a bonus for SI purposes.`,
      });
    }
    if (ot) {
      lines.push({
        label: "Overtime pay (Labour Standards Act)",
        amountAnnual: ot.overtimePayAnnual,
        amountPerPeriod: perPeriod(ot.overtimePayAnnual),
        kind: "info",
        note: `${ot.overtimeHoursAnnual} h/year at ${fmt(otHourlyRate)}/h: OT up to 60 h/month ×125% (${otHoursMonthly} h/mo), OT beyond 60 h/month ×150% (${otOver60HoursMonthly} h/mo), statutory rest-day work ×135% (${restDayHoursMonthly} h/mo), night work 22:00–05:00 ×125% (${nightHoursMonthly} h/mo, stacks — OT at night is 150%). Premium over the ordinary rate ${fmt(ot.overtimePremiumAnnual)}. Overtime is ordinary taxable income.`,
      });
    }

    const marginalRate = resident ? national!.marginal : JP_NONRESIDENT_RATE;
    const effectiveRate = grossAnnual > 0
      ? Math.round(((nationalTaxTotal + residentTaxTotal) / grossAnnual) * 10000) / 10000
      : 0;

    const warnings: string[] = [
      "Standard monthly remuneration: social insurance is charged on the SMR GRADES, not on exact pay — this engine approximates SMR by your actual monthly pay. A payslip's premiums are computed on the SMR grade, so small differences (up to a few thousand yen a year) are expected; check your payslip's 標準報酬月額 for the exact figure.",
      "Monthly withholding is NOT the annual liability: national income tax is shown as the annual liability, settled at the December year-end adjustment (nenmatsu chōsei). Jan–Nov 2026 withholding used the OLD basic deduction (¥580,000) and employment deduction minimum (¥650,000); the difference comes back in December. Bonus withholding (table method) is not modelled.",
      "Employment insurance uses 0.5% flat for calendar 2026; Jan–Mar 2026 was 0.55% (blended 0.5125%). The difference is at most ¥625 on a ¥5,000,000 salary.",
      "Single, no dependents, salary income only: spouse deduction, dependent deductions (general / specific / elderly), single-parent deduction, disability deduction, life/medical insurance deductions, housing-loan deduction, furusato nōzei and iDeCo are NOT modelled — a married employee or a parent will owe less tax than this calculator shows.",
    ];
    if (firstYear) {
      warnings.push("First-year employee: resident tax is ¥0 this year, but it will appear in year 2, based on this year's income (roughly the amount shown in the steady-state calculation). Budget for it — it is about ¥170,000–¥240,000 a year at typical salaries.");
    } else if (resident) {
      warnings.push("Resident tax is charged on the PRIOR year's income, payable June–May — the figure shown is what THIS year's income will produce next year (as if last year's income were the same). If your income changed, next year's bill will be based on last year's income, not this year's.");
    }
    if (prefecture === "other") {
      warnings.push("The health insurance rate is your own entered figure — the calculator does not verify it. Only Tokyo (9.85%), Osaka (10.13%), Hokkaidō (10.28%), Niigata (9.21%) and Saga (10.55%) have verified FY2026 Kyōkai Kenpo rates in this engine; never apply one prefecture's rate to another.");
    }
    if (si.pensionCapped) {
      warnings.push("The employees' pension SMR cap (¥650,000/month) applied — pension is charged on ¥650,000/month, not on the full monthly salary.");
    }
    if (si.healthCapped) {
      warnings.push("The health insurance SMR cap (¥1,390,000/month) applied — health insurance, the child levy and care insurance are charged on ¥1,390,000/month, not on the full monthly salary.");
    }
    if (si.bonusPensionCapped) {
      warnings.push(`The bonus pension cap (¥1,500,000 per payment × ${bonusPayments} payments) applied — pension on the bonus is charged on ¥${(1500000 * bonusPayments).toLocaleString("ja-JP")}, not on the full bonus.`);
    }
    if (si.bonusHealthCapped) {
      warnings.push("The bonus health cap (¥5,730,000/year cumulative) applied — health insurance, the child levy and care insurance on the bonus are charged on ¥5,730,000, not on the full bonus.");
    }
    if (age >= 70) {
      warnings.push("Age 70 or over: employees' pension is ¥0 — you are outside the employees' pension scheme at this age (the pension is not charged from salary).");
    }
    if (age >= 65) {
      warnings.push("Age 65 or over: care insurance is ¥0 from salary — you are a Category 1 insured person and pay care insurance separately (deducted from your pension or billed by your municipality).");
    }
    if (bonusPayments >= 4) {
      warnings.push("A payment made 4+ times a year is NOT a bonus for social-insurance purposes — it is treated as regular salary. This engine still caps it as a bonus; check with your payroll department.");
    }
    if (ot) {
      if (!article36) {
        warnings.push("NO Article 36 (36-kyōtei) agreement is in place: overtime beyond statutory hours / on rest days is PROHIBITED without a written agreement filed with the Labour Standards Inspection Office. The calculation above still prices the hours — fix the agreement, not the calculator.");
      }
      if (ot.otMonthly > 45) {
        warnings.push(`Overtime is ${ot.otMonthly} h/month — above the 45 h/month cap (360 h/year). Only a special-clause Article 36 agreement permits more, and even then: 720 h/year maximum, over 45 h in at most 6 months a year, OT + rest-day work under 100 h in any single month, average ≤80 h/month over any 2–6 month span. Breach is a criminal offence (up to 6 months / ¥300,000 fine).`);
      }
      if (ot.otPlusRestMonthly >= 100) {
        warnings.push(`Overtime + rest-day work is ${ot.otPlusRestMonthly} h/month — at or above the 100 h/month single-month limit (even under a special-clause Article 36 agreement, OT + rest-day work must stay under 100 hours in any single month).`);
      }
      if (ot.overtimeHoursAnnual > 360) {
        warnings.push(`Overtime + rest-day work is ${ot.overtimeHoursAnnual} h/year — above the 360 h/year cap (720 h/year only under a special-clause Article 36 agreement).`);
      }
    }
    if (!resident) {
      warnings.push("Non-resident: the 20.42% withholding is generally final — no return is filed. Employees covered by a social-security totalization agreement may be exempt from Japanese social insurance — this engine still charges it; check your agreement.");
    }
    if (resident && national && national.employmentIncome > 8500000) {
      warnings.push("Salary over ¥8,500,000: the income amount adjustment deduction (up to ¥150,000, for a dependent under 23 or a special disabled dependent) is NOT modelled — if you have a qualifying dependent, your tax is lower than shown.");
    }

    const assumptions: string[] = [
      `Calendar year 2026 (Reiwa 8); ${resident ? "resident" : "non-resident"} individual, single, no dependents, age ${age}; pay frequency: ${input.frequency} (${periods} periods). Salary is the only income; no capital gains or other special-rate income.`,
      resident
        ? `National income tax: employment income ${fmt(national!.employmentIncome)} (gross ${fmt(grossAnnual)} − employment income deduction ${fmt(national!.employmentIncomeDeduction)}: ${grossAnnual <= 2200000 ? "minimum ¥740,000" : grossAnnual <= 3600000 ? "30% + ¥80,000" : grossAnnual <= 6600000 ? "20% + ¥440,000" : grossAnnual <= 8500000 ? "10% + ¥1,100,000" : "capped at ¥1,950,000"}); taxable ${fmt(national!.taxableIncome)} (employment income − social insurance ${fmt(national!.socialInsurance)} − basic deduction ${fmt(national!.basicDeduction)}, rounded down to the nearest ¥1,000); tax ${fmt(national!.tax)} by the NTA No.2260 quick-calculation table (marginal ${(national!.marginal * 100).toFixed(0)}%) + 2.1% reconstruction surtax ${fmt(national!.surtax)} → ${fmt(national!.totalTax)}/yr. The 2026 basic deduction (¥1,040,000 at total income ≤ ¥4,890,000) and employment deduction minimum (¥740,000) are the 2026–27 time-limited figures, in force 1 Dec 2026 and settled at the December year-end adjustment.`
        : `Non-resident: flat 20.42% withholding on the gross salary (NTA No.12006) — ${fmt(nonResidentTax)}/yr, no deductions, no resident tax.`,
      resident
        ? firstYear
          ? "Resident tax (jūminzei): ¥0 — first-year employee. Resident tax is charged on the prior year's income, payable June–May, so it appears in year 2 (roughly the steady-state amount for this salary)."
          : `Resident tax (jūminzei): base ${fmt(residentTax!.base)} (employment income − social insurance − resident basic deduction ¥430,000, rounded down to the nearest ¥1,000); 10% = ${fmt(residentTax!.incomePortion)} − adjustment deduction ${fmt(residentTax!.adjustment)} + per-capita levy ${fmt(residentTax!.perCapita)} → ${fmt(residentTax!.total)}/yr. The adjustment deduction uses the FIXED statutory ¥50,000 basic-deduction difference (5% of it, floored at ¥2,500) — not the actual 2026 difference of ¥610,000. Per-capita is the ¥5,000 standard (incl. ¥1,000 forest environment tax); municipalities vary slightly.`
        : "Resident tax: ¥0 — non-residents do not pay resident tax.",
      `Social insurance (employee, Kyōkai Kenpo ${JP_PREFECTURE_LABELS[prefecture]}): health ${fmt(si.healthAnnual)}/yr (${(healthRateTotal * 50).toFixed(3).replace(/\.?0+$/, "")}% of the standard monthly remuneration, approximated by the actual monthly pay ${fmt(si.monthlySalary)}${si.healthCapped ? " — capped at ¥1,390,000/month" : ""}); child & childcare support levy ${fmt(si.childLevyAnnual)}/yr (0.115%); ${si.careAnnual > 0 ? `care ${fmt(si.careAnnual)}/yr (0.81%, ages 40–64); ` : "care ¥0 (ages 40–64 only); "}pension ${fmt(si.pensionAnnual)}/yr (9.15%${si.pensionCapped ? ", capped at ¥650,000/month" : ""}); employment insurance ${fmt(si.employmentAnnual)}/yr (0.5% of total wages incl. bonus + overtime, general business, FY2026). Employer pays ${fmt(si.employerAnnual)}/yr on top of your pay (incl. child-rearing contribution 0.36% of ${fmt(si.employerChildRearingAnnual / 0.0036)}/yr).`,
      "Single employer, single job, same pay every period, full calendar year; bonus paid in equal instalments; no other income, no tax credits beyond the basic deduction.",
    ];
    if (ot) {
      assumptions.push(`Overtime: ${ot.overtimeHoursAnnual} h/year at ${fmt(otHourlyRate)}/h — OT up to 60 h/month ×125% (${otHoursMonthly} h/mo), OT beyond 60 h/month ×150% (${otOver60HoursMonthly} h/mo), statutory rest-day work ×135% (${restDayHoursMonthly} h/mo), night work 22:00–05:00 ×125% (${nightHoursMonthly} h/mo, stacks — OT at night is 150%). Premium over the ordinary rate ${fmt(ot.overtimePremiumAnnual)}. Overtime is ordinary taxable income. Caps: 45 h/month, 360 h/year (special clause 720 h/year, OT + rest-day <100 h in any single month).${article36 ? "" : " NO Article 36 agreement is in place."}`);
    }
    if (bonusAnnual > 0) {
      assumptions.push(`Bonus (shōyo): ${fmt(bonusAnnual)}/yr in ${bonusPayments} payment${bonusPayments === 1 ? "" : "s"} — included in the gross for income tax and resident tax. Social insurance on the bonus: health capped at ¥5,730,000/year cumulative, pension capped at ¥1,500,000 per payment.`);
    }

    return {
      country: "JP",
      jurisdiction: `JP-${prefecture.toUpperCase()}`,
      taxYear: JP_2026_TAX_YEAR,
      currency: "JPY",
      grossAnnual,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: nationalTaxTotal,
      annualWithholding: nationalTaxTotal,
      marginalRate,
      effectiveRate,
      ssCapPaycheck: null,
      jpIncomeTaxAnnual: nationalTaxBase,
      jpSurtaxAnnual: surtax,
      jpResidentTaxAnnual: residentTaxTotal,
      jpSiAnnual: si.totalAnnual,
      jpSiHealthAnnual: si.healthAnnual,
      jpSiChildLevyAnnual: si.childLevyAnnual,
      jpSiPensionAnnual: si.pensionAnnual,
      jpSiCareAnnual: si.careAnnual,
      jpSiEmploymentAnnual: si.employmentAnnual,
      jpSiEmployerAnnual: si.employerAnnual,
      jpEmploymentIncomeAnnual: resident ? national!.employmentIncome : 0,
      jpTaxableAnnual: resident ? national!.taxableIncome : 0,
      jpResidentBaseAnnual: resident ? residentTax!.base : 0,
      jpAdjustmentAnnual: resident ? residentTax!.adjustment : 0,
      jpOtPayAnnual: ot?.overtimePayAnnual ?? 0,
      jpBonusAnnual: bonusAnnual,
      jpNonResident: !resident,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: JP_2026_DATASET_VERSION,
      verifiedAt: JP_2026_VERIFIED_AT,
      sources: JP_2026_SOURCES,
      assumptions,
      exclusions: [
        "Spouse deduction, dependent deductions (general / specific / elderly), single-parent deduction and disability deduction — not modelled. This calculator is single, no dependents; a married employee or a parent will owe less tax than shown.",
        "The income amount adjustment deduction (shotoku kingaku chōsei kōjo, up to ¥150,000 for salary over ¥8,500,000 with a dependent under 23 or a special disabled dependent) — not modelled.",
        "Life insurance / earthquake insurance deductions, medical expense deduction, housing-loan (mortgage) deduction, furusato nōzei (hometown tax) and iDeCo — not modelled.",
        "Standard monthly remuneration (SMR) grades — social insurance is approximated on actual pay, not on the grade table. A payslip's premiums are computed on the SMR grade; small differences are expected.",
        "Monthly withholding tables and bonus withholding (table method) — national tax is shown as the annual liability, settled at the December year-end adjustment (nenmatsu chōsei).",
        "Health insurance unions (kenpo kumiai) and mutual aid associations (kyōsai kumiai) — their rates differ from Kyōkai Kenpo; only the five verified Kyōkai Kenpo prefectures (Tokyo, Osaka, Hokkaidō, Niigata, Saga) plus a custom rate are offered.",
        "Workers' accident compensation (employer-only, 0.25%–8.8% by industry) and National Pension (self-employed, flat ¥17,920/month) — not in this employee engine.",
        "Social-security totalization agreements (non-residents may be exempt from Japanese SI) — not modelled.",
        "2027+ rules: defence special income tax 1% + reconstruction surtax 1.1% = the same 2.1% combined, so 2026 is unaffected. From 2028 the basic deduction falls back to ¥620,000 and the employment deduction minimum to ¥690,000 as the law stands — no 2028 mode.",
      ],
      warnings,
      state: { code: prefecture.toUpperCase(), name: JP_PREFECTURE_LABELS[prefecture], status: "implemented", stateTaxAnnual: residentTaxTotal, stateTaxPerPeriod: perPeriod(residentTaxTotal) },
    };
  },
};

// ------------------------------------------------------------ BR adapter ---

export const brAdapter: CountryAdapter = {
  info: countryInfo("BR"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== BR_2026_TAX_YEAR) {
      throw new Error(`Brazil engine supports tax year ${BR_2026_TAX_YEAR} only (requested ${input.taxYear}).`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    if (input.frequency !== "monthly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not a Brazil pay frequency — CLT pay is monthly (CLT art. 459: pay by the 5th working day of the following month). Enter the monthly salary; the annual view adds the 13th salary and the vacation month.`,
      );
    }
    const periods = 12;
    // The UI passes annualGross = monthly salary × 12; the monthly
    // salary is the primary input for every Brazilian calculation.
    const monthlySalary = roundToCents(input.annualGross / 12);
    const dependants = Math.max(0, Math.floor(input.brDependants ?? 0));
    const alimonyMonthly = Math.max(0, input.brAlimonyMonthly ?? 0);
    const otherDeductionsMonthly = Math.max(0, input.brOtherDeductionsMonthly ?? 0);
    const monthsWorked = Math.min(12, Math.max(0, Math.floor(input.brMonthsWorked ?? 12)));
    const include13th = input.brInclude13th ?? true;
    const includeVacation = input.brIncludeVacation ?? true;
    const regionalFloor = input.brRegionalFloorMonthly ?? null;
    if (regionalFloor !== null && regionalFloor < 0) throw new Error("The regional floor must be non-negative.");

    // Overtime pay is ADDITIONAL to the salary entered (banded premiums + DSR reflex).
    const otMonth = input.brOtMonth ?? 1;
    if (!Number.isInteger(otMonth) || otMonth < 1 || otMonth > 12) {
      throw new Error("Enter the calendar month (1–12) the overtime is worked in — it sets the hourly divisor (220 Jan–Nov, 210 Dec 2026).");
    }
    const otHoursMonthly = Math.max(0, input.brOtHoursMonthly ?? 0);
    const sundayHoursMonthly = Math.max(0, input.brSundayHoursMonthly ?? 0);
    const nightOtHoursMonthly = Math.max(0, input.brNightOtHoursMonthly ?? 0);
    const customOtHoursMonthly = Math.max(0, input.brCustomOtHoursMonthly ?? 0);
    const customOtMultiplier = input.brCustomOtMultiplier ?? 1.5;
    if (customOtHoursMonthly > 0 && (customOtMultiplier < 1 || !Number.isFinite(customOtMultiplier))) {
      throw new Error("Enter a custom overtime multiplier of at least 1.0 (e.g. 2.0 for double time in the collective agreement).");
    }
    const anyOt = otHoursMonthly + sundayHoursMonthly + nightOtHoursMonthly + customOtHoursMonthly > 0;
    const ot = anyOt
      ? overtimePayBR({
          monthlySalary,
          month: otMonth,
          otHoursMonthly,
          sundayHoursMonthly,
          nightOtHoursMonthly,
          customHoursMonthly: customOtHoursMonthly,
          customMultiplier: customOtMultiplier,
          workingDays: input.brWorkingDays ?? 26,
          restDays: input.brRestDays ?? 4,
          includeDsr: input.brIncludeDsr ?? true,
        })
      : null;
    const otPayMonthly = ot?.totalMonthly ?? 0;
    const divisor = brHourlyDivisor(otMonth);

    // (1) Monthly gross: salary + overtime pay.
    const monthlyGross = roundToCents(monthlySalary + otPayMonthly);
    // (2) INSS, progressive, on the monthly gross (incl. overtime pay).
    const inss = inssMonthly(monthlyGross);
    // (3) IRRF: base = gross − max(legal deductions, simplified R$ 607.20); then the Lei 15.270 reduction ON THE GROSS SALARY.
    const irrf = irrfMonthly({ grossMonthly: monthlyGross, inssMonthly: inss, dependants, alimonyMonthly });
    const fgtsMonthly = roundToCents(monthlyGross * BR_FGTS_RATE);
    const monthlyNet = roundToCents(monthlyGross - inss - irrf.tax - otherDeductionsMonthly);

    // (5) 13th salary, INSS + IRRF calculated separately on the full 13th.
    const thirteenth = include13th
      ? thirteenthBR({ monthlySalary, monthsWorked, dependants, alimonyMonthly })
      : { gross: 0, inss: 0, irrf: irrfMonthly({ grossMonthly: 0, inssMonthly: 0 }), net: 0, firstInstalment: 0, secondInstalment: 0, fgts: 0, monthsWorked };
    // (6) Vacation month: salary + the 1/3 bonus, taxed in its own month.
    const vacation = includeVacation
      ? vacationBR({ monthlySalary, dependants, alimonyMonthly })
      : { gross: 0, third: 0, inss: 0, irrf: irrfMonthly({ grossMonthly: 0, inssMonthly: 0 }), net: 0, fgts: 0 };

    // (7) Annual view: 11 monthly nets + vacation-month net + 13th net
    // (the vacation month replaces one regular month).
    const regularMonths = includeVacation ? 11 : 12;
    const grossAnnual = roundToCents(regularMonths * monthlyGross + vacation.gross + thirteenth.gross);
    const netAnnual = roundToCents(regularMonths * monthlyNet + vacation.net + thirteenth.net);
    const inssAnnual = roundToCents(regularMonths * inss + vacation.inss + thirteenth.inss);
    const irrfAnnual = roundToCents(regularMonths * irrf.tax + vacation.irrf.tax + thirteenth.irrf.tax);
    const reductionAnnual = roundToCents(regularMonths * irrf.reduction + vacation.irrf.reduction + thirteenth.irrf.reduction);
    const fgtsAnnual = roundToCents(grossAnnual * BR_FGTS_RATE);
    const otPayAnnual = roundToCents(regularMonths * otPayMonthly);

    const marginalRate = irrf.rate;
    const effectiveRate = grossAnnual > 0 ? roundToCents((inssAnnual + irrfAnnual) / grossAnnual * 100) / 100 : 0;
    const grossPerPeriod = monthlyGross;
    const netPerPeriod = monthlyNet;
    const fmt = (n: number) => `R$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const warnings: string[] = [];
    if (monthlySalary > 0 && monthlySalary < BR_MINIMUM_WAGE_MONTHLY) {
      warnings.push(`Monthly salary ${fmt(monthlySalary)} is below the national minimum wage (R$ 1,621.00/month, Decreto nº 12.797/2025). A CLT salary cannot legally be below the minimum wage or the applicable regional floor (piso regional).`);
    }
    if (regionalFloor !== null && monthlySalary > 0 && monthlySalary < regionalFloor) {
      warnings.push(`Monthly salary ${fmt(monthlySalary)} is below the regional floor (piso regional) you entered (${fmt(regionalFloor)}/month). The engine does not hard-code any regional floor — check your state's floor (some states set higher floors than the national R$ 1,621).`);
    }
    if (anyOt && otMonth === 12) {
      warnings.push("December 2026 overtime is priced at divisor 210 (the 42 h week under EC 141/2026 + Decreto 13.173/2026), but the 42 h rule applies only from 16 December 2026 — the first half of December is still divisor 220, so this December figure is an approximation. The STF liminar (12 Nov 2026) transition rule (5 days × 8 h 24 min, the extra 24 min/day not overtime until 15 Dec 2027) is NOT modelled, and the Plenary had not confirmed the liminar when this was written.");
    }
    if (anyOt && ot!.totalHoursMonthly > 52) {
      warnings.push(`Overtime of ${ot!.totalHoursMonthly} h/month exceeds the 2 extra hours/day cap (CLT art. 59) on a 26-working-day month — the engine prices the hours entered, it does not refuse the calculation. Check the cap and your collective agreement.`);
    }
    if (anyOt && ot!.dsrMonthly > 0) {
      warnings.push(`The DSR reflex (${fmt(ot!.dsrMonthly)}/month) is an estimate: habitual overtime ÷ ${input.brWorkingDays ?? 26} working days × ${input.brRestDays ?? 4} Sundays/holidays. The exact DSR depends on the month's calendar — check your holerite (payslip) for the exact figure.`);
    }
    if (anyOt) {
      warnings.push("Habitual overtime is averaged into the 13th salary and the vacation pay (média de horas extras) in real payroll — this engine computes the 13th and the vacation month on the base salary only, so a worker with habitual overtime will receive more 13th/vacation pay than shown.");
    }
    if (include13th && monthsWorked < 12) {
      warnings.push(`The 13th salary is proportional (${monthsWorked}/12 of the monthly salary — a month counts if ≥15 days were worked). The annual view still assumes the current monthly salary for the whole year.`);
    }
    if (grossAnnual > 600000) {
      warnings.push(`Annual income ${fmt(grossAnnual)} is above R$ 600,000 — Lei 15.270/2025 also creates a progressive minimum tax of up to 10% on annual income above R$ 600,000 (reaching 10% at R$ 1.2m), settled on the annual return. It is NOT modelled in this monthly calculator; your annual tax will be higher than shown.`);
    }

    const lines: PaycheckLineItem[] = [
      {
        label: "Gross pay (salário bruto)",
        amountAnnual: grossAnnual,
        amountPerPeriod: grossPerPeriod,
        kind: "gross",
        note: `Monthly salary ${fmt(monthlySalary)}${anyOt ? ` + overtime pay ${fmt(otPayMonthly)}/month (hourly ${fmt(ot!.hourlyRate)}, divisor ${divisor})` : ""}. Annual gross = ${regularMonths} regular months + vacation month ${fmt(vacation.gross)} + 13th ${fmt(thirteenth.gross)} — never "12 × monthly".`,
      },
      {
        label: "INSS (employee social security)",
        amountAnnual: inssAnnual,
        amountPerPeriod: inss,
        kind: "deduction",
        note: `Progressive by bracket on the monthly gross: 7.5% to R$ 1,621.00, 9% to R$ 2,902.84, 12% to R$ 4,354.27, 14% to the R$ 8,475.55 ceiling (max R$ 988.09/month${monthlyGross >= BR_INSS_CEILING ? " — ceiling reached" : ""}). The 13th's INSS (${fmt(thirteenth.inss)}) is calculated separately, not added to December's salary.`,
      },
      {
        label: "IRRF (income tax withheld at source)",
        amountAnnual: irrfAnnual,
        amountPerPeriod: irrf.tax,
        kind: "tax",
        note: `Base ${fmt(irrf.base)} (gross ${fmt(monthlyGross)} − ${irrf.deductionKind === "legal" ? `legal deductions ${fmt(irrf.legalDeductions)} (INSS ${fmt(inss)}${dependants > 0 ? ` + ${dependants} dependant${dependants === 1 ? "" : "s"} × R$ 189,59` : ""}${alimonyMonthly > 0 ? ` + alimony ${fmt(alimonyMonthly)}` : ""})` : `simplified discount R$ 607,20 (more favourable than the legal deductions ${fmt(irrf.legalDeductions)})`}); tax ${fmt(irrf.taxBeforeReduction)} at ${(irrf.rate * 100).toFixed(1).replace(/\.0$/, "")}% (parcela a deduzir ${fmt(irrf.parcelaDeduzir)}) − Lei 15.270 reduction ${fmt(irrf.reduction)}. Monthly withholding; the final liability is settled on the annual return (filed 2027).`,
      },
      {
        label: "Lei 15.270/2025 reduction",
        amountAnnual: reductionAnnual,
        amountPerPeriod: irrf.reduction,
        kind: "info",
        note: `Computed on the GROSS monthly salary, not the tax base — verified on Receita Federal's own published examples (Ex. 4: 978,62 − 0,133145 × R$ 6.000,00 = R$ 179,75; Ex. 5 states the table uses the salary value, "e não o da base de cálculo"). Tax is zeroed to a gross of R$ 5,000/month; the reduction then falls linearly to zero at R$ 7,350${monthlyGross > BR_REDUCTION_END ? " — this salary is above R$ 7,350, so no reduction applies" : ""}.`,
      },
    ];
    if (anyOt) {
      lines.push({
        label: "Overtime pay (horas extras)",
        amountAnnual: otPayAnnual,
        amountPerPeriod: otPayMonthly,
        kind: "info",
        note: `Hourly rate ${fmt(ot!.hourlyRate)} (salary ÷ ${divisor}${otMonth === 12 ? ", EC 141/2026 42 h week from 16 Dec 2026" : ", 44 h week"}): ${otHoursMonthly > 0 ? `+50% ${otHoursMonthly} h/mo; ` : ""}${sundayHoursMonthly > 0 ? `Sundays/holidays double (×2) ${sundayHoursMonthly} h/mo; ` : ""}${nightOtHoursMonthly > 0 ? `night overtime ×1.7 (+50% + 20%) ${nightOtHoursMonthly} h/mo; ` : ""}${customOtHoursMonthly > 0 ? `custom ×${customOtMultiplier} ${customOtHoursMonthly} h/mo; ` : ""}premium over the ordinary rate ${fmt(ot!.premiumMonthly)}/mo${ot!.dsrMonthly > 0 ? `, incl. DSR reflex ${fmt(ot!.dsrMonthly)}/mo` : ""}. Overtime is ordinary taxable income (INSS + IRRF apply).`,
      });
    }
    if (otherDeductionsMonthly > 0) {
      lines.push({
        label: "Other deductions (vale-transporte, meal voucher, health plan)",
        amountAnnual: roundToCents(otherDeductionsMonthly * 12),
        amountPerPeriod: otherDeductionsMonthly,
        kind: "deduction",
        note: "Contract-specific items, deducted from the net pay — never from the IRRF base (they are not statutory IRRF deductions).",
      });
    }
    lines.push(
      {
        label: "FGTS (employer deposit)",
        amountAnnual: fgtsAnnual,
        amountPerPeriod: fgtsMonthly,
        kind: "info",
        note: "8% of gross, deposited by the EMPLOYER in your linked FGTS account (Lei nº 8.036/1990, art. 15) — never deducted from your net pay. Shown so you can check your account, not as a deduction.",
      },
      {
        label: "13th salary (décimo terceiro) — net",
        amountAnnual: thirteenth.net,
        amountPerPeriod: 0,
        kind: "info",
        note: include13th
          ? `Gross ${fmt(thirteenth.gross)} (INSS ${fmt(thirteenth.inss)} + IRRF ${fmt(thirteenth.irrf.tax)} calculated separately on the full 13th); 1st instalment ${fmt(thirteenth.firstInstalment)} by 30 Nov (no deductions), 2nd instalment ${fmt(thirteenth.secondInstalment)} by 20 Dec — in 2026 the 20th is a Sunday, so Fri 18 Dec. FGTS ${fmt(thirteenth.fgts)} (employer).`
          : "Excluded — the 13th toggle is off, so the annual view is 12 monthly nets only.",
      },
      {
        label: "Vacation month (férias + 1/3) — net",
        amountAnnual: vacation.net,
        amountPerPeriod: 0,
        kind: "info",
        note: includeVacation
          ? `Gross ${fmt(vacation.gross)} = salary ${fmt(monthlySalary)} + 1/3 bonus ${fmt(vacation.third)} (Constitution art. 7º, XVII); INSS ${fmt(vacation.inss)}, IRRF ${fmt(vacation.irrf.tax)}. The vacation month replaces one regular month in the annual view.`
          : "Excluded — the vacation toggle is off, so the annual view is 12 monthly nets only.",
      },
    );

    const assumptions: string[] = [
      `Calendar year 2026; CLT employee, single employer, monthly pay (${periods} periods). Monthly salary ${fmt(monthlySalary)}; annual view = ${regularMonths} regular months + vacation month + 13th salary.`,
      `INSS (Portaria Interministerial MPS/MF nº 13/2026): progressive 7.5% to R$ 1,621.00, 9% to R$ 2,902.84, 12% to R$ 4,354.27, 14% to the R$ 8,475.55 ceiling — ${fmt(inss)}/month on ${fmt(monthlyGross)} (max R$ 988.09/month). The slices are summed unrounded and rounded once (rounding each slice first gives R$ 988.10 at the ceiling, but the official maximum is R$ 988.09).`,
      `IRRF: base ${fmt(irrf.base)} = gross ${fmt(monthlyGross)} − ${irrf.deductionKind} deduction ${fmt(irrf.deductionUsed)}${irrf.deductionKind === "legal" ? ` (INSS ${fmt(inss)}${dependants > 0 ? ` + ${dependants} dependant${dependants === 1 ? "" : "s"} × R$ 189,59` : ""}${alimonyMonthly > 0 ? ` + alimony ${fmt(alimonyMonthly)}` : ""})` : ` (simplified R$ 607,20 — more favourable than the legal deductions ${fmt(irrf.legalDeductions)})`}; tax ${fmt(irrf.taxBeforeReduction)} at ${(irrf.rate * 100).toFixed(1).replace(/\.0$/, "")}% (parcela a deduzir ${fmt(irrf.parcelaDeduzir)}) − Lei 15.270 reduction ${fmt(irrf.reduction)} (computed on the GROSS salary — verified on Receita's published examples) → ${fmt(irrf.tax)}/month.`,
      `FGTS: 8% of gross = ${fmt(fgtsMonthly)}/month (${fmt(fgtsAnnual)}/year), employer-paid only — display-only, never deducted.`,
      include13th
        ? `13th salary: gross ${fmt(thirteenth.gross)} (${monthsWorked}/12 of the monthly salary), INSS ${fmt(thirteenth.inss)} + IRRF ${fmt(thirteenth.irrf.tax)} calculated separately on the full 13th → net ${fmt(thirteenth.net)}; 1st instalment ${fmt(thirteenth.firstInstalment)} (no deductions, by 30 Nov), 2nd instalment ${fmt(thirteenth.secondInstalment)} (by 20 Dec — Fri 18 Dec in 2026).`
        : "13th salary excluded by the toggle — the annual view is 12 monthly nets only.",
      includeVacation
        ? `Vacation month: gross ${fmt(vacation.gross)} (salary + 1/3 bonus ${fmt(vacation.third)}), INSS ${fmt(vacation.inss)}, IRRF ${fmt(vacation.irrf.tax)} → net ${fmt(vacation.net)}. The vacation month replaces one regular month in the annual view.`
        : "Vacation month excluded by the toggle — the annual view is 12 monthly nets only.",
      `Marginal IRRF rate ${(marginalRate * 100).toFixed(1).replace(/\.0$/, "")}%; effective rate (INSS + IRRF) ÷ annual gross ${(effectiveRate * 100).toFixed(2)}%.`,
    ];
    if (anyOt) {
      assumptions.push(`Overtime: hourly rate ${fmt(ot!.hourlyRate)} (salary ÷ ${divisor}${otMonth === 12 ? " — EC 141/2026 42 h week, from 16 Dec 2026" : " — 44 h week"}); ${otHoursMonthly > 0 ? `+50% ${otHoursMonthly} h/mo, ` : ""}${sundayHoursMonthly > 0 ? `Sundays/holidays ×2 ${sundayHoursMonthly} h/mo, ` : ""}${nightOtHoursMonthly > 0 ? `night overtime ×1.7 ${nightOtHoursMonthly} h/mo, ` : ""}${customOtHoursMonthly > 0 ? `custom ×${customOtMultiplier} ${customOtHoursMonthly} h/mo, ` : ""}premium ${fmt(ot!.premiumMonthly)}/mo${ot!.dsrMonthly > 0 ? `, DSR reflex ${fmt(ot!.dsrMonthly)}/mo (habitual OT ÷ ${input.brWorkingDays ?? 26} working days × ${input.brRestDays ?? 4} Sundays/holidays — an estimate)` : ""} → overtime pay ${fmt(otPayMonthly)}/mo, ${fmt(otPayAnnual)}/yr (11 months — none in the vacation month). Overtime is ordinary taxable income.`);
    }
    if (otherDeductionsMonthly > 0) {
      assumptions.push(`Other deductions ${fmt(otherDeductionsMonthly)}/month (vale-transporte, meal voucher, health plan or similar) are deducted from the net pay only — they are not statutory IRRF deductions.`);
    }
    if (regionalFloor !== null) {
      assumptions.push(`Regional floor (piso regional) entered: ${fmt(regionalFloor)}/month — used as a warning only; no regional floor is hard-coded (some states set higher floors than the national R$ 1,621).`);
    }

    return {
      country: "BR",
      jurisdiction: "BR",
      taxYear: BR_2026_TAX_YEAR,
      currency: "BRL",
      grossAnnual,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: irrfAnnual,
      annualWithholding: irrfAnnual,
      marginalRate,
      effectiveRate,
      ssCapPaycheck: monthlyGross >= BR_INSS_CEILING ? 1 : null,
      brInssAnnual: inssAnnual,
      brIrrfAnnual: irrfAnnual,
      brIrrfReductionAnnual: reductionAnnual,
      brFgtsAnnual: fgtsAnnual,
      brThirteenthGrossAnnual: thirteenth.gross,
      brThirteenthNetAnnual: thirteenth.net,
      brThirteenthFirstInstalment: thirteenth.firstInstalment,
      brThirteenthSecondInstalment: thirteenth.secondInstalment,
      brVacationGrossAnnual: vacation.gross,
      brVacationNetAnnual: vacation.net,
      brVacationThirdAnnual: vacation.third,
      brOtPayAnnual: otPayAnnual,
      brDivisor: divisor,
      brMonthlySalary: monthlySalary,
      brMonthsWorked: monthsWorked,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: BR_2026_DATASET_VERSION,
      verifiedAt: BR_2026_VERIFIED_AT,
      sources: BR_2026_SOURCES,
      assumptions,
      exclusions: [
        "State-level differences — some states have higher regional floors (pisos regionais); the engine checks only the national R$ 1,621 floor and takes an optional user-entered regional floor as a warning. Never apply one state's floor to another.",
        "The high-income surcharge (Lei 15.270/2025: progressive minimum tax up to 10% on ANNUAL income above R$ 600,000, reaching 10% at R$ 1.2m) — annual-only, not monthly withholding; not modelled, warned above R$ 600,000/year.",
        "Habitual overtime averaged into the 13th salary and the vacation pay (média de horas extras) — the 13th and vacation are computed on the base salary only.",
        "The night hour counts as 52 min 30 s (CLT art. 73) — the engine charges +20% on the hour worked, it does not convert night hours to 52.5-minute hours.",
        "Multiple jobs — salaries are summed for INSS banding and capped at the ceiling; this engine is a single employer only.",
        "Over-65 pension income — the exempt slice (R$ 1,903.98/month) is not modelled; this engine is salary income only. Annual deductions (education cap R$ 3,561.50, annual simplified cap R$ 17,640.00) are not itemised — the monthly engine uses the monthly figures.",
        "The CLT text on Planalto was not opened in this build — the overtime rules rest on four agreeing secondary legal summaries; verify CLT arts. 59/64/73 on Planalto before a future audit. The STF liminar's transition rule (8 h 24 min days, extra 24 min not overtime until 15 Dec 2027) is not modelled.",
        "Contribuinte individual / facultativo / MEI (5% / 11% / 20% on the minimum-to-ceiling range) and PJ (pessoa jurídica) — out of scope; this engine is a CLT employee only. Vale-transporte, meal vouchers and health plans are contract-specific — only via the optional post-tax 'other deductions' figure.",
        "The 40 h week / divisor 200 step (EC 141/2026, from 16 Dec 2027) — not a mode; this engine is calendar 2026 only.",
        "Mexico is a separate adapter — nothing in this file applies to Mexico (Mexico's subsidio is a fixed amount with a cliff; Brazil's reduction is a post-table reduction on gross).",
      ],
      warnings,
      state: { code: null, name: "Brazil (no state payroll tax on salary)", status: "federal-only", stateTaxAnnual: 0, stateTaxPerPeriod: 0 },
    };
  },
};

// ------------------------------------------------------------ MX adapter ---

export const mxAdapter: CountryAdapter = {
  info: countryInfo("MX"),
  calculatePaycheck(input: PaycheckInput): PaycheckResult {
    if (input.taxYear !== MX_2026_TAX_YEAR) {
      throw new Error(`Mexico engine supports tax year ${MX_2026_TAX_YEAR} only (requested ${input.taxYear}).`);
    }
    if (input.annualGross < 0) throw new Error("Annual gross pay must be non-negative.");
    if (input.frequency !== "monthly" && input.frequency !== "semimonthly" && input.frequency !== "weekly") {
      throw new Error(
        `Pay frequency "${input.frequency}" is not a Mexico pay frequency — the Anexo 8 publishes ISR tables only for the monthly (B-V), quincenal / 15-day (B-IV) and weekly / 7-day (B-II) periods. Catorcenal (14-day) pay is real in Mexico but has no published Anexo 8 table, so it is not offered; enter the monthly salary and pick quincenal or weekly instead.`,
      );
    }
    const periods = PERIODS_PER_YEAR[input.frequency];
    const zone: MxZone = input.mxZone ?? "general";
    const month = input.mxMonth ?? 2;
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      throw new Error("Enter the calendar month (1–12) the payslip is for — January still uses the 2025 UMA; February–December use the 2026 UMA.");
    }
    // The UI passes annualGross = monthly salary × 12; the monthly
    // salary is the primary input for every Mexican calculation.
    const monthlySalary = roundToCents(input.annualGross / 12);
    const aguinaldoDays = Math.max(15, input.mxAguinaldoDays ?? 15);
    const vacationDays = Math.max(0, input.mxVacationDays ?? 12);
    const primaVacacionalPercent = Math.max(0, input.mxPrimaVacacionalPercent ?? 25);
    const monthsWorked = Math.min(12, Math.max(0, Math.floor(input.mxMonthsWorked ?? 12)));
    const includeAguinaldo = input.mxIncludeAguinaldo ?? true;
    const otIntegrated = input.mxOtIntegrated ?? false;
    const riskPremiumPercent = Math.max(0, input.mxRiskPremiumPercent ?? 0);
    const umaDaily = mxUmaDaily(month);
    const minWageMonthly = mxMinWageMonthly(zone);

    // Overtime pay is ADDITIONAL to the salary entered (2026 LFT bands).
    const otHoursWeekly = Math.max(0, input.mxOtHoursWeekly ?? 0);
    const sundayHoursWeekly = Math.max(0, input.mxSundayHoursWeekly ?? 0);
    const restDayHoursWeekly = Math.max(0, input.mxRestDayHoursWeekly ?? 0);
    const anyOt = otHoursWeekly + sundayHoursWeekly + restDayHoursWeekly > 0;
    const ot = anyOt
      ? overtimePayMX({
          monthlySalary,
          otHoursWeekly,
          sundayHoursWeekly,
          restDayHoursWeekly,
          integrated: otIntegrated,
        })
      : null;
    const otPayMonthly = ot?.totalMonthly ?? 0;

    // (1) Monthly gross: salary + overtime pay.
    const monthlyGross = roundToCents(monthlySalary + otPayMonthly);

    // (2) SBC: on the salary + overtime when the overtime is habitual
    // (integrated), on the salary alone otherwise. The factor is
    // COMPUTED from aguinaldo days, vacation days and prima vacacional.
    const sbc = sbcDaily({
      monthlyGross: otIntegrated ? monthlyGross : monthlySalary,
      aguinaldoDays,
      vacationDays,
      primaVacacionalPercent,
      month,
      sbcDailyOverride: input.mxSbcDaily,
    });

    // (3) IMSS (employee): 2.375% of the monthly SBC + 0.40% above 3 UMA.
    const imss = imssMonthly({
      monthlySbc: sbc.monthlySbc,
      sbcDaily: sbc.sbcDaily,
      month,
      zone,
      riskPremiumPercent,
    });

    // (5) Minimum-wage exemption: the minimum wage as the ONLY income
    // in the month pays NO ISR (LISR art. 96) and NO employee IMSS —
    // the employer covers the IMSS share (LSS art. 36). Any overtime
    // or other extra income breaks the exemption.
    const minimumWageExempt =
      Math.abs(monthlySalary - minWageMonthly) <= 0.01 && otPayMonthly === 0;
    const imssEmployeeMonthly = minimumWageExempt ? 0 : imss.employeeMonthly;

    // (2) ISR withholding (art. 96): the tariff for the pay period on
    // the period income — never the monthly table divided by 2.
    const perPeriodGross = roundToCents((monthlyGross * 12) / periods);
    const isrPerPeriod =
      input.frequency === "monthly"
        ? isrMonthly(perPeriodGross)
        : input.frequency === "semimonthly"
          ? isrQuincenal(perPeriodGross)
          : isrWeekly(perPeriodGross);

    // (3) Subsidio: subtracted from the ISR only, when the month's
    // ISR-base income is ≤ $11,492.66 (a cliff), capped at the ISR.
    const subsidio = subsidioForPeriod({ monthlyIncome: monthlyGross, month, frequency: input.frequency });
    const subsidioAppliedPerPeriod = minimumWageExempt
      ? 0
      : roundToCents(Math.min(subsidio.perPeriodAmount, isrPerPeriod.tax));
    const isrRetainedPerPeriod = minimumWageExempt
      ? 0
      : roundToCents(Math.max(0, isrPerPeriod.tax - subsidio.perPeriodAmount));

    const imssPerPeriod = roundToCents((imssEmployeeMonthly * 12) / periods);
    const netPerPeriod = roundToCents(perPeriodGross - isrRetainedPerPeriod - imssPerPeriod);

    // Monthly equivalents (for the result fields and the annual view).
    const isrMonthlyRetained = roundToCents((isrRetainedPerPeriod * periods) / 12);
    const subsidioMonthlyApplied = roundToCents((subsidioAppliedPerPeriod * periods) / 12);
    const imssAnnual = roundToCents(imssEmployeeMonthly * 12);
    const employerAnnual = roundToCents(imss.employerMonthly * 12);

    // (6) Aguinaldo: 15 days minimum, proportional to months worked;
    // exempt up to 30 UMA; the taxable excess is taxed in the ANNUAL
    // view (art. 152 table) — never in the monthly withholding.
    const aguinaldo = includeAguinaldo
      ? aguinaldoMX({ monthlySalary, days: aguinaldoDays, monthsWorked, month })
      : { gross: 0, days: aguinaldoDays, monthsWorked, exempt: 0, taxable: 0 };

    // (7) Annual view: 12 monthly nets + the aguinaldo net. The
    // annual calculation (LISR art. 97, the ajuste anual) is:
    //   ISR (art. 152 table) − the subsidio amounts that
    //   corresponded to the worker in the year = ISR a cargo
    //   − the 12 months of withholding = refund / payable.
    // The subsidio credit uses the monthly amounts that
    // CORRESPONDED (the full $535.65 / $536.21), per the decree's
    // artículo décimo — not just the part applied against each
    // month's ISR. If the annual ISR is less than the subsidio,
    // there is no tax payable and nothing is delivered. A worker
    // whose only income all year was the minimum wage has no tax
    // payable determined in the ajuste anual (LISR art. 96) —
    // specialists note the law does not expressly exclude the
    // calculation, but wage-protection rules prohibit withholding
    // any resulting tax from the worker.
    const annualTaxableBase = roundToCents(monthlyGross * 12);
    const annualIsrWithout = isrAnnual(annualTaxableBase).tax;
    const annualIsrWith = isrAnnual(roundToCents(annualTaxableBase + aguinaldo.taxable)).tax;
    // The annual subsidio credit assumes the same salary (and the
    // same eligibility) in every month of the year. It is the sum of
    // the PER-PERIOD amounts over the year — 24 quincenas × 15 days
    // = 360 days, so a quincenal worker's annual subsidio is
    // genuinely a little less than 12 × the monthly amount.
    // January's $536.21 applies to one month only.
    const febDecSubsidioPerPeriod =
      month === 1
        ? subsidioForPeriod({ monthlyIncome: monthlyGross, month: 2, frequency: input.frequency }).perPeriodAmount
        : subsidio.perPeriodAmount;
    const subsidioAnnualCredit = subsidio.eligible
      ? roundToCents(
          month === 1
            ? (subsidio.perPeriodAmount * periods) / 12 + (11 * febDecSubsidioPerPeriod * periods) / 12
            : subsidio.perPeriodAmount * periods,
        )
      : 0;
    const liabilityWithout = minimumWageExempt
      ? 0
      : roundToCents(Math.max(0, annualIsrWithout - subsidioAnnualCredit));
    const liabilityWith = minimumWageExempt
      ? 0
      : roundToCents(Math.max(0, annualIsrWith - subsidioAnnualCredit));
    const incrementalTax = roundToCents(liabilityWith - liabilityWithout);
    const aguinaldoNet = roundToCents(aguinaldo.gross - incrementalTax);
    const annualWithholding = roundToCents(isrRetainedPerPeriod * periods);
    const isrPaidAnnual = roundToCents(annualWithholding + incrementalTax);
    const refundOrPayable = roundToCents(liabilityWith - isrPaidAnnual);
    const grossAnnual = roundToCents(perPeriodGross * periods + aguinaldo.gross);
    const netAnnual = roundToCents(netPerPeriod * periods + aguinaldoNet);
    const subsidioAnnual = roundToCents(subsidioMonthlyApplied * 12);
    const otPayAnnual = roundToCents(otPayMonthly * 12);

    // Marginal rate: the ISR row rate + the IMSS marginal (2.375% +
    // 0.40% when the SBC is above 3 UMA) × the SBC factor × 30.4/30.
    const imssMarginalRate =
      (MX_IMSS_EMPLOYEE_BASE_RATE +
        (sbc.sbcDaily > 3 * umaDaily ? MX_IMSS_EMPLOYEE_EXCESS_RATE : 0)) *
      sbc.factor *
      (30.4 / 30);
    const marginalRate = roundToCents((isrPerPeriod.rate + imssMarginalRate) * 10000) / 10000;
    const effectiveRate =
      grossAnnual > 0 ? roundToCents(((imssAnnual + isrPaidAnnual) / grossAnnual) * 100) / 100 : 0;
    const grossPerPeriod = perPeriodGross;
    const fmt = (n: number) => `$${n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const warnings: string[] = [];
    if (monthlySalary > 0 && monthlySalary < minWageMonthly) {
      warnings.push(`Monthly salary ${fmt(monthlySalary)} is below the 2026 minimum wage (${fmt(minWageMonthly)}/month in the ${MX_ZONE_LABELS[zone]} — $315.04/day general, $440.87/day ZLFN). A salaried worker cannot legally be paid below the minimum wage.`);
    }
    if (month === 1) {
      warnings.push("January 2026 still uses the 2025 UMA ($113.14/day) and the January subsidio ($536.21) — the 2026 UMA ($117.31/day) applies from 1 February 2026.");
    }
    if (ot && ot.excessHoursWeekly > 0) {
      warnings.push(`${ot.excessHoursWeekly} overtime hour${ot.excessHoursWeekly === 1 ? "" : "s"}/week are NOT priced: the 2026 hard stop is ${MX_OT_MAX_WEEKLY} h/week (first ${MX_OT_DOUBLE_CAP_WEEKLY} h at double, next ≤4 h at triple, LFT arts. 66/68 as reformed 1 May 2026). A worker cannot be required to work beyond the cap.`);
    }
    if (sbc.capped) {
      warnings.push(`The SBC daily (${fmt(sbc.sbcDailyRaw)} before the cap) exceeds the 25 UMA cap (${fmt(25 * umaDaily)}/day, LSS art. 28) — IMSS is charged on the capped SBC of ${fmt(sbc.sbcDaily)}/day.`);
    }
    if (!minimumWageExempt && monthlyGross > MX_SUBSIDIO_LIMIT_MONTHLY && monthlyGross <= MX_SUBSIDIO_LIMIT_MONTHLY * 1.5) {
      warnings.push(`Monthly income ${fmt(monthlyGross)} is above the subsidio limit of ${fmt(MX_SUBSIDIO_LIMIT_MONTHLY)} — the subsidio is a CLIFF: $1 over the limit loses the whole ${fmt(subsidio.monthlyAmount)}/month.`);
    }
    if (minimumWageExempt) {
      warnings.push(`Minimum-wage exemption applied: the salary is exactly the 2026 minimum wage (${fmt(minWageMonthly)}/month, ${MX_ZONE_LABELS[zone]}) and there is no overtime or other extra income, so ISR is $0 and the employee IMSS share (${fmt(imss.employeeMonthly)}/month) is paid by the EMPLOYER (LISR art. 96; LSS art. 36). Any extra income in the month breaks the exemption.`);
    }
    if (refundOrPayable !== 0) {
      warnings.push(
        refundOrPayable > 0
          ? `On the annual return / ajuste anual (filed in 2027) you would owe about ${fmt(refundOrPayable)} more: the year's ISR after the subsidio credit (${fmt(liabilityWith)}) is higher than what was paid during the year (${fmt(isrPaidAnnual)} — 12 months of withholding ${fmt(annualWithholding)} + aguinaldo tax ${fmt(incrementalTax)}). The monthly tables and the annual table (art. 152) do not add up exactly.`
          : `On the annual return / ajuste anual (filed in 2027) you would get about ${fmt(-refundOrPayable)} back: the year's ISR after the subsidio credit (${fmt(liabilityWith)}) is lower than what was paid during the year (${fmt(isrPaidAnnual)}).`,
      );
    }
    warnings.push("The IMSS per-ramo rates rest on the LSS articles (25, 106, 107, 147, 168, 211) as cited by five agreeing secondary sources — no standalone IMSS table page was found on imss.gob.mx in this build. Check the IMSS lines against your payslip (nómina); if your employer reports a different SBC, use the SBC override.");
    if (anyOt && otIntegrated) {
      warnings.push("Overtime is marked as habitual (integrated into the SBC, LSS art. 27) — the SBC is computed on the salary + overtime pay. Occasional overtime is NOT integrated: uncheck this if the overtime is occasional, and the SBC (and the IMSS) will fall.");
    }
    if (includeAguinaldo && monthsWorked < 12) {
      warnings.push(`The aguinaldo is proportional (${monthsWorked}/12 of the ${aguinaldoDays} days — a month counts if the worker was employed for it). The annual view still assumes the current monthly salary for the whole year.`);
    }

    const lines: PaycheckLineItem[] = [
      {
        label: "Gross pay (salario bruto)",
        amountAnnual: grossAnnual,
        amountPerPeriod: grossPerPeriod,
        kind: "gross",
        note: `Monthly salary ${fmt(monthlySalary)}${anyOt ? ` + overtime pay ${fmt(otPayMonthly)}/month (hourly ${fmt(ot!.hourlyRate)}: daily salary ÷ 8)` : ""}. Annual gross = 12 months (${fmt(roundToCents(perPeriodGross * periods))}) + aguinaldo ${fmt(aguinaldo.gross)} — never "12 × monthly" alone.`,
      },
      {
        label: "ISR (impuesto sobre la renta)",
        amountAnnual: isrPaidAnnual,
        amountPerPeriod: isrRetainedPerPeriod,
        kind: "tax",
        note: minimumWageExempt
          ? `ISR $0 — minimum-wage exemption (LISR art. 96): the salary is exactly the 2026 minimum wage and there is no extra income.`
          : `${input.frequency === "monthly" ? "Monthly" : input.frequency === "semimonthly" ? "Quincenal (15-day)" : "Weekly (7-day)"} tariff (Anexo 8, rubro B${input.frequency === "monthly" ? ", fracción V" : input.frequency === "semimonthly" ? ", fracción IV" : ", fracción II"}) on ${fmt(perPeriodGross)}: cuota fija ${fmt(isrPerPeriod.fixedFee)} + ${(isrPerPeriod.rate * 100).toFixed(2).replace(/\.00$/, "")}% × (${fmt(perPeriodGross)} − ${fmt(isrPerPeriod.lowerLimit)}) = ${fmt(isrPerPeriod.tax)}${subsidioAppliedPerPeriod > 0 ? ` − subsidio ${fmt(subsidioAppliedPerPeriod)}` : subsidio.eligible ? " (subsidio $0 — the ISR was lower than the subsidio, so nothing more could be applied)" : " (no subsidio — income over the $11,492.66 cliff)"} → ${fmt(isrRetainedPerPeriod)} withheld. Monthly withholding; the final liability is settled on the annual return (filed in 2027).`,
      },
      {
        label: "Subsidio para el empleo",
        amountAnnual: subsidioAnnual,
        amountPerPeriod: subsidioAppliedPerPeriod,
        kind: "info",
        note: subsidio.eligible
          ? `Monthly income ${fmt(monthlyGross)} is within the ${fmt(MX_SUBSIDIO_LIMIT_MONTHLY)} limit (a cliff — $1 over loses the whole amount), so the subsidio is ${fmt(subsidio.monthlyAmount)}/month (${month === 1 ? "15.59% of the UMA 2025" : "15.02% of the UMA 2026"}), ${fmt(subsidio.perPeriodAmount)} per ${input.frequency === "monthly" ? "month" : input.frequency === "semimonthly" ? "quincena" : "week"} (monthly ÷ 30.4 × ${subsidio.days} days). It is subtracted from the ISR only — never paid in cash, never carried forward (Decreto DOF 31/12/2025; the DOF text itself was not opened in this build — four agreeing sources).`
          : `No subsidio: monthly income ${fmt(monthlyGross)} is over the ${fmt(MX_SUBSIDIO_LIMIT_MONTHLY)} limit. The subsidio is a cliff — it is not tapered, it is lost entirely.`,
      },
      {
        label: "IMSS (employee social security)",
        amountAnnual: imssAnnual,
        amountPerPeriod: imssPerPeriod,
        kind: "deduction",
        note: minimumWageExempt
          ? `Employee IMSS $0 — the employer covers the ${fmt(imss.employeeMonthly)}/month share (LSS art. 36) because the salary is exactly the minimum wage.`
          : `2.375% of the monthly SBC (${fmt(sbc.monthlySbc)}) = ${fmt(imss.base)} + 0.40% of the SBC above 3 UMA (${fmt(3 * umaDaily * 30.4)}/mo) = ${fmt(imss.excess)}. SBC daily ${fmt(sbc.sbcDaily)} = daily salary ${fmt(sbc.dailySalaryRaw)} × factor ${sbc.factor.toFixed(4)} (1 + ${aguinaldoDays}/365 aguinaldo + ${primaVacacionalPercent}% × ${vacationDays} vacation days/365)${sbc.capped ? `, capped at 25 UMA (${fmt(25 * umaDaily)}/day)` : ""}.`,
      },
      {
        label: "IMSS (employer share)",
        amountAnnual: employerAnnual,
        amountPerPeriod: roundToCents((imss.employerMonthly * 12) / periods),
        kind: "info",
        note: `Employer IMSS ${fmt(imss.employerMonthly)}/month (cuota fija 20.40% × 1 UMA + EyM excedente 1.10% + prestaciones 0.70% + gastos médicos 1.05% + invalidez y vida 1.75% + guarderías 1.00% + retiro 2.00% + cesantía ${(imss.employerCesantiaRate * 100).toFixed(3)}%${riskPremiumPercent > 0 ? ` + riesgos ${riskPremiumPercent}%` : " (riesgos de trabajo not entered — company premium 0.5%–15%)"} + Infonavit 5.00%) — display-only, never deducted from your net pay${minimumWageExempt ? `; the employer also covers your ${fmt(imss.employeeMonthly)}/month employee share under the minimum-wage rule` : ""}.`,
      },
    ];
    if (anyOt) {
      lines.push({
        label: "Overtime pay (horas extras)",
        amountAnnual: otPayAnnual,
        amountPerPeriod: otPayMonthly,
        kind: "info",
        note: `Hourly rate ${fmt(ot!.hourlyRate)} (daily salary ${fmt(sbc.dailySalaryRaw)} ÷ 8, diurna jornada): ${otHoursWeekly > 0 ? `first ${ot!.doubleHoursWeekly} h/week at double (×2)${ot!.tripleHoursWeekly > 0 ? `, next ${ot!.tripleHoursWeekly} h/week at triple (×3)` : ""}${ot!.excessHoursWeekly > 0 ? `, ${ot!.excessHoursWeekly} h/week NOT priced (over the 13 h hard stop)` : ""}; ` : ""}${sundayHoursWeekly > 0 ? `Sunday premium +25% (prima dominical, art. 71) on ${sundayHoursWeekly} h/week; ` : ""}${restDayHoursWeekly > 0 ? `rest-day / holiday double pay (arts. 73, 75) on ${restDayHoursWeekly} h/week; ` : ""}premium over the ordinary rate ${fmt(ot!.premiumMonthly)}/mo. Weekly pay × 52/12. Overtime is ordinary taxable income (ISR + IMSS apply)${otIntegrated ? " and is integrated into the SBC (habitual)" : " and is NOT integrated into the SBC (occasional)"}.`,
      });
    }
    lines.push({
      label: "Aguinaldo (13th-month bonus) — net",
      amountAnnual: aguinaldoNet,
      amountPerPeriod: 0,
      kind: "info",
      note: includeAguinaldo
        ? `Gross ${fmt(aguinaldo.gross)} (${aguinaldo.days} days × daily salary ${fmt(sbc.dailySalaryRaw)} × ${monthsWorked}/12), paid before 20 December (LFT art. 87). Exempt ${fmt(aguinaldo.exempt)} (up to 30 UMA = ${fmt(MX_AGUINALDO_EXEMPT_2026)}); taxable ${fmt(aguinaldo.taxable)} is taxed in the annual view at the art. 152 table — incremental tax ${fmt(incrementalTax)} (annual ISR after the subsidio credit ${fmt(liabilityWith)} with the aguinaldo vs ${fmt(liabilityWithout)} without). No separate IMSS on the aguinaldo — it is already integrated into the SBC through the factor. The optional RLISR art. 174 rate procedure is not modelled.`
        : "Excluded — the aguinaldo toggle is off, so the annual view is 12 monthly nets only.",
    });

    const assumptions: string[] = [
      `Calendar year 2026; asalariado (régimen general), single employer, ${input.frequency === "monthly" ? "monthly" : input.frequency === "semimonthly" ? "quincenal (15-day)" : "weekly (7-day)"} pay (${periods} periods). Monthly salary ${fmt(monthlySalary)}; zone ${MX_ZONE_LABELS[zone]}; month ${month === 1 ? "January (2025 UMA $113.14/day)" : "February–December (2026 UMA $117.31/day)"}. Annual view = 12 monthly nets + the aguinaldo net.`,
      `ISR withholding (LISR art. 96): the ${input.frequency === "monthly" ? "monthly (B-V)" : input.frequency === "semimonthly" ? "quincenal (B-IV)" : "weekly (B-II)"} Anexo 8 tariff on ${fmt(perPeriodGross)} — cuota fija ${fmt(isrPerPeriod.fixedFee)} + ${(isrPerPeriod.rate * 100).toFixed(2).replace(/\.00$/, "")}% × (${fmt(perPeriodGross)} − ${fmt(isrPerPeriod.lowerLimit)}) = ${fmt(isrPerPeriod.tax)}${subsidioAppliedPerPeriod > 0 ? `, less the subsidio ${fmt(subsidioAppliedPerPeriod)}` : ""} → ${fmt(isrRetainedPerPeriod)} withheld per period. The tables are transcribed from the Anexo 8 PDF itself — the quincenal table is NOT the monthly table halved, and a quincenal net is not half the monthly net.`,
      `Subsidio para el empleo (Decreto DOF 31/12/2025): ${fmt(subsidio.monthlyAmount)}/month (${month === 1 ? "15.59% of the UMA 2025" : "15.02% of the UMA 2026"}), ${fmt(subsidio.perPeriodAmount)} per period (monthly ÷ 30.4 × ${subsidio.days} days), only when the month's ISR-base income is ≤ ${fmt(MX_SUBSIDIO_LIMIT_MONTHLY)} — a cliff, capped at the ISR, never paid in cash. ${subsidio.eligible ? `Income ${fmt(monthlyGross)} is within the limit, so ${fmt(subsidioAppliedPerPeriod)} was applied per period.` : `Income ${fmt(monthlyGross)} is over the limit, so no subsidio applies.`} The DOF text itself was not opened in this build — four agreeing sources.`,
      `IMSS (LSS arts. 25, 106, 107, 147, 168): employee 2.375% of the monthly SBC (${fmt(sbc.monthlySbc)}) = ${fmt(imss.base)} + 0.40% above 3 UMA = ${fmt(imss.excess)} → ${fmt(imssEmployeeMonthly)}/month${minimumWageExempt ? " — $0 for the employee under the minimum-wage rule (employer covers the share)" : ""}. SBC daily ${fmt(sbc.sbcDaily)} = daily salary ${fmt(sbc.dailySalaryRaw)} (monthly ÷ 30) × factor ${sbc.factor.toFixed(4)} (1 + ${aguinaldoDays}/365 + ${primaVacacionalPercent}% × ${vacationDays}/365)${sbc.capped ? `, capped at 25 UMA (${fmt(25 * umaDaily)}/day)` : ""}; monthly SBC = SBC daily × 30.4. The IMSS rates rest on the LSS articles as cited by five agreeing secondary sources — no imss.gob.mx table page was found in this build.`,
      includeAguinaldo
        ? `Aguinaldo: gross ${fmt(aguinaldo.gross)} (${aguinaldo.days} days × ${fmt(sbc.dailySalaryRaw)}/day × ${monthsWorked}/12), exempt ${fmt(aguinaldo.exempt)} (30 UMA = ${fmt(MX_AGUINALDO_EXEMPT_2026)}), taxable ${fmt(aguinaldo.taxable)} → incremental annual ISR ${fmt(incrementalTax)} → net ${fmt(aguinaldoNet)}. Paid before 20 December; no separate IMSS.`
        : "Aguinaldo excluded by the toggle — the annual view is 12 monthly nets only.",
      `Annual ISR (art. 152 table, ajuste anual art. 97): ${fmt(annualIsrWith)} on the year (${fmt(annualTaxableBase)} salary + ${fmt(aguinaldo.taxable)} taxable aguinaldo) − subsidio credit ${fmt(subsidioAnnualCredit)} = ${fmt(liabilityWith)} payable for the year, vs ${fmt(isrPaidAnnual)} paid (12 months of withholding ${fmt(annualWithholding)} + aguinaldo tax ${fmt(incrementalTax)}) — ${refundOrPayable > 0 ? `about ${fmt(refundOrPayable)} payable` : refundOrPayable < 0 ? `about ${fmt(-refundOrPayable)} refund` : "exactly balanced"} on the annual return (filed in 2027). The subsidio credit is the sum of the monthly amounts that corresponded (the full $535.65 / $536.21, per the decree's artículo décimo), assuming the same salary and eligibility in every month of the year.${minimumWageExempt ? " No tax payable is determined for a minimum-wage-only worker in the ajuste anual (LISR art. 96) — the annual ISR and the subsidio credit above are shown for information only." : ""}`,
      `Marginal rate ${(marginalRate * 100).toFixed(2)}% (ISR row rate ${(isrPerPeriod.rate * 100).toFixed(2)}% + IMSS marginal ${(imssMarginalRate * 100).toFixed(2)}%); effective rate (IMSS + ISR paid) ÷ annual gross ${(effectiveRate * 100).toFixed(2)}%.`,
    ];
    if (anyOt) {
      assumptions.push(`Overtime (LFT arts. 66/68 as reformed 1 May 2026): hourly ${fmt(ot!.hourlyRate)} (daily salary ÷ 8); first ${ot!.doubleHoursWeekly} h/week double (×2), next ${ot!.tripleHoursWeekly} h/week triple (×3)${ot!.excessHoursWeekly > 0 ? `, ${ot!.excessHoursWeekly} h/week NOT priced (over the 13 h hard stop)` : ""}${sundayHoursWeekly > 0 ? `; Sunday premium +25% on ${sundayHoursWeekly} h/week` : ""}${restDayHoursWeekly > 0 ? `; rest-day / holiday double pay on ${restDayHoursWeekly} h/week` : ""} → ${fmt(otPayMonthly)}/month, ${fmt(otPayAnnual)}/year. Weekly pay × 52/12. ${otIntegrated ? "Habitual — integrated into the SBC." : "Occasional — not integrated into the SBC."}`);
    }

    return {
      country: "MX",
      jurisdiction: "MX",
      taxYear: MX_2026_TAX_YEAR,
      currency: "MXN",
      grossAnnual,
      grossPerPeriod,
      periodsPerYear: periods,
      lines,
      netAnnual,
      netPerPeriod,
      annualFederalLiability: liabilityWith,
      annualWithholding,
      marginalRate,
      effectiveRate,
      ssCapPaycheck: null,
      mxIsrMonthly: isrMonthlyRetained,
      mxSubsidioMonthly: subsidioMonthlyApplied,
      mxSubsidioAnnualCredit: subsidioAnnualCredit,
      mxImssMonthly: imssEmployeeMonthly,
      mxImssEmployerMonthly: imss.employerMonthly,
      mxSbcDaily: sbc.sbcDaily,
      mxSbcMonthly: sbc.monthlySbc,
      mxAguinaldoGrossAnnual: aguinaldo.gross,
      mxAguinaldoExemptAnnual: aguinaldo.exempt,
      mxAguinaldoTaxableAnnual: aguinaldo.taxable,
      mxAguinaldoNetAnnual: aguinaldoNet,
      mxAguinaldoIncrementalTaxAnnual: incrementalTax,
      mxAnnualIsrAnnual: annualIsrWith,
      mxRefundOrPayableAnnual: refundOrPayable,
      mxOtPayMonthly: otPayMonthly,
      mxHourlyRate: ot?.hourlyRate ?? roundToCents(monthlySalary / 30 / 8),
      mxUmaDaily: umaDaily,
      mxMinimumWageExempt: minimumWageExempt,
      mxZone: zone,
      otDeductionAnnual: 0,
      otTaxSavingAnnual: 0,
      datasetVersion: MX_2026_DATASET_VERSION,
      verifiedAt: MX_2026_VERIFIED_AT,
      sources: MX_2026_SOURCES,
      assumptions,
      exclusions: [
        "The subsidio's DOF decree text (31/12/2025) was not opened in this build — the $535.65 / $536.21 amounts and the $11,492.66 limit rest on four agreeing sources quoting it. The aguinaldo exemption's literal text says 'salario mínimo … 30 días', read as UMA by the 2016 desindexación reform — the standard payroll treatment, but PRODECON's criterio 8/2024 argues the PTU exemption (same fraction) is measured in salario mínimo.",
        "The IMSS per-ramo rates rest on the LSS articles as cited by five agreeing secondary sources — no standalone IMSS table page was found on imss.gob.mx in this build. The employer cesantía band is derived from the SBC in UMA — an approximation of the '1.01 SM a 1.50 UMA' wording in the 2020 reform's transitorio segundo.",
        "Catorcenal (14-day) pay is not offered — no Anexo 8 14-day table exists. The decenal (10-day) table (B-III) exists in the Anexo 8 but maps to no pay frequency in this calculator.",
        "Infonavit credit, Fonacot, alimony deductions, variable SBC (variable perceptions averaged over the previous two months) and PTU (profit sharing — exempt up to 15 days of minimum wage / UMA) are out of scope.",
        "The optional RLISR art. 174 rate procedure for the aguinaldo (often a lower withholding than the annual-table increment) is not modelled — the engine taxes the aguinaldo's excess at the art. 152 annual table.",
        "RESICO (1%–2.5% own rates) and personas morales (30% flat) are out of scope — this engine is asalariados, régimen general only. Multiple jobs are not combined (each employer's withholding is computed separately in real payroll).",
        "The staged schedule (2027: 46 h week; 2028: 44 h; 2029: 42 h; 2030: 40 h — and the double-pay cap rising 9 → 10 → 11 → 12 h) is not a mode; this engine is calendar 2026 only.",
        "Brazil is a separate adapter — nothing in this file applies to Brazil (Mexico's subsidio is a fixed amount with a cliff; Brazil's Lei 15.270 reduction is a post-table reduction on gross).",
      ],
      warnings,
      state: { code: null, name: "Mexico (no state payroll tax on salary)", status: "federal-only", stateTaxAnnual: 0, stateTaxPerPeriod: 0 },
    };
  },
};

function formatEUR0(value: number): string {
  return `€${value.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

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
  if (input.countryCode === "SG") return sgAdapter.calculatePaycheck(input);
  if (input.countryCode === "DE") return deAdapter.calculatePaycheck(input);
  if (input.countryCode === "FR") return frAdapter.calculatePaycheck(input);
  if (input.countryCode === "NL") return nlAdapter.calculatePaycheck(input);
  if (input.countryCode === "IT") return itAdapter.calculatePaycheck(input);
  if (input.countryCode === "ES") return esAdapter.calculatePaycheck(input);
  if (input.countryCode === "IN") return inAdapter.calculatePaycheck(input);
  if (input.countryCode === "JP") return jpAdapter.calculatePaycheck(input);
  if (input.countryCode === "BR") return brAdapter.calculatePaycheck(input);
  if (input.countryCode === "MX") return mxAdapter.calculatePaycheck(input);
  throw new Error(`No adapter for ${input.countryCode}.`);
}

/** Gross-pay helpers (refactored from the original src/lib/pay.ts). */
export function grossPay(annual: number, frequency: Frequency) {
  if (!Number.isFinite(annual) || annual < 0) throw new Error("Enter a valid non-negative amount.");
  const count = PERIODS_PER_YEAR[frequency];
  return { perPaycheck: roundToCents(annual / count), monthly: roundToCents(annual / 12), periods: count };
}
