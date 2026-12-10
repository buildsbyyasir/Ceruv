/**
 * Mexico payroll tax rules — calendar year 2026 (asalariado, régimen general).
 *
 * VERIFIED IN THIS BUILD, 2026-12-10 — the research file flagged four
 * items as needing a direct official read before shipping, and three are
 * resolved here on OFFICIAL sources read directly:
 *
 *  (1) Anexo 8 ISR tables — RESOLVED. The Anexo 8 PDF of the RMF 2026
 *      (DOF 28 Dec 2025) was read directly on sat.gob.mx in this build,
 *      and the four tables used here were transcribed row-for-row from
 *      the DOF text itself (not from a secondary summary):
 *       - B-II (7 days): 0.01–194.46 / 0.00 / 1.92% … 98,009.67+ / 30,737.49 / 35%.
 *       - B-IV (15 days / quincenal): 0.01–416.70 / 0.00 / 1.92% …
 *         210,020.71+ / 65,866.05 / 35%.
 *       - B-V (monthly): 0.01–844.59 / 0.00 / 1.92% … 425,642.00+ / 133,488.54 / 35%.
 *       - C-II (annual, art. 152): 0.01–10,135.11 / 0.00 / 1.92% …
 *         5,107,703.93+ / 1,601,862.46 / 35%.
 *      The B-III (10-day) table was also read in the same PDF
 *      (0.01–277.80 … 140,013.81+ / 43,910.70 / 35%) but is NOT wired
 *      to a pay frequency — there is no 10-day frequency in the
 *      shared Frequency type, and decenal payroll is rare. The B-I
 *      (por unidad de obra) table is piece-work, out of scope.
 *      Source: SAT, "Anexo 8 de la RMF 2026", DOF 28/12/2025 —
 *      https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf
 *      (via the SAT normatividad page, read directly 2026-12-10 —
 *      https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/normatividad_rmf_rgce2026.html)
 *
 *  (2) LFT overtime reform — RESOLVED. The decree reforming the LFT
 *      was read directly on dof.gob.mx in this build: in force
 *      1 May 2026; art. 66 rewritten (extraordinary work paid double,
 *      capped at 12 h/week, distributable up to 4 h/day on max 4 days,
 *      combined ordinary + extraordinary day ≤ 12 h); art. 68
 *      (excess over the art. 66 cap, max 4 h/week, paid triple);
 *      Transitorio Segundo (ordinary week 48 h in 2026, 46 h 2027,
 *      44 h 2028, 42 h 2029, 40 h 2030) and Transitorio Cuarto (the
 *      double-pay cap: 9 h in 2026 and 2027, 10 h 2028, 11 h 2029,
 *      12 h 2030). So for 2026: first 9 h/week double, next ≤4 h/week
 *      triple, hard stop at 13 h/week. The old "3 h/day, 3 times/week"
 *      rule ended 30 Apr 2026. The staged schedule after 2026 is
 *      flagged, not a mode — this engine is calendar 2026 only.
 *      Source: DOF, "DECRETO por el que se reforman … la Ley Federal
 *      del Trabajo, en materia de reducción de la jornada laboral",
 *      01/05/2026, read directly 2026-12-10 —
 *      https://dof.gob.mx/nota_detalle_popup.php?codigo=5786537
 *
 *  (3) UMA 2026 + UMA 2025 — RESOLVED. INEGI press release
 *      08/01/2026 (and the DOF text of 09/01/2026), read directly:
 *      UMA 2026 daily $117.31, monthly $3,566.22, annual $42,794.64,
 *      in force 1 Feb 2026 – 31 Jan 2027. January 2026 still used UMA
 *      2025: daily $113.14, monthly $3,439.46 — confirmed by the
 *      subsidio decree's transitorio segundo as quoted by four
 *      agreeing sources (SiempreAlDía, Crol, Jurify, SueldoClaro),
 *      one of which (SueldoClaro) states it read the DOF text
 *      11 Sep 2026. The engine is month-aware: January uses the 2025
 *      UMA for the subsidio amount and the IMSS 3-UMA / 25-UMA
 *      thresholds; February–December use the 2026 UMA.
 *      Source: INEGI, "Unidad de Medida y Actualización (UMA). 2026",
 *      comunicado 1/26, 08/01/2026 —
 *      https://www.inegi.org.mx/app/saladeprensa/noticia/10533
 *      (DOF text: https://dof.gob.mx/nota_detalle_popup.php?codigo=5778072)
 *
 *  (4) Minimum wage 2026 — RESOLVED. The CONASAMI resolution was
 *      read directly on dof.gob.mx in this build (DOF 09/12/2025):
 *      general zone $315.04/day (+13.0%: $17.01 MIR + 6.5%
 *      fijación), ZLFN $440.87/day (+5.0%, no MIR). Monthly =
 *      daily × 365 ÷ 12: $9,582.47 general, $13,409.80 ZLFN.
 *      Source: DOF, "RESOLUCIÓN del H. Consejo de Representantes de
 *      la CONASAMI … a partir del 1º de enero de 2026", 09/12/2025 —
 *      https://dof.gob.mx/nota_detalle.php?codigo=5775534&fecha=9/12/2025
 *
 *  (5) Subsidio para el empleo 2026 — CORROBORATED, not read on the
 *      DOF text itself in this build. Four agreeing sources
 *      (SiempreAlDía, Crol, Jurify, SueldoClaro — all checked
 *      2026-12-10) quote the same figures from the Decreto DOF
 *      31 Dec 2025: 15.02% of the monthly UMA = $535.65/month
 *      Feb–Dec; 15.59% of the UMA 2025 = $536.21 in January;
 *      applies only when the month's ISR base income is ≤
 *      $11,492.66. NOTE: the decree's considerando mentions $536.22
 *      as an illustration written before INEGI published the UMA
 *      2026 — the operative figure is the percentage, which gives
 *      $535.65 with the UMA 2026 (SueldoClaro flags this explicitly).
 *      The subsidio is a CLIFF: $1 over the limit loses the whole
 *      amount; it is subtracted from the ISR only, never paid in
 *      cash, and any excess over the ISR is lost (since 1 May 2024).
 *      For periods shorter than a month the monthly amount is
 *      divided by 30.4 and multiplied by the days of the period
 *      (quincenal 15 days → $264.30; weekly 7 days → $123.34),
 *      and the income limit is prorated the same way.
 *      Source: "Decreto por el que se modifica el diverso que otorga
 *      el subsidio para el empleo", DOF 31/12/2025 (via the four
 *      sources above) — https://siemprealdia.co/mexico/derecho-laboral/subsidio-para-el-empleo-2025/
 *
 *  (6) Aguinaldo exemption (30 UMA) — CORROBORATED on the LISR text
 *      as quoted by three agreeing sources. LISR art. 93, fracc. XIV
 *      literally exempts gratifications "hasta el equivalente del
 *      salario mínimo general … elevado a 30 días"; the transitorio
 *      tercero of the 2016 desindexación reform reads every
 *      salario-mínimo reference as UMA, so the exemption is 30 ×
 *      UMA = $3,519.30 in 2026 (30 × $117.31). Cumplida states it
 *      read the LISR text 11 Nov 2026 and quotes it verbatim;
 *      Contpaqi and MercadoPago agree. One caveat: PRODECON's
 *      criterio 8/2024 argues the PTU exemption (same fraction)
 *      is measured in salario mínimo, not UMA — that criterion
 *      concerns PTU and is not binding; the standard payroll
 *      treatment (and this engine) uses 30 UMA for the aguinaldo.
 *      The taxable excess is taxed on the annual return (art. 152
 *      table) — this engine taxes it in the annual view; the
 *      optional RLISR art. 174 rate procedure (often a lower
 *      withholding) is NOT modelled, and the engine says so.
 *      Source: LISR art. 93 fracc. XIV + desindexación transitorio
 *      tercero (via Cumplida, read 11 Nov 2026) —
 *      https://cumplida.com/respuestas/exenciones-aguinaldo-y-ptu
 *
 *  (7) IMSS employee rates — CORROBORATED, not read on an
 *      imss.gob.mx table page. FIVE agreeing secondary sources
 *      (Employ, SaldoSimple, Runa HR, MéxicoTramitacion, VoracomSys
 *      — all checked 2026-12-10) reproduce the same per-ramo table
 *      and cite the same LSS articles (25, 106, 107, 147, 168, 211)
 *      plus the 2020 pension reform's transitorio segundo (DOF
 *      16 Dec 2020) for the employer cesantía scale. No standalone
 *      IMSS table page was found on imss.gob.mx in this build —
 *      the rates below rest on the LSS text as cited, and the engine
 *      warns that they were not read on an IMSS page. The employee
 *      share is 2.375% of the SBC + 0.40% of the part of the SBC
 *      above 3 UMA (0.25% prestaciones en dinero + 0.375% gastos
 *      médicos de pensionados + 0.625% invalidez y vida + 1.125%
 *      cesantía y vejez).
 *      Source: Ley del Seguro Social, arts. 25, 27, 28, 106, 107,
 *      147, 168, 211 (via the five sources above) —
 *      https://www.employ.digital/articulos/cuotas-imss-trabajador-patron
 *
 * The calculation runs in this order, and every step is kept
 * separate — never collapse them:
 *   (1) Monthly gross: salary + overtime pay (hourly = daily ÷ 8;
 *       first 9 h/week ×2, next ≤4 h/week ×3, hard stop 13 h/week;
 *       Sunday premium +25% (prima dominical, art. 71); rest day /
 *       mandatory holiday worked ×2 extra (arts. 73, 75)).
 *   (2) ISR withholding (art. 96): the tariff for the pay period
 *       (monthly B-V, quincenal B-IV, weekly B-II) on the period
 *       income — never the monthly table divided by 2. The tables
 *       are not exact multiples of each other, so a quincenal net
 *       is NOT half the monthly net; the engine says so.
 *   (3) Subsidio para el empleo: subtracted from the ISR, only
 *       when the month's ISR-base income is ≤ $11,492.66 (cliff),
 *       capped at the ISR, never cash, never carried forward.
 *   (4) IMSS (employee): 2.375% of the monthly SBC + 0.40% of the
 *       SBC above 3 UMA. SBC = daily salary × integration factor
 *       (computed from aguinaldo days, vacation days and prima
 *       vacacional — never hard-coded 1.0493), capped at 25 UMA.
 *       Day-count convention (stated everywhere): daily salary =
 *       monthly gross ÷ 30; monthly SBC = SBC daily × 30.4.
 *   (5) Minimum-wage exemption: a worker whose ONLY income in the
 *       month is exactly the minimum wage pays NO ISR (art. 96,
 *       first paragraph) and NO employee IMSS — the employer covers
 *       the IMSS share (LSS art. 36). Any extra income (OT,
 *       commissions) breaks the exemption.
 *   (6) Aguinaldo: minimum 15 days of salary, paid before
 *       20 December; proportional if less than a year (15 × days
 *       worked ÷ 365). Exempt up to 30 UMA ($3,519.30); the excess
 *       is taxed in the annual view at the art. 152 table. The
 *       aguinaldo is NOT subject to separate IMSS — it is already
 *       integrated into the SBC through the factor.
 *   (7) Annual view: 12 monthly nets + the aguinaldo net. The
 *       annual calculation (LISR art. 97, the ajuste anual) is:
 *       annual ISR (art. 152 table) − the subsidio amounts that
 *       corresponded to the worker in the year = ISR a cargo −
 *       the 12 months of withholding = refund / payable. The
 *       subsidio credit uses the monthly amounts that
 *       CORRESPONDED (the full $535.65 / $536.21), per the
 *       decree's artículo décimo — not just the part applied
 *       against each month's ISR. If the annual ISR is less than
 *       the subsidio, there is no tax payable and nothing is
 *       delivered. A worker whose only income all year was the
 *       minimum wage has no tax payable determined in the ajuste
 *       anual (LISR art. 96) — specialists note the law does not
 *       expressly exclude the calculation, but wage-protection
 *       rules prohibit withholding any resulting tax from the
 *       worker.
 *
 * Dataset version: mx-2026.1
 * Sources:
 *  - SAT — Anexo 8 de la RMF 2026 (DOF 28/12/2025), tables B-II, B-IV, B-V, C-II — read directly on sat.gob.mx 2026-12-10 — https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf
 *  - DOF — LFT reform decree (jornada laboral / horas extras), 01/05/2026, read directly 2026-12-10 — https://dof.gob.mx/nota_detalle_popup.php?codigo=5786537
 *  - INEGI — UMA 2026 (comunicado 1/26, 08/01/2026), read directly 2026-12-10 — https://www.inegi.org.mx/app/saladeprensa/noticia/10533
 *  - CONASAMI — minimum wages 2026 (DOF 09/12/2025), read directly 2026-12-10 — https://dof.gob.mx/nota_detalle.php?codigo=5775534&fecha=9/12/2025
 *  - Subsidio para el empleo 2026 — Decreto DOF 31/12/2025, via four agreeing sources (SiempreAlDía, Crol, Jurify, SueldoClaro), checked 2026-12-10; the DOF text itself was not opened in this build — https://siemprealdia.co/mexico/derecho-laboral/subsidio-para-el-empleo-2025/
 *  - LISR art. 93 fracc. XIV (aguinaldo, 30 UMA) — via Cumplida (LISR text read 11 Nov 2026), Contpaqi, MercadoPago — https://cumplida.com/respuestas/exenciones-aguinaldo-y-ptu
 *  - LSS arts. 25, 27, 28, 106, 107, 147, 168, 211 + 2020 pension reform transitorio segundo (IMSS per-ramo rates) — via five agreeing sources; no imss.gob.mx table page was found in this build — https://www.employ.digital/articulos/cuotas-imss-trabajador-patron
 *  - LFT arts. 66, 68, 71, 73, 75, 76, 80, 87 (overtime, Sunday premium, rest days, vacation, prima vacacional, aguinaldo) — DOF decree text (arts. 66/68) read directly; arts. 71/73/75/76/80/87 via the research pass, 2026-12-10.
 *
 * CONSTRAINTS — do not ship past these:
 *  - The per-period ISR tables are transcribed from the Anexo 8
 *    PDF itself — never derive a period's table by dividing the
 *    monthly table (the quincenal table is NOT the monthly table
 *    halved: e.g. the monthly first row ends at $844.59, the
 *    quincenal at $416.70, not $422.30).
 *  - The subsidio is a CLIFF at $11,492.66 of monthly ISR-base
 *    income — never taper it, never pay it in cash, never carry an
 *    excess forward, never apply it when the ISR is $0 (it is
 *    already $0). January uses $536.21 (15.59% of the UMA 2025);
 *    February–December use $535.65 (15.02% of the UMA 2026).
 *  - The minimum-wage exemption applies ONLY when the minimum wage
 *    is the worker's ONLY income that month. Any overtime,
 *    commission or other taxable income breaks it.
 *  - The SBC integration factor is COMPUTED from aguinaldo days,
 *    vacation days and prima vacacional % — never hard-code 1.0493 —
 *    then rounded to FOUR decimals, the figure Mexican payroll
 *    quotes (1.0493 at minimum legal benefits in year 1: 15 days
 *    aguinaldo, 12 vacation days, 25% prima). The 4-decimal rounding
 *    is what reproduces the published worked examples exactly (see
 *    sbcDaily); the fully unrounded factor (1.049315…) moves each
 *    vector's IMSS by $0.01. The factor rises with seniority (more
 *    vacation days).
 *  - Rounding convention: the daily salary (monthly ÷ 30) and the
 *    SBC daily are carried UNROUNDED; only the monthly SBC and the
 *    IMSS components are rounded to the cent. Rounding the daily
 *    salary first moves the MX-2 IMSS by $0.01 (to $547.34, the
 *    Contable.app figure) and the net to $17,069.01; the research
 *    worked example is $547.33 / $17,069.02, which is what the
 *    unrounded chain reproduces. NOTE: the research file's own
 *    monthly-SBC intermediate for MX-1 ($10,632.90) is $0.01 low
 *    against its own inputs (349.77 × 30.4 = $10,633.01) — the
 *    engine is formula-faithful ($10,632.91 with the unrounded
 *    chain); the IMSS ($252.53) and the net ($9,554.10) match
 *    exactly either way.
 *  - Overtime caps are HARD: 9 h/week double, 4 h/week triple,
 *    13 h/week total in 2026. Hours beyond 13 are NOT priced and
 *    are warned, not silently converted. The staged schedule
 *    (2027: 46 h / 9 h; 2028: 44 h / 10 h; 2029: 42 h / 11 h;
 *    2030: 40 h / 12 h) is NOT a mode — this engine is 2026 only.
 *  - The aguinaldo's taxable excess is taxed in the ANNUAL view
 *    (art. 152 table); the monthly withholding never includes it.
 *    The optional RLISR art. 174 rate procedure is NOT modelled.
 *  - The employer IMSS (cuota fija, cesantía scale, riesgos,
 *    Infonavit) is an INFO line only — display, never deducted.
 *    The riesgos de trabajo premium is company-specific (0.5%–15%);
 *    the engine takes it as an input (default 0 = not entered) and
 *    says so. The employer cesantía band is derived from the SBC
 *    in UMA — an approximation of the "1.01 SM a 1.50 UMA" wording.
 *  - Infonavit credit, Fonacot, alimony deductions, variable SBC
 *    (variable perceptions averaged over the previous two months),
 *    RESICO (1%–2.5% own rates), personas morales (30% flat) and
 *    the PTU (profit sharing, exempt to 15 days) are out of scope.
 *  - MEXICO AND BRAZIL ARE SEPARATE ADAPTERS. Nothing in this
 *    file applies to Brazil — Mexico's subsidio is a fixed amount
 *    with a cliff; Brazil's Lei 15.270 reduction is a post-table
 *    reduction on gross. Keep separate code paths and separate
 *    test suites.
 */

import { roundToCents } from "../money";

export const MX_2026_DATASET_VERSION = "mx-2026.1";
/** Calendar year 2026. */
export const MX_2026_TAX_YEAR = 2026;
export const MX_2026_VERIFIED_AT = "2026-12-10";

/** UMA 2026, daily — INEGI comunicado 1/26, in force 1 Feb 2026 – 31 Jan 2027. */
export const MX_UMA_2026_DAILY = 117.31;
/** UMA 2026, monthly ($117.31 × 30.4). */
export const MX_UMA_2026_MONTHLY = 3566.22;
/** UMA 2025, daily — still in force in January 2026. */
export const MX_UMA_2025_DAILY = 113.14;
/** UMA 2025, monthly. */
export const MX_UMA_2025_MONTHLY = 3439.46;
/** Days in the average month, used for the subsidio per-period rule and the monthly SBC (365 ÷ 12 = 30.4167, convention 30.4). */
export const MX_DAYS_PER_MONTH = 30.4;
/** Days in the month convention for the daily salary: monthly gross ÷ 30. */
export const MX_DAYS_DIVISOR = 30;

/** Minimum wage 2026, general zone (ZSMG) — $/day (CONASAMI, DOF 09/12/2025). */
export const MX_MIN_WAGE_GENERAL_DAILY = 315.04;
/** Minimum wage 2026, Zona Libre de la Frontera Norte — $/day. */
export const MX_MIN_WAGE_ZLFN_DAILY = 440.87;
/** Minimum wage 2026, general zone — $/month (daily × 365 ÷ 12). */
export const MX_MIN_WAGE_GENERAL_MONTHLY = 9582.47;
/** Minimum wage 2026, ZLFN — $/month (daily × 365 ÷ 12). */
export const MX_MIN_WAGE_ZLFN_MONTHLY = 13409.8;

/** SBC cap: 25 UMA (LSS art. 28). */
export const MX_SBC_CAP_UMA = 25;
/** EyM excedente threshold: 3 UMA (LSS art. 106 fracc. II). */
export const MX_SBC_EXCESS_UMA = 3;

/** Subsidio para el empleo 2026: 15.02% of the monthly UMA, Feb–Dec. */
export const MX_SUBSIDIO_FEB_DEC = 535.65;
/** Subsidio para el empleo, January 2026 only: 15.59% of the UMA 2025. */
export const MX_SUBSIDIO_JANUARY = 536.21;
/** Subsidio income limit: monthly ISR-base income ≤ this amount (cliff). */
export const MX_SUBSIDIO_LIMIT_MONTHLY = 11492.66;

/** Aguinaldo: minimum 15 days of salary per year (LFT art. 87), paid before 20 December. */
export const MX_AGUINALDO_MIN_DAYS = 15;
/** Aguinaldo ISR exemption: 30 UMA (LISR art. 93 fracc. XIV, read as UMA by the 2016 desindexación reform). */
export const MX_AGUINALDO_EXEMPT_UMA = 30;
/** Aguinaldo exemption in 2026: 30 × $117.31. */
export const MX_AGUINALDO_EXEMPT_2026 = 3519.3;

/** Ordinary working week in 2026: 48 hours (LFT art. 59, as staged by Transitorio Segundo). */
export const MX_WEEK_HOURS_2026 = 48;
/** Overtime paid double (×2): first 9 hours/week in 2026 (Transitorio Cuarto). */
export const MX_OT_DOUBLE_CAP_WEEKLY = 9;
/** Overtime paid triple (×3): next ≤4 hours/week over the double cap (art. 68). */
export const MX_OT_TRIPLE_CAP_WEEKLY = 4;
/** Hard stop: double + triple ≤ 13 hours/week in 2026. */
export const MX_OT_MAX_WEEKLY = 13;
/** Sunday premium (prima dominical): +25% (LFT art. 71). */
export const MX_SUNDAY_PREMIUM_RATE = 0.25;

export type MxZone = "general" | "zlfm";

export const MX_ZONE_LABELS: Record<MxZone, string> = {
  general: "Zona del Salario Mínimo General (rest of Mexico)",
  zlfm: "Zona Libre de la Frontera Norte (ZLFN)",
};

/** UMA (daily) for a given 2026 month: January still uses the 2025 UMA. */
export function mxUmaDaily(month: number): number {
  return month === 1 ? MX_UMA_2025_DAILY : MX_UMA_2026_DAILY;
}

/** Monthly minimum wage for a zone. */
export function mxMinWageMonthly(zone: MxZone): number {
  return zone === "zlfm" ? MX_MIN_WAGE_ZLFN_MONTHLY : MX_MIN_WAGE_GENERAL_MONTHLY;
}

/** Daily minimum wage for a zone. */
export function mxMinWageDaily(zone: MxZone): number {
  return zone === "zlfm" ? MX_MIN_WAGE_ZLFN_DAILY : MX_MIN_WAGE_GENERAL_DAILY;
}

// ---------------------------------------------------------------- ISR ---

export interface MxIsrRow {
  lower: number;
  upper: number; // Infinity = no upper bound
  fixedFee: number;
  rate: number;
}

/** Monthly withholding table 2026 (Anexo 8, rubro B, fracción V — read directly from the DOF PDF on sat.gob.mx). */
export const MX_ISR_MONTHLY: MxIsrRow[] = [
  { lower: 0.01, upper: 844.59, fixedFee: 0, rate: 0.0192 },
  { lower: 844.6, upper: 7168.51, fixedFee: 16.22, rate: 0.064 },
  { lower: 7168.52, upper: 12598.02, fixedFee: 420.95, rate: 0.1088 },
  { lower: 12598.03, upper: 14644.64, fixedFee: 1011.68, rate: 0.16 },
  { lower: 14644.65, upper: 17533.64, fixedFee: 1339.14, rate: 0.1792 },
  { lower: 17533.65, upper: 35362.83, fixedFee: 1856.84, rate: 0.2136 },
  { lower: 35362.84, upper: 55736.68, fixedFee: 5665.16, rate: 0.2352 },
  { lower: 55736.69, upper: 106410.5, fixedFee: 10457.09, rate: 0.3 },
  { lower: 106410.51, upper: 141880.66, fixedFee: 25659.23, rate: 0.32 },
  { lower: 141880.67, upper: 425641.99, fixedFee: 37009.69, rate: 0.34 },
  { lower: 425642, upper: Infinity, fixedFee: 133488.54, rate: 0.35 },
];

/** Quincenal (15-day) withholding table 2026 (Anexo 8, rubro B, fracción IV — read directly from the DOF PDF). NOT the monthly table halved. */
export const MX_ISR_QUINCENAL: MxIsrRow[] = [
  { lower: 0.01, upper: 416.7, fixedFee: 0, rate: 0.0192 },
  { lower: 416.71, upper: 3537.15, fixedFee: 7.95, rate: 0.064 },
  { lower: 3537.16, upper: 6216.15, fixedFee: 207.75, rate: 0.1088 },
  { lower: 6216.16, upper: 7225.95, fixedFee: 499.2, rate: 0.16 },
  { lower: 7225.96, upper: 8651.4, fixedFee: 660.75, rate: 0.1792 },
  { lower: 8651.41, upper: 17448.75, fixedFee: 916.2, rate: 0.2136 },
  { lower: 17448.76, upper: 27501.6, fixedFee: 2795.25, rate: 0.2352 },
  { lower: 27501.61, upper: 52505.25, fixedFee: 5159.7, rate: 0.3 },
  { lower: 52505.26, upper: 70006.95, fixedFee: 12660.75, rate: 0.32 },
  { lower: 70006.96, upper: 210020.7, fixedFee: 18261.3, rate: 0.34 },
  { lower: 210020.71, upper: Infinity, fixedFee: 65866.05, rate: 0.35 },
];

/** Weekly (7-day) withholding table 2026 (Anexo 8, rubro B, fracción II — read directly from the DOF PDF). */
export const MX_ISR_WEEKLY: MxIsrRow[] = [
  { lower: 0.01, upper: 194.46, fixedFee: 0, rate: 0.0192 },
  { lower: 194.47, upper: 1650.67, fixedFee: 3.71, rate: 0.064 },
  { lower: 1650.68, upper: 2900.87, fixedFee: 96.95, rate: 0.1088 },
  { lower: 2900.88, upper: 3372.11, fixedFee: 232.96, rate: 0.16 },
  { lower: 3372.12, upper: 4037.32, fixedFee: 308.35, rate: 0.1792 },
  { lower: 4037.33, upper: 8142.75, fixedFee: 427.56, rate: 0.2136 },
  { lower: 8142.76, upper: 12834.08, fixedFee: 1304.45, rate: 0.2352 },
  { lower: 12834.09, upper: 24502.45, fixedFee: 2407.86, rate: 0.3 },
  { lower: 24502.46, upper: 32669.91, fixedFee: 5908.35, rate: 0.32 },
  { lower: 32669.92, upper: 98009.66, fixedFee: 8521.94, rate: 0.34 },
  { lower: 98009.67, upper: Infinity, fixedFee: 30737.49, rate: 0.35 },
];

/** Annual table 2026 (Anexo 8, rubro C, fracción II — arts. 97 and 152 LISR, read directly from the DOF PDF). */
export const MX_ISR_ANNUAL: MxIsrRow[] = [
  { lower: 0.01, upper: 10135.11, fixedFee: 0, rate: 0.0192 },
  { lower: 10135.12, upper: 86022.11, fixedFee: 194.59, rate: 0.064 },
  { lower: 86022.12, upper: 151176.19, fixedFee: 5051.37, rate: 0.1088 },
  { lower: 151176.2, upper: 175735.66, fixedFee: 12140.13, rate: 0.16 },
  { lower: 175735.67, upper: 210403.69, fixedFee: 16069.64, rate: 0.1792 },
  { lower: 210403.7, upper: 424353.97, fixedFee: 22282.14, rate: 0.2136 },
  { lower: 424353.98, upper: 668840.14, fixedFee: 67981.92, rate: 0.2352 },
  { lower: 668840.15, upper: 1276925.98, fixedFee: 125485.07, rate: 0.3 },
  { lower: 1276925.99, upper: 1702567.97, fixedFee: 307910.81, rate: 0.32 },
  { lower: 1702567.98, upper: 5107703.92, fixedFee: 444116.23, rate: 0.34 },
  { lower: 5107703.93, upper: Infinity, fixedFee: 1601862.46, rate: 0.35 },
];

export interface MxIsrResult {
  /** Income the table was applied to (the period's gross, or the annual taxable income). */
  income: number;
  /** Row rate at the income (the marginal rate). */
  rate: number;
  /** Cuota fija for the row. */
  fixedFee: number;
  /** Lower limit of the row. */
  lowerLimit: number;
  /** Tax from the table: cuota fija + rate × (income − límite inferior). */
  tax: number;
}

/**
 * ISR from a table: locate the row whose upper limit contains the
 * income, then tax = cuota fija + rate × (income − límite inferior).
 * The tables are transcribed from the Anexo 8 PDF itself — never
 * derive one period's table from another's.
 */
export function isrFromTable(table: MxIsrRow[], income: number): MxIsrResult {
  const inc = Math.max(0, income);
  if (inc === 0) return { income: 0, rate: 0, fixedFee: 0, lowerLimit: 0, tax: 0 };
  const row = table.find((r) => inc <= r.upper) ?? table[table.length - 1];
  const tax = roundToCents(Math.max(0, row.fixedFee + row.rate * (inc - row.lower)));
  return { income: inc, rate: row.rate, fixedFee: row.fixedFee, lowerLimit: row.lower, tax };
}

/** Monthly ISR withholding (Anexo 8, B-V). */
export function isrMonthly(incomeMonthly: number): MxIsrResult {
  return isrFromTable(MX_ISR_MONTHLY, incomeMonthly);
}

/** Quincenal ISR withholding (Anexo 8, B-IV). */
export function isrQuincenal(incomeQuincenal: number): MxIsrResult {
  return isrFromTable(MX_ISR_QUINCENAL, incomeQuincenal);
}

/** Weekly ISR withholding (Anexo 8, B-II). */
export function isrWeekly(incomeWeekly: number): MxIsrResult {
  return isrFromTable(MX_ISR_WEEKLY, incomeWeekly);
}

/** Annual ISR for the year (Anexo 8, C-II — arts. 97 and 152 LISR). */
export function isrAnnual(incomeAnnual: number): MxIsrResult {
  return isrFromTable(MX_ISR_ANNUAL, incomeAnnual);
}

// ------------------------------------------------------------- subsidio ---

export interface MxSubsidioResult {
  /** Monthly ISR-base income the eligibility test used. */
  monthlyIncome: number;
  /** Whether the income is within the $11,492.66 cliff. */
  eligible: boolean;
  /** The monthly subsidio amount ($535.65 Feb–Dec, $536.21 January). */
  monthlyAmount: number;
  /** The subsidio for this pay period (monthly ÷ 30.4 × days). */
  perPeriodAmount: number;
  /** Days in the pay period (30.4 monthly, 15 quincenal, 7 weekly). */
  days: number;
  /** Income limit for this pay period (monthly limit prorated by days/30.4). */
  limitPerPeriod: number;
}

/**
 * Subsidio para el empleo (Decreto DOF 31/12/2025). A CLIFF, not a
 * taper: monthly ISR-base income ≤ $11,492.66 gets the full monthly
 * amount ($535.65 Feb–Dec, $536.21 January); $1 over loses all of
 * it. For periods shorter than a month the amount is divided by
 * 30.4 and multiplied by the days of the period, and the limit is
 * prorated the same way. The subsidio is subtracted from the ISR
 * only — never paid in cash, never carried forward.
 */
export function subsidioForPeriod(args: {
  monthlyIncome: number;
  month?: number;
  frequency: "monthly" | "semimonthly" | "weekly";
}): MxSubsidioResult {
  const monthlyIncome = Math.max(0, args.monthlyIncome);
  const month = args.month ?? 2;
  const days = args.frequency === "monthly" ? MX_DAYS_PER_MONTH : args.frequency === "semimonthly" ? 15 : 7;
  const monthlyAmount = month === 1 ? MX_SUBSIDIO_JANUARY : MX_SUBSIDIO_FEB_DEC;
  const eligible = monthlyIncome <= MX_SUBSIDIO_LIMIT_MONTHLY;
  const perPeriodAmount = eligible ? roundToCents((monthlyAmount / MX_DAYS_PER_MONTH) * days) : 0;
  const limitPerPeriod = roundToCents((MX_SUBSIDIO_LIMIT_MONTHLY / MX_DAYS_PER_MONTH) * days);
  return {
    monthlyIncome,
    eligible,
    monthlyAmount,
    perPeriodAmount,
    days,
    limitPerPeriod,
  };
}

// ------------------------------------------------------------------ SBC ---

export interface MxSbcResult {
  /** Daily salary: monthly gross ÷ 30 (carried UNROUNDED — see the file header). */
  dailySalaryRaw: number;
  /** Integration factor: 1 + aguinaldo days/365 + prima vacacional × vacation days/365. */
  factor: number;
  /** SBC daily before the cap (daily salary × factor, unrounded). */
  sbcDailyRaw: number;
  /** SBC daily after the 25 UMA cap. */
  sbcDaily: number;
  /** Whether the 25 UMA cap binds. */
  capped: boolean;
  /** Monthly SBC: SBC daily × 30.4, rounded to the cent. */
  monthlySbc: number;
  /** UMA (daily) used — $113.14 in January, $117.31 Feb–Dec. */
  umaDaily: number;
}

/**
 * Salario base de cotización (LSS art. 27): the daily salary plus
 * the proportional aguinaldo and prima vacacional. The factor is
 * COMPUTED from the inputs — never hard-coded 1.0493 — then rounded
 * to four decimals (1.0493 at minimum legal benefits in year 1:
 * 15 days aguinaldo, 12 vacation days, 25% prima). The SBC
 * daily is capped at 25 UMA (LSS art. 28). Day-count convention:
 * daily salary = monthly gross ÷ 30; monthly SBC = SBC daily × 30.4.
 */
export function sbcDaily(args: {
  monthlyGross: number;
  aguinaldoDays?: number;
  vacationDays?: number;
  primaVacacionalPercent?: number;
  month?: number;
  sbcDailyOverride?: number;
}): MxSbcResult {
  const monthlyGross = Math.max(0, args.monthlyGross);
  const month = args.month ?? 2;
  const umaDaily = mxUmaDaily(month);
  const aguinaldoDays = Math.max(0, args.aguinaldoDays ?? MX_AGUINALDO_MIN_DAYS);
  const vacationDays = Math.max(0, args.vacationDays ?? 12);
  const prima = Math.max(0, args.primaVacacionalPercent ?? 25) / 100;
  // The factor is computed from the inputs — never hard-coded — then
  // rounded to FOUR decimals, the figure Mexican payroll quotes
  // (1.0493 at minimum legal benefits). The 4-decimal factor is what
  // reproduces the published worked examples exactly: with the
  // fully unrounded factor (1.049315…) the MX-1 IMSS would be
  // $252.54 and the MX-2 IMSS $547.34 (each $0.01 off the research
  // vectors); with 1.0493 they are $252.53 and $547.33, matching.
  const factor = Math.round((1 + aguinaldoDays / 365 + (prima * vacationDays) / 365) * 10000) / 10000;
  const dailySalaryRaw = monthlyGross / MX_DAYS_DIVISOR;
  const raw = args.sbcDailyOverride !== undefined && args.sbcDailyOverride > 0
    ? args.sbcDailyOverride
    : dailySalaryRaw * factor;
  const cap = MX_SBC_CAP_UMA * umaDaily;
  const capped = raw > cap;
  const sbcDaily = capped ? cap : raw;
  const monthlySbc = roundToCents(sbcDaily * MX_DAYS_PER_MONTH);
  return {
    dailySalaryRaw,
    factor,
    sbcDailyRaw: raw,
    sbcDaily,
    capped,
    monthlySbc,
    umaDaily,
  };
}

// ----------------------------------------------------------------- IMSS ---

/** Employee IMSS rates on the SBC (LSS arts. 25, 106, 107, 147, 168). */
export const MX_IMSS_EMPLOYEE_BASE_RATE = 0.02375; // 0.25% + 0.375% + 0.625% + 1.125%
/** Employee EyM excedente: 0.40% of the SBC above 3 UMA (LSS art. 106 fracc. II). */
export const MX_IMSS_EMPLOYEE_EXCESS_RATE = 0.004;
/** EyM prestaciones en dinero — employee 0.25% (LSS art. 107). */
export const MX_IMSS_EYM_DINERO = 0.0025;
/** EyM gastos médicos de pensionados — employee 0.375% (LSS art. 25). */
export const MX_IMSS_EYM_GASTOS = 0.00375;
/** Invalidez y vida — employee 0.625% (LSS art. 147). */
export const MX_IMSS_INVALIDEZ = 0.00625;
/** Cesantía en edad avanzada y vejez — employee 1.125% (LSS art. 168 fracc. II). */
export const MX_IMSS_CESANTIA = 0.01125;

/** Employer cesantía y vejez scale 2026 by SBC band (2020 pension reform, transitorio segundo). */
export const MX_IMSS_EMPLOYER_CESANTIA_BANDS: { maxUma: number; rate: number }[] = [
  { maxUma: 1.5, rate: 0.03676 },
  { maxUma: 2.0, rate: 0.04851 },
  { maxUma: 2.5, rate: 0.05556 },
  { maxUma: 3.0, rate: 0.06026 },
  { maxUma: 3.5, rate: 0.06361 },
  { maxUma: 4.0, rate: 0.06613 },
  { maxUma: Infinity, rate: 0.07513 },
];
/** Employer cesantía when the SBC is at or below 1 minimum wage: 3.150%. */
export const MX_IMSS_EMPLOYER_CESANTIA_MIN_WAGE = 0.0315;

export interface MxImssResult {
  /** Monthly SBC used. */
  monthlySbc: number;
  /** 2.375% of the monthly SBC (0.25% + 0.375% + 0.625% + 1.125%). */
  base: number;
  /** 0.40% of the monthly SBC above 3 UMA. */
  excess: number;
  /** Total employee IMSS for the month. */
  employeeMonthly: number;
  /** Employer IMSS for the month (info only — never deducted): cuota fija 20.40% × 1 UMA × 30.4 + EyM excedente 1.10% + prestaciones 0.70% + gastos médicos 1.05% + invalidez y vida 1.75% + guarderías 1.00% + retiro 2.00% + cesantía (band) + riesgos (input) + Infonavit 5.00%. */
  employerMonthly: number;
  /** Employer cesantía rate applied (from the SBC band). */
  employerCesantiaRate: number;
  /** Whether the SBC cap (25 UMA) binds. */
  sbcCapped: boolean;
}

/**
 * Employee IMSS for the month: 2.375% of the monthly SBC + 0.40%
 * of the part of the monthly SBC above 3 UMA (3 × UMA × 30.4).
 * The employer total is an INFO line only — it is never deducted
 * from take-home pay. The riesgos de trabajo premium is
 * company-specific (0.5%–15% of the SBC, LSS arts. 72–74); it
 * enters only through the optional input (default 0 = not entered).
 */
export function imssMonthly(args: {
  monthlySbc: number;
  sbcDaily: number;
  month?: number;
  zone?: MxZone;
  riskPremiumPercent?: number;
}): MxImssResult {
  const monthlySbc = Math.max(0, args.monthlySbc);
  const month = args.month ?? 2;
  const umaDaily = mxUmaDaily(month);
  const sbcDaily = Math.max(0, args.sbcDaily);
  const base = roundToCents(MX_IMSS_EMPLOYEE_BASE_RATE * monthlySbc);
  const excessBase = Math.max(0, monthlySbc - MX_SBC_EXCESS_UMA * umaDaily * MX_DAYS_PER_MONTH);
  const excess = roundToCents(MX_IMSS_EMPLOYEE_EXCESS_RATE * excessBase);
  const employeeMonthly = roundToCents(base + excess);

  // Employer (info only).
  const cuotaFija = roundToCents(0.204 * umaDaily * MX_DAYS_PER_MONTH);
  const eymExcedente = roundToCents(0.011 * excessBase);
  const prestaciones = roundToCents(0.007 * monthlySbc);
  const gastosMedicos = roundToCents(0.0105 * monthlySbc);
  const invalidez = roundToCents(0.0175 * monthlySbc);
  const guarderias = roundToCents(0.01 * monthlySbc);
  const retiro = roundToCents(0.02 * monthlySbc);
  const sbcInUma = umaDaily > 0 ? sbcDaily / umaDaily : 0;
  const minWageDaily = mxMinWageDaily(args.zone ?? "general");
  const cesantiaRate =
    sbcDaily <= minWageDaily
      ? MX_IMSS_EMPLOYER_CESANTIA_MIN_WAGE
      : (MX_IMSS_EMPLOYER_CESANTIA_BANDS.find((b) => sbcInUma <= b.maxUma)?.rate ?? 0.07513);
  const cesantia = roundToCents(cesantiaRate * monthlySbc);
  const riskRate = Math.max(0, args.riskPremiumPercent ?? 0) / 100;
  const riesgos = roundToCents(riskRate * monthlySbc);
  const infonavit = roundToCents(0.05 * monthlySbc);
  const employerMonthly = roundToCents(
    cuotaFija + eymExcedente + prestaciones + gastosMedicos + invalidez + guarderias + retiro + cesantia + riesgos + infonavit,
  );
  return {
    monthlySbc,
    base,
    excess,
    employeeMonthly,
    employerMonthly,
    employerCesantiaRate: cesantiaRate,
    sbcCapped: sbcDaily >= MX_SBC_CAP_UMA * umaDaily,
  };
}

// ------------------------------------------------------------- overtime ---

export interface MxOvertimeInput {
  /** Monthly gross salary (before overtime) the hourly rate is derived from. */
  monthlySalary: number;
  /** Total overtime hours per week (above the 48 h ordinary week). */
  otHoursWeekly?: number;
  /** Sunday hours worked in the week (prima dominical +25%, LFT art. 71). */
  sundayHoursWeekly?: number;
  /** Rest-day / mandatory-holiday hours worked in the week (double pay extra, LFT arts. 73, 75). */
  restDayHoursWeekly?: number;
  /** True when the overtime is habitual and integrated into the SBC (LSS art. 27). Defaults to false (occasional OT is not integrated). */
  integrated?: boolean;
}

export interface MxOvertimeResult {
  /** Ordinary gross hourly rate: daily salary ÷ 8 (diurna jornada). */
  hourlyRate: number;
  /** Overtime hours priced at double (×2): the first 9 h/week. */
  doubleHoursWeekly: number;
  /** Overtime hours priced at triple (×3): the next ≤4 h/week. */
  tripleHoursWeekly: number;
  /** Overtime hours NOT priced: beyond the 13 h/week hard stop. */
  excessHoursWeekly: number;
  /** Overtime pay for the month at the banded premiums (weekly pay × 52/12). */
  otPayMonthly: number;
  /** Sunday premium for the month (+25% on the Sunday hours). */
  sundayPremiumMonthly: number;
  /** Rest-day / holiday extra pay for the month (×2 on those hours, in addition to the rest-day salary already in the monthly pay). */
  restDayPayMonthly: number;
  /** Total additional pay for the month (overtime + Sunday premium + rest-day pay). */
  totalMonthly: number;
  /** Amount above the ordinary rate (the premium) for the month. */
  premiumMonthly: number;
}

/**
 * Mexican overtime pay (LFT, as reformed 1 May 2026). The ordinary
 * week is 48 h; the ordinary hourly rate is the daily salary ÷ 8.
 * The first 9 overtime hours a week are paid DOUBLE (×2, art. 66);
 * the next ≤4 hours a week are paid TRIPLE (×3, art. 68); beyond
 * 13 hours a week is a hard stop — those hours are NOT priced and
 * are warned (the worker cannot be required to work them). Sunday
 * work earns the prima dominical (+25%, art. 71) on top of the
 * ordinary pay for those hours; work on a rest day or mandatory
 * holiday earns double pay IN ADDITION to the rest-day salary
 * (arts. 73, 75), so the extra pay is 2× the hourly rate.
 * Weekly amounts are converted to monthly with × 52/12.
 */
export function overtimePayMX(input: MxOvertimeInput): MxOvertimeResult {
  const salary = Math.max(0, input.monthlySalary);
  const hourlyRate = roundToCents(salary / MX_DAYS_DIVISOR / 8);
  const otHours = Math.max(0, input.otHoursWeekly ?? 0);
  const sundayHours = Math.max(0, input.sundayHoursWeekly ?? 0);
  const restDayHours = Math.max(0, input.restDayHoursWeekly ?? 0);
  const doubleHours = Math.min(otHours, MX_OT_DOUBLE_CAP_WEEKLY);
  const tripleHours = Math.min(Math.max(otHours - MX_OT_DOUBLE_CAP_WEEKLY, 0), MX_OT_TRIPLE_CAP_WEEKLY);
  const excessHours = Math.max(otHours - MX_OT_MAX_WEEKLY, 0);
  const weeksPerMonth = 52 / 12;
  const otPayMonthly = roundToCents(hourlyRate * (2 * doubleHours + 3 * tripleHours) * weeksPerMonth);
  const sundayPremiumMonthly = roundToCents(hourlyRate * MX_SUNDAY_PREMIUM_RATE * sundayHours * weeksPerMonth);
  const restDayPayMonthly = roundToCents(hourlyRate * 2 * restDayHours * weeksPerMonth);
  const totalMonthly = roundToCents(otPayMonthly + sundayPremiumMonthly + restDayPayMonthly);
  const ordinaryValue = roundToCents(hourlyRate * (doubleHours + tripleHours) * weeksPerMonth);
  return {
    hourlyRate,
    doubleHoursWeekly: doubleHours,
    tripleHoursWeekly: tripleHours,
    excessHoursWeekly: excessHours,
    otPayMonthly,
    sundayPremiumMonthly,
    restDayPayMonthly,
    totalMonthly,
    premiumMonthly: roundToCents(totalMonthly - ordinaryValue - roundToCents(hourlyRate * sundayHours * weeksPerMonth) - roundToCents(hourlyRate * restDayHours * weeksPerMonth)),
  };
}

// ------------------------------------------------------------ aguinaldo ---

export interface MxAguinaldoResult {
  /** Aguinaldo gross: daily salary × days × months worked ÷ 12. */
  gross: number;
  /** Days of aguinaldo (minimum 15). */
  days: number;
  /** Months worked in the year (a month counts if the worker was employed for it). */
  monthsWorked: number;
  /** Exempt slice: up to 30 UMA ($3,519.30 in 2026). */
  exempt: number;
  /** Taxable excess: gross − exempt, taxed in the annual view (art. 152 table). */
  taxable: number;
}

/**
 * Aguinaldo (LFT art. 87): minimum 15 days of salary per year,
 * paid before 20 December; proportional if less than a year
 * (15 × days worked ÷ 365 — here entered as months worked ÷ 12).
 * Exempt from ISR up to 30 UMA (LISR art. 93 fracc. XIV, read as
 * UMA by the 2016 desindexación reform): $3,519.30 in 2026.
 * The taxable excess is taxed in the annual view, not in the
 * monthly withholding. No separate IMSS is charged on the
 * aguinaldo — it is already integrated into the SBC through the
 * factor.
 */
export function aguinaldoMX(args: {
  monthlySalary: number;
  days?: number;
  monthsWorked?: number;
  month?: number;
}): MxAguinaldoResult {
  const salary = Math.max(0, args.monthlySalary);
  const days = Math.max(MX_AGUINALDO_MIN_DAYS, args.days ?? MX_AGUINALDO_MIN_DAYS);
  const monthsWorked = Math.min(12, Math.max(0, Math.floor(args.monthsWorked ?? 12)));
  const dailySalary = salary / MX_DAYS_DIVISOR;
  const gross = roundToCents((dailySalary * days * monthsWorked) / 12);
  const exempt = roundToCents(Math.min(gross, MX_AGUINALDO_EXEMPT_2026));
  const taxable = roundToCents(gross - exempt);
  return { gross, days, monthsWorked, exempt, taxable };
}

// -------------------------------------------------------------- sources ---

export const MX_2026_SOURCES: { label: string; url: string }[] = [
  { label: "SAT — Anexo 8 de la RMF 2026 (DOF 28/12/2025): ISR tables B-II (7 days), B-IV (15 days), B-V (monthly), C-II (annual, arts. 97/152) — read directly from the DOF PDF on sat.gob.mx, 2026-12-10", url: "https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf" },
  { label: "SAT — Normatividad RMF 2026 index (Anexo 8 listed, published 28 Dec 2025) — read directly 2026-12-10", url: "https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/normatividad_rmf_rgce2026.html" },
  { label: "DOF — LFT reform decree (jornada laboral / horas extras, arts. 59/61/66/68/69/71, transitorios segundo y cuarto), 01/05/2026 — read directly 2026-12-10", url: "https://dof.gob.mx/nota_detalle_popup.php?codigo=5786537" },
  { label: "INEGI — UMA 2026 (comunicado 1/26, 08/01/2026): daily $117.31, monthly $3,566.22, annual $42,794.64, in force 1 Feb 2026 — read directly 2026-12-10", url: "https://www.inegi.org.mx/app/saladeprensa/noticia/10533" },
  { label: "CONASAMI — minimum wages 2026 (DOF 09/12/2025): general $315.04/day, ZLFN $440.87/day; monthly $9,582.47 / $13,409.80 (daily × 365 ÷ 12) — read directly 2026-12-10", url: "https://dof.gob.mx/nota_detalle.php?codigo=5775534&fecha=9/12/2025" },
  { label: "Subsidio para el empleo 2026 — Decreto DOF 31/12/2025: 15.02% of the monthly UMA = $535.65/month Feb–Dec, 15.59% of the UMA 2025 = $536.21 in January, income limit $11,492.66 — via four agreeing sources (SiempreAlDía, Crol, Jurify, SueldoClaro), checked 2026-12-10; the DOF text itself was not opened in this build", url: "https://siemprealdia.co/mexico/derecho-laboral/subsidio-para-el-empleo-2025/" },
  { label: "LISR art. 93 fracc. XIV — aguinaldo exempt up to 30 UMA ($3,519.30 in 2026); literal text says 'salario mínimo … 30 días', read as UMA by the 2016 desindexación reform — via Cumplida (LISR text read 11 Nov 2026), Contpaqi, MercadoPago", url: "https://cumplida.com/respuestas/exenciones-aguinaldo-y-ptu" },
  { label: "Ley del Seguro Social, arts. 25, 27, 28, 106, 107, 147, 168, 211 + 2020 pension reform transitorio segundo — IMSS per-ramo rates (employee 2.375% + 0.40% above 3 UMA; employer scale) — via five agreeing sources (Employ, SaldoSimple, Runa HR, MéxicoTramitacion, VoracomSys); no imss.gob.mx table page was found in this build", url: "https://www.employ.digital/articulos/cuotas-imss-trabajador-patron" },
  { label: "LISR arts. 96, 97, 152 + subsidio decree art. décimo — ajuste anual: annual ISR less the subsidio amounts that corresponded, less the withholdings (SoyConta's art. 97 table; Manuel Nevárez y Asociados, 'Cálculo del ISR anual … considerando el subsidio al empleo'); minimum-wage workers have no tax payable determined in the ajuste anual (LISR art. 96) — Contadigital / Fiscalia note the debate is unresolved by the authority", url: "https://www.soyconta.com/ajuste-anual-de-sueldos-y-salarios/" },
  { label: "LFT arts. 71 (prima dominical +25%), 73/75 (rest day / holiday double), 76/80 (vacation 12 days, prima vacacional 25%), 87 (aguinaldo 15 days, before 20 December) — research pass, 2026-12-10", url: "https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf" },
];
