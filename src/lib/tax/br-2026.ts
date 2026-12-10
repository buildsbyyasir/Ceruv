/**
 * Brazil payroll tax rules — calendar year 2026 (CLT employee).
 *
 * RE-VERIFIED IN THIS BUILD, 2026-12-10 — the research file flagged
 * two items as needing re-verification before shipping, and both are
 * resolved here on OFFICIAL sources read directly:
 *
 *  (1) Lei 15.270/2025 reduction base — RESOLVED. The research file
 *      flagged whether the reduction is computed on the gross salary
 *      or on the post-deduction IRRF base. Receita Federal's own
 *      published examples settle it — the reduction uses the GROSS
 *      SALARY, not the base:
 *       - Example 4 (Rita, gross R$ 6,000): reduction =
 *         R$ 978,62 − (0,133145 × R$ 6.000,00) = R$ 179,75, and
 *         IRRF = R$ 562,63 − R$ 179,75 = R$ 382,88. The base in
 *         that example is R$ 5.350,40 — the formula is applied to
 *         the R$ 6,000 salary, not the base.
 *       - Example 5 (Vera, gross R$ 7.607,20) states it in so many
 *         words: "se utiliza nessa tabela de redução o valor do
 *         salário (R$ 7.607,20), e não o da base de cálculo
 *         (R$ 7.000,00)".
 *      Source: Receita Federal, "Exemplos de Aplicação da Lei
 *      15.270/2025", read directly 2026-12-10 —
 *      https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/exemplos-de-aplicacao-da-lei-15-270-2025
 *      NOTE: Example 4's INSS figure (R$ 649,60) reproduces the
 *      2025 INSS table, not the 2026 Portaria 13 table — the
 *      engine uses the 2026 table (R$ 641,51 on R$ 6,000), so its
 *      IRRF before the reduction is R$ 564,85 (not Receita's
 *      R$ 562,63) and the final IRRF is R$ 385,10 — which is the
 *      figure the independent calculator tables publish for
 *      R$ 6,000 (oneringcalculator.com, analistas.com.br). The
 *      reduction amount itself (R$ 179,75) is identical in both.
 *
 *  (2) EC 141/2026 working-week cut — CONFIRMED on an official
 *      Planalto (gov.br) page, read directly 2026-12-10:
 *      Emenda Constitucional nº 141, de 16 de outubro de 2026,
 *      regulated by Decreto nº 13.173, de 19 de novembro de 2026.
 *      From 16 December 2026 the maximum week is 42 hours (divisor
 *      210 for the hourly rate); from 16 December 2027 it is 40
 *      hours (divisor 200). No salary reduction. The engine is
 *      date-aware: overtime in months 1–11 of 2026 uses divisor
 *      220; December 2026 uses 210, with a warning that the 42 h
 *      rule applies only from 16 Dec, so December overtime priced
 *      at 210 for the whole month is an approximation for the first
 *      half of the month. CAVEAT: the STF (Min. Flávio Dino)
 *      granted a liminar on 12 Nov 2026 whose transition rule
 *      (5 days × 8 h 24 min, the extra 24 min/day not overtime
 *      until 15 Dec 2027) is NOT modelled, and the Plenary had not
 *      confirmed the liminar when this was written — warned on
 *      every December result.
 *      Source: Planalto, "Lula assina decreto que regulamenta o fim
 *      da escala 6×1", 19 Nov 2026, read directly 2026-12-10 —
 *      https://www.gov.br/planalto/pt-br/vice-presidencia/canais-de-atendimento/201co-que-estamos-fazendo-e-humanizar-o-mundo-do-trabalho201d-diz-lula-ao-assinar-decreto-que-regulamenta-o-fim-da-escala-6x1
 *
 * INSS — read directly on the INSS table page (Portaria
 * Interministerial MPS/MF nº 13, 09/01/2026, valid from Jan 2026)
 * in the research pass, 2026-12-10:
 *   https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal
 * IRRF monthly incidence + reduction tables — read directly on
 * Receita Federal, "Tributação de 2026" (Lei nº 15.191/2025 and
 * Lei nº 15.270/2025), 2026-12-10:
 *   https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026
 * Minimum wage R$ 1,621.00/month — Decreto nº 12.797, 23 Dec 2025
 * (DOU 24 Dec 2025), Planalto, research pass:
 *   https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12797.htm
 *
 * The calculation runs in this order, and every step is kept
 * separate — never collapse them:
 *   (1) Monthly gross: salary + overtime pay (hourly = salary ÷
 *       divisor; +50% / double on Sundays & holidays / +20%
 *       night, stacking to 1.7× for night overtime; custom % from
 *       the collective agreement) + DSR reflex (habitual OT ÷
 *       working days × Sundays/holidays in the month).
 *   (2) INSS (employee, progressive by bracket, capped at the
 *       R$ 8,475.55 ceiling — max R$ 988.09/month). The 13th
 *       salary's INSS is calculated SEPARATELY on the 13th, not
 *       added to December's salary for banding.
 *   (3) IRRF (monthly withholding): base = gross − the LARGER of
 *       the legal deductions (INSS + R$ 189.59 per dependant +
 *       alimony) or the simplified discount (R$ 607.20) — never
 *       both. Tax by the incidence table (base × rate − parcela a
 *       deduzir), then the Lei 15.270/2025 reduction ON THE GROSS
 *       SALARY (see (1) above): tax zeroed to R$ 5,000/month,
 *       then R$ 978,62 − 0,133145 × gross, falling linearly to zero
 *       at R$ 7,350.
 *   (4) FGTS: 8% of gross, EMPLOYER-paid only — display-only,
 *       never deducted from net pay.
 *   (5) 13th salary (décimo terceiro): 1/12 of the December
 *       remuneration per month worked (a month counts if ≥15 days
 *       worked); 1st instalment 50% of the gross with NO
 *       deductions (by 30 Nov); 2nd instalment (by 20 Dec — in
 *       2026 the 20th is a Sunday, so Fri 18 Dec) is the remainder
 *       less INSS + IRRF, both calculated separately on the full
 *       13th. FGTS 8% is deposited on each instalment (employer).
 *   (6) Vacation (férias): 30 days after 12 months, plus the
 *       1/3 salary bonus (Constitution art. 7º, XVII). The
 *       vacation month pays salary + 1/3, taxed in its own month.
 *   (7) Annual view: 11 monthly nets + vacation-month net + 13th
 *       net. A "12 × monthly net" annual figure UNDERSTATES CLT
 *       pay and is never presented as the annual figure.
 *
 * Dataset version: br-2026.1
 * Sources:
 *  - Receita Federal — "Tributação de 2026" (monthly incidence table, monthly reduction table, annual tables; Lei nº 15.191/2025 and Lei nº 15.270/2025) — read directly 2026-12-10 —
 *    https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026
 *  - Receita Federal — "Exemplos de Aplicação da Lei 15.270/2025" (reduction uses the gross salary, not the base — Ex. 4 and Ex. 5) — read directly 2026-12-10 —
 *    https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/exemplos-de-aplicacao-da-lei-15-270-2025
 *  - INSS — "Tabela de contribuição mensal", Portaria Interministerial MPS/MF nº 13, 09/01/2026, valid from Jan 2026 — read directly in the research pass, 2026-12-10 —
 *    https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal
 *  - Decreto nº 12.797, 23 Dec 2025 — minimum wage R$ 1,621.00/month (R$ 54.04/day, R$ 7.37/hour) — Planalto, research pass —
 *    https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12797.htm
 *  - Planalto — EC 141/2026 + Decreto nº 13.173/2026 (42 h week and divisor 210 from 16 Dec 2026; 40 h and divisor 200 from 16 Dec 2027) — read directly 2026-12-10 —
 *    https://www.gov.br/planalto/pt-br/vice-presidencia/canais-de-atendimento/201co-que-estamos-fazendo-e-humanizar-o-mundo-do-trabalho201d-diz-lula-ao-assinar-decreto-que-regulamenta-o-fim-da-escala-6x1
 *  - Lei nº 8.036/1990, art. 15 — FGTS 8% employer-only — via Stone/Artuni summaries, research pass (the law text itself was not opened in this build) —
 *    https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm
 *  - CLT overtime (Constitution art. 7º, XVI; CLT art. 59, §1º +50%; Lei 605/1949 art. 9º / TST Súmula 146 double on Sundays & holidays; CLT art. 64 / TST Súmula 431 hourly = salary ÷ 220; CLT art. 73 night +20%, night hour = 52 min 30 s; DSR reflex Lei 605/1949 / TST Súmula 172) — secondary legal summaries (Claudio Junior Adv, Andrade & Teixeira, Pontua, ContaFinanceira), all agreeing, research pass — the CLT text on Planalto was NOT opened in this build; verify arts. 59/64/73 there before a future audit.
 *  - 13th salary (Lei 4.090/1962, Lei 4.749/1965, Decreto 10.854/2021) and vacation third (Constitution art. 7º, XVII) — research pass, 2026-12-10.
 *
 * CONSTRAINTS — do not ship past these:
 *  - The reduction is computed on the GROSS SALARY (verified
 *    above) — never on the post-deduction base. Receita's own
 *    Example 4 uses an INSS figure (R$ 649,60) that reproduces
 *    the 2025 INSS table, not the 2026 one — the engine uses the
 *    2026 table (R$ 641,51 on R$ 6,000); the reduction amount is
 *    identical either way.
 *  - EC 141/2026: divisor 220 for Jan–Nov 2026, 210 for December
 *    2026 (42 h from 16 Dec only — December is transitional).
 *    The 40 h / divisor 200 step (16 Dec 2027) is NOT a mode —
 *    this engine is calendar 2026 only. The STF liminar's
 *    transition rule (8 h 24 min days, extra 24 min not overtime
 *    until 15 Dec 2027) is not modelled; the Plenary had not
 *    confirmed the liminar when this was written.
 *  - The high-income surcharge (Lei 15.270/2025: progressive
 *    minimum tax up to 10% on ANNUAL income above R$ 600,000,
 *    reaching 10% at R$ 1.2m) is annual-only, not monthly
 *    withholding — it is NOT modelled; the engine warns above
 *    R$ 600,000/year.
 *  - No state-level differences are modelled: some states have
 *    higher regional floors (pisos regionais) — the engine checks
 *    only the national R$ 1,621 floor and takes an optional
 *    user-entered regional floor as a warning only.
 *  - The CLT text on Planalto was not opened in this build — the
 *    overtime rules rest on four agreeing secondary legal
 *    summaries. Verify CLT arts. 59/64/73 on Planalto before a
 *    future audit.
 *  - The night hour counts as 52 min 30 s (CLT art. 73) — the
 *    engine charges +20% on the hour worked, it does NOT convert
 *    night hours to 52.5-minute hours.
 *  - Habitual overtime is averaged into the 13th and vacation pay
 *    (média de horas extras) in real payroll — this engine
 *    computes the 13th and vacation on the base salary only, and
 *    says so. A worker with habitual overtime will receive more
 *    13th/vacation pay than shown.
 *  - Multiple jobs: salaries are summed for INSS banding and
 *    capped at the ceiling — not modelled (single employer only).
 *  - Over-65 pension income: the exempt slice (R$ 1,903.98/month)
 *    is not modelled — this engine is salary income only.
 *  - Vale-transporte (up to 6% of gross), vale-refeição /
 *    alimentação and health plans are contract-specific, not
 *    statutory IRRF deductions — they enter only as an optional
 *    post-tax "other deductions" figure.
 *  - Contribuinte individual / facultativo / MEI (5% / 11% / 20%
 *    on the minimum-to-ceiling range) are out of scope — CLT
 *    employee only. PJ (pessoa jurídica) is a different regime
 *    entirely — never compare CLT net to PJ gross with this tool.
 *  - BRAZIL AND MEXICO ARE SEPARATE ADAPTERS. Nothing in this
 *    file applies to Mexico — Mexico's subsidio is a fixed amount
 *    with a cliff; Brazil's reduction is a post-table reduction
 *    on gross. Keep separate code paths and separate test suites.
 */

import { roundToCents } from "../money";

export const BR_2026_DATASET_VERSION = "br-2026.1";
/** Calendar year 2026. */
export const BR_2026_TAX_YEAR = 2026;
export const BR_2026_VERIFIED_AT = "2026-12-10";

/** National minimum wage, R$/month (Decreto nº 12.797/2025). */
export const BR_MINIMUM_WAGE_MONTHLY = 1621;
/** FGTS: 8% of gross, employer-paid only — display-only, never deducted. */
export const BR_FGTS_RATE = 0.08;

// -------------------------------------------------------------- INSS ---

/** INSS progressive brackets (Portaria Interministerial MPS/MF nº 13/2026). Limits are the tops of the bands on the salary of contribution. */
export const BR_INSS_LIMITS = [1621, 2902.84, 4354.27, 8475.55];
export const BR_INSS_RATES = [0.075, 0.09, 0.12, 0.14];
/** INSS ceiling (teto): R$ 8,475.55/month. */
export const BR_INSS_CEILING = 8475.55;
/** Maximum employee INSS: R$ 988.09/month (rounded once from the unrounded slice sum — see inssMonthly). */
export const BR_INSS_MAX_MONTHLY = 988.09;

/**
 * Employee INSS for the month, progressive by bracket — each rate
 * applies only to the slice in that band. The slices are summed
 * UNROUNDED and rounded once: rounding each slice first gives
 * R$ 988.10 at the ceiling, but the official maximum is R$ 988.09
 * (121.575 + 115.3656 + 174.1716 + 576.9792 = 988.0914). The
 * official "parcela a deduzir" shortcut cross-checks it exactly:
 * 14% − R$ 198.49 at the ceiling gives R$ 988.09, 12% − R$ 111.40
 * at R$ 4,354.27 gives R$ 411.11, and 9% − R$ 24.32 at R$ 2,902.84
 * gives R$ 236.94 — all three match this function.
 */
export function inssMonthly(grossMonthly: number): number {
  const g = Math.max(0, grossMonthly);
  if (g === 0) return 0;
  let total = 0;
  let lower = 0;
  for (let i = 0; i < BR_INSS_RATES.length; i++) {
    const upper = BR_INSS_LIMITS[i];
    const slice = Math.max(0, Math.min(g, upper) - lower);
    total += slice * BR_INSS_RATES[i];
    lower = upper;
    if (g <= upper) break;
  }
  return roundToCents(total);
}

// -------------------------------------------------------------- IRRF ---

/** IRRF monthly incidence table (Receita Federal, "Tributação de 2026", from Jan 2026). Limits are the tops of the bands on the tax base. */
export const BR_IRRF_LIMITS = [2428.8, 2826.65, 3751.05, 4664.68];
export const BR_IRRF_RATES = [0, 0.075, 0.15, 0.225, 0.275];
export const BR_IRRF_DEDUCTIONS = [0, 182.16, 394.16, 675.49, 908.73];
/** Simplified monthly discount (desconto simplificado): 25% of the R$ 2,428.80 first-band limit. Replaces ALL legal deductions — never added to them. */
export const BR_SIMPLIFIED_DISCOUNT_MONTHLY = 607.2;
/** Deduction per dependant, R$/month. */
export const BR_DEPENDANT_DEDUCTION_MONTHLY = 189.59;

// ------------------------------------------- Lei 15.270/2025 reduction ---

/** Reduction table: tax is zeroed up to this gross monthly income. */
export const BR_REDUCTION_ZERO_LIMIT = 5000;
/** Above R$ 5,000 the reduction falls linearly to zero at this gross. */
export const BR_REDUCTION_END = 7350;
/** Reduction at the zero-tax band: up to R$ 312.89, so that the tax due is zero. */
export const BR_REDUCTION_MAX = 312.89;
/** Reduction in the taper band: R$ 978.62 − 0.133145 × gross monthly income. */
export const BR_REDUCTION_BASE = 978.62;
export const BR_REDUCTION_SLOPE = 0.133145;

/**
 * Lei 15.270/2025 monthly reduction, applied AFTER the incidence
 * table. The reduction is computed on the GROSS MONTHLY INCOME
 * ("rendimentos tributáveis sujeitos à incidência mensal" = the
 * salary value) — verified on Receita's own published examples
 * (see the file header): Ex. 4 applies 0.133145 × R$ 6,000.00
 * (the salary), and Ex. 5 states the table uses the salary value,
 * "e não o da base de cálculo". Never compute it on the
 * post-deduction base.
 */
export function irrfReductionMonthly(grossMonthly: number, taxBeforeReduction: number): number {
  const g = Math.max(0, grossMonthly);
  const tax = Math.max(0, taxBeforeReduction);
  if (tax === 0) return 0;
  if (g <= BR_REDUCTION_ZERO_LIMIT) return roundToCents(Math.min(tax, BR_REDUCTION_MAX));
  if (g <= BR_REDUCTION_END) {
    return roundToCents(Math.min(tax, Math.max(0, BR_REDUCTION_BASE - BR_REDUCTION_SLOPE * g)));
  }
  return 0;
}

export interface BrIrrfResult {
  /** Monthly gross the IRRF is computed on (salary + overtime pay). */
  grossMonthly: number;
  /** INSS used in the legal deductions. */
  inssMonthly: number;
  /** Legal deductions: INSS + R$ 189.59 per dependant + alimony. */
  legalDeductions: number;
  /** The deduction actually used: the larger of the legal deductions or the R$ 607.20 simplified discount — never both. */
  deductionUsed: number;
  /** Which one won: "legal" (INSS + dependants + alimony) or "simplified" (R$ 607.20). */
  deductionKind: "legal" | "simplified";
  /** Tax base: gross − deduction used, floored at R$ 0. */
  base: number;
  /** IRRF bracket rate at the base. */
  rate: number;
  /** Parcela a deduzir for the band. */
  parcelaDeduzir: number;
  /** Tax from the incidence table, before the Lei 15.270 reduction. */
  taxBeforeReduction: number;
  /** Lei 15.270/2025 reduction (computed on the gross salary). */
  reduction: number;
  /** IRRF withheld for the month: max(0, tax − reduction). */
  tax: number;
}

/**
 * Monthly IRRF: base = gross − max(legal deductions, simplified
 * R$ 607.20); tax = base × rate − parcela a deduzir; then the
 * Lei 15.270/2025 reduction on the GROSS salary (see
 * irrfReductionMonthly).
 */
export function irrfMonthly(args: {
  grossMonthly: number;
  inssMonthly: number;
  dependants?: number;
  alimonyMonthly?: number;
}): BrIrrfResult {
  const gross = Math.max(0, args.grossMonthly);
  const inss = Math.max(0, args.inssMonthly);
  const dependants = Math.max(0, Math.floor(args.dependants ?? 0));
  const alimony = Math.max(0, args.alimonyMonthly ?? 0);
  const legalDeductions = roundToCents(inss + dependants * BR_DEPENDANT_DEDUCTION_MONTHLY + alimony);
  const deductionKind: "legal" | "simplified" = legalDeductions > BR_SIMPLIFIED_DISCOUNT_MONTHLY ? "legal" : "simplified";
  const deductionUsed = deductionKind === "legal" ? legalDeductions : BR_SIMPLIFIED_DISCOUNT_MONTHLY;
  const base = roundToCents(Math.max(0, gross - deductionUsed));
  let rate = 0;
  let parcelaDeduzir = 0;
  for (let i = 0; i < BR_IRRF_RATES.length; i++) {
    const upper = i < BR_IRRF_LIMITS.length ? BR_IRRF_LIMITS[i] : Infinity;
    if (base <= upper) {
      rate = BR_IRRF_RATES[i];
      parcelaDeduzir = BR_IRRF_DEDUCTIONS[i];
      break;
    }
  }
  const taxBeforeReduction = roundToCents(Math.max(0, base * rate - parcelaDeduzir));
  const reduction = irrfReductionMonthly(gross, taxBeforeReduction);
  const tax = roundToCents(Math.max(0, taxBeforeReduction - reduction));
  return {
    grossMonthly: gross,
    inssMonthly: inss,
    legalDeductions,
    deductionUsed,
    deductionKind,
    base,
    rate,
    parcelaDeduzir,
    taxBeforeReduction,
    reduction,
    tax,
  };
}

// ---------------------------------------------------------- hourly rate ---

/** Hourly divisor for the 44 h week (CLT art. 64; TST Súmula 431) — Jan–Nov 2026. */
export const BR_DIVISOR_44H = 220;
/** Hourly divisor for the 42 h week (EC 141/2026 + Decreto 13.173/2026) — from 16 Dec 2026. */
export const BR_DIVISOR_42H = 210;
/** Hourly divisor for the 40 h week (EC 141/2026) — from 16 Dec 2027. NOT a mode: this engine is calendar 2026 only. */
export const BR_DIVISOR_40H = 200;

/**
 * Hourly divisor for overtime in a given 2026 month. Months 1–11:
 * 220 (44 h week). Month 12: 210 (the 42 h week applies only from
 * 16 Dec 2026 — December overtime priced at 210 for the whole
 * month is an approximation for the first half of the month; the
 * adapter warns about it on every December result).
 */
export function brHourlyDivisor(month: number): number {
  const m = Math.floor(month);
  if (m === 12) return BR_DIVISOR_42H;
  return BR_DIVISOR_44H;
}

// ------------------------------------------------------------ overtime ---

export interface BrOvertimeInput {
  /** Monthly salary (R$) the hourly rate is derived from. */
  monthlySalary: number;
  /** Calendar month (1–12) the overtime is worked in — sets the divisor (220 Jan–Nov, 210 Dec). Defaults to 1. */
  month?: number;
  /** Overtime hours in the month at the +50% minimum (Constitution art. 7º, XVI; CLT art. 59, §1º). */
  otHoursMonthly?: number;
  /** Hours worked on Sundays / holidays without compensatory time off — paid double (×2) (Lei 605/1949 art. 9º; TST Súmula 146). */
  sundayHoursMonthly?: number;
  /** Night overtime hours (22:00–05:00) — the +20% night premium stacks on the +50% overtime premium (×1.7). Enter night hours that are also overtime in BOTH the overtime box and this one is NOT required: this bucket is night hours that are overtime, priced at 1.7× on their own. */
  nightOtHoursMonthly?: number;
  /** Hours at a custom multiplier from the collective agreement (convenção/acordo coletivo) — e.g. 2.0 for double time in the agreement. */
  customHoursMonthly?: number;
  /** The custom multiplier (e.g. 1.75 for +75%). Required when customHoursMonthly > 0. Defaults to 1.5. */
  customMultiplier?: number;
  /** Working days in the month, for the DSR reflex (habitual OT ÷ working days × Sundays/holidays). Defaults to 26. */
  workingDays?: number;
  /** Sundays + holidays in the month, for the DSR reflex. Defaults to 4. */
  restDays?: number;
  /** True (default) when the DSR reflex is added; false to price the overtime hours only. */
  includeDsr?: boolean;
}

export interface BrOvertimeResult {
  /** Ordinary gross hourly rate (monthly salary ÷ divisor). */
  hourlyRate: number;
  /** Divisor used (220 Jan–Nov 2026, 210 Dec 2026). */
  divisor: number;
  /** Overtime pay for the month at the banded premiums, before DSR. */
  otPayMonthly: number;
  /** DSR reflex (descanso semanal remunerado) for the month: habitual OT ÷ working days × Sundays/holidays. */
  dsrMonthly: number;
  /** Total overtime pay for the month, including DSR. */
  totalMonthly: number;
  /** Amount above the ordinary rate (the premium) for the month, including DSR. */
  premiumMonthly: number;
  /** Total overtime hours in the month (all buckets). */
  totalHoursMonthly: number;
}

/**
 * Brazilian overtime pay (CLT). Premiums on the normal hourly wage
 * (monthly salary ÷ divisor): OT +50% (×1.5); Sundays/holidays
 * without time off in lieu ×2; night OT +20% stacking on the +50%
 * (×1.7); custom % from the collective agreement. The DSR reflex
 * (Lei 605/1949; TST Súmula 172) adds habitual OT ÷ working days
 * × Sundays/holidays in the month — an estimate, because the exact
 * DSR depends on the month's calendar. Cap: max 2 extra hours/day
 * (CLT art. 59) — the adapter warns above 52 h/month, it does not
 * refuse the calculation.
 */
export function overtimePayBR(input: BrOvertimeInput): BrOvertimeResult {
  const salary = Math.max(0, input.monthlySalary);
  const divisor = brHourlyDivisor(input.month ?? 1);
  const hourlyRate = roundToCents(salary / divisor);
  const ot = Math.max(0, input.otHoursMonthly ?? 0);
  const sunday = Math.max(0, input.sundayHoursMonthly ?? 0);
  const nightOt = Math.max(0, input.nightOtHoursMonthly ?? 0);
  const customHours = Math.max(0, input.customHoursMonthly ?? 0);
  const customMultiplier = input.customMultiplier ?? 1.5;
  if (customMultiplier < 1) throw new Error("The overtime multiplier must be at least 1.0 (the ordinary rate).");
  const workingDays = Math.max(1, input.workingDays ?? 26);
  const restDays = Math.max(0, input.restDays ?? 4);
  const includeDsr = input.includeDsr ?? true;

  const otPayMonthly = roundToCents(hourlyRate * (1.5 * ot + 2 * sunday + 1.7 * nightOt + customMultiplier * customHours));
  const totalHours = ot + sunday + nightOt + customHours;
  const dsrMonthly = includeDsr && otPayMonthly > 0 ? roundToCents((otPayMonthly / workingDays) * restDays) : 0;
  const totalMonthly = roundToCents(otPayMonthly + dsrMonthly);
  const ordinaryValue = roundToCents(hourlyRate * totalHours);
  return {
    hourlyRate,
    divisor,
    otPayMonthly,
    dsrMonthly,
    totalMonthly,
    premiumMonthly: roundToCents(totalMonthly - ordinaryValue),
    totalHoursMonthly: totalHours,
  };
}

// ------------------------------------------------------- 13th + vacation ---

export interface BrThirteenthResult {
  /** 13th gross: monthly salary × months worked ÷ 12. */
  gross: number;
  /** INSS on the 13th, calculated separately (not added to December's salary for banding). */
  inss: number;
  /** IRRF on the 13th (same base/reduction treatment, on the 13th gross). */
  irrf: BrIrrfResult;
  /** Net 13th: gross − INSS − IRRF. */
  net: number;
  /** 1st instalment: 50% of the gross, NO deductions (by 30 Nov). */
  firstInstalment: number;
  /** 2nd instalment: the remainder less INSS + IRRF (by 20 Dec — in 2026 the 20th is a Sunday, so Fri 18 Dec). */
  secondInstalment: number;
  /** FGTS deposited on the 13th (employer, 8%). */
  fgts: number;
  /** Months worked in the year (a month counts if ≥15 days worked). */
  monthsWorked: number;
}

/** 13th salary (décimo terceiro, Lei 4.090/1962): 1/12 of the December remuneration per month worked. */
export function thirteenthBR(args: {
  monthlySalary: number;
  monthsWorked?: number;
  dependants?: number;
  alimonyMonthly?: number;
}): BrThirteenthResult {
  const salary = Math.max(0, args.monthlySalary);
  const monthsWorked = Math.min(12, Math.max(0, Math.floor(args.monthsWorked ?? 12)));
  const gross = roundToCents((salary * monthsWorked) / 12);
  const inss = inssMonthly(gross);
  const irrf = irrfMonthly({ grossMonthly: gross, inssMonthly: inss, dependants: args.dependants, alimonyMonthly: args.alimonyMonthly });
  const net = roundToCents(gross - inss - irrf.tax);
  const firstInstalment = roundToCents(gross / 2);
  const secondInstalment = roundToCents(net - firstInstalment);
  return { gross, inss, irrf, net, firstInstalment, secondInstalment, fgts: roundToCents(gross * BR_FGTS_RATE), monthsWorked };
}

export interface BrVacationResult {
  /** Vacation-month gross: salary + the 1/3 bonus (salary × 4/3). */
  gross: number;
  /** The 1/3 bonus itself. */
  third: number;
  /** INSS on the vacation-month gross. */
  inss: number;
  /** IRRF on the vacation-month gross. */
  irrf: BrIrrfResult;
  /** Net vacation month: gross − INSS − IRRF. */
  net: number;
  /** FGTS on the vacation pay (employer, 8%). */
  fgts: number;
}

/** Vacation (férias): 30 days after 12 months, salary + the 1/3 bonus (Constitution art. 7º, XVII), taxed in its own month. */
export function vacationBR(args: {
  monthlySalary: number;
  dependants?: number;
  alimonyMonthly?: number;
}): BrVacationResult {
  const salary = Math.max(0, args.monthlySalary);
  const third = roundToCents(salary / 3);
  const gross = roundToCents(salary + third);
  const inss = inssMonthly(gross);
  const irrf = irrfMonthly({ grossMonthly: gross, inssMonthly: inss, dependants: args.dependants, alimonyMonthly: args.alimonyMonthly });
  const net = roundToCents(gross - inss - irrf.tax);
  return { gross, third, inss, irrf, net, fgts: roundToCents(gross * BR_FGTS_RATE) };
}

// -------------------------------------------------------------- sources ---

export const BR_2026_SOURCES: { label: string; url: string }[] = [
  { label: "Receita Federal — 'Tributação de 2026' (monthly incidence table, monthly reduction table, annual tables; Lei nº 15.191/2025 and Lei nº 15.270/2025) — read directly 2026-12-10", url: "https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026" },
  { label: "Receita Federal — 'Exemplos de Aplicação da Lei 15.270/2025' (the reduction is computed on the gross salary, not the base — Ex. 4 applies 0.133145 × the R$ 6,000 salary; Ex. 5 states it in so many words) — read directly 2026-12-10", url: "https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/exemplos-de-aplicacao-da-lei-15-270-2025" },
  { label: "INSS — 'Tabela de contribuição mensal', Portaria Interministerial MPS/MF nº 13, 09/01/2026, valid from Jan 2026 — read directly in the research pass, 2026-12-10", url: "https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal" },
  { label: "Decreto nº 12.797, 23 Dec 2025 — minimum wage R$ 1,621.00/month — Planalto, research pass", url: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12797.htm" },
  { label: "Planalto — EC 141/2026 + Decreto nº 13.173/2026 (42 h week and divisor 210 from 16 Dec 2026; 40 h and divisor 200 from 16 Dec 2027) — read directly 2026-12-10", url: "https://www.gov.br/planalto/pt-br/vice-presidencia/canais-de-atendimento/201co-que-estamos-fazendo-e-humanizar-o-mundo-do-trabalho201d-diz-lula-ao-assinar-decreto-que-regulamenta-o-fim-da-escala-6x1" },
  { label: "Lei nº 8.036/1990, art. 15 — FGTS 8% employer-only — via Stone/Artuni summaries, research pass (the law text itself was not opened in this build)", url: "https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm" },
  { label: "CLT overtime (Constitution art. 7º, XVI; CLT art. 59, §1º +50%; Lei 605/1949 art. 9º / TST Súmula 146 double on Sundays & holidays; CLT art. 64 / TST Súmula 431 hourly = salary ÷ 220; CLT art. 73 night +20%; DSR reflex Lei 605/1949 / TST Súmula 172) — four agreeing secondary legal summaries, research pass; the CLT text on Planalto was NOT opened in this build", url: "https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm" },
  { label: "13th salary (Lei 4.090/1962, Lei 4.749/1965, Decreto 10.854/2021) and vacation third (Constitution art. 7º, XVII) — research pass, 2026-12-10", url: "https://www.planalto.gov.br/ccivil_03/leis/l4090.htm" },
];
