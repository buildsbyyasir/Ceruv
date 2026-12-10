/**
 * Spain payroll tax rules — calendar year 2026.
 *
 * VERIFIED 2026-12-10 from the research file
 * (~/workspace/ceruv/research/countries/eu-de-fr-nl-it-es.md §5, with a
 * source per fact) and re-verified in this build:
 *  - IRPF state scale (Ley 35/2006 art. 63, consolidated text updated
 *    25/11/2026, unchanged since Ley 11/2020): 9.5% to €12,450, 12% to
 *    €20,200, 15% to €35,200, 18.5% to €60,000, 22.5% to €300,000,
 *    24.5% above — https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764
 *  - Withholding scale (art. 101.1, same BOE text): 19% / 24% / 30% /
 *    37% / 45% / 47% on the same thresholds — the combined reference
 *    scale. AEAT algorithm version 10 Sept 2026 pinned (see sources).
 *  - Employee Social Security 2026 (Seguridad Social, Orden
 *    PJC/297/2026, BOE 31 Mar 2026): CC 4.70%, desempleo 1.55%
 *    (indefinite) / 1.60% (fixed-term), formación profesional 0.10%,
 *    MEI 0.15% — employee total 6.50% / 6.55%. FOGASA (0.20%) and
 *    AT/EP are EMPLOYER-ONLY — the brief for this build listed
 *    FOGASA 0.20% as part of the employee 6.50%; that is wrong
 *    (4.70 + 1.55 + 0.10 + 0.20 = 6.55%, not 6.50%) and the
 *    research file §5.3 is followed instead: 4.70 + 1.55 + 0.10 +
 *    0.15 (MEI) = 6.50%. Max base €5,101.20/month (€61,214.40/yr);
 *    solidaridad employee 0.19% / 0.21% / 0.24% above the cap.
 *  - SMI 2026 (RDL 126/2026, BOE 19 Feb 2026, eff. 1 Jan 2026):
 *    €17,094/yr, €1,221/month in 14 pagas, €1,424.50/month prorated.
 *  - DA 61ª deduction (RDL 5/2026, eff. 1 Jan 2026): €590.89 if
 *    work income ≤ €17,094, tapering 0.2× the excess to €0 at
 *    €20,048.45 (other income ≤ €6,500).
 *  - Art. 20 reducción por rendimientos del trabajo (RDL 4/2024):
 *    €7,302 to €14,852 net, then €7,302 − 1.75× excess to
 *    €17,673.52, then €2,364.34 − 1.14× excess, €0 at €19,747.50.
 *  - Mínimo personal y familiar (arts. 56–61): €5,550 contribuyente
 *    (+€1,150 over 65, +€1,400 more over 75; children €2,400 /
 *    €2,700 / €4,000 / €4,500, +€2,800 per child under 3). The
 *    mínimo is NOT subtracted from the base: the scale is applied
 *    to the base, then the scale applied to the mínimo is deducted
 *    from the cuota (art. 63.1.2º) — the classic trap, handled
 *    correctly here (see minimoPersonalAnnual + irpfAnnual).
 *
 * AUTONOMOUS (CCAA) SCALES — verified in this build, 2026-12-10.
 * Five of the 15 common-regime CCAAs are offered, each corroborated
 * by at least two independent sources citing the BOE consolidated
 * texts, and cross-checked against the published €30,000 worked
 * table (single, under 65, no children, indefinite, 12 pagas) —
 * this engine reproduces all five published IRPF figures exactly
 * (Andalucía €4,862.45 · Cataluña €4,958.75 · Galicia €4,794.60 ·
 * Madrid €4,598.02 · Comunitat Valenciana €4,743.06; reference
 * €4,926.00 — see tests/es-2026.test.ts):
 *  - Andalucía: Ley 5/2021 art. 23 (red. Decreto-ley 7/2022) —
 *    9.5% to €13,000, 12% to €21,100, 15% to €35,200, 18.5% to
 *    €60,000, 22.5% above; mínimo contribuyente €5,790.
 *    The Junta announced a further cut on 5 Oct 2026 for incomes
 *    to €60,000; it was NOT approved by 23 Oct 2026 — the
 *    calculator uses the scale in force.
 *  - Cataluña: Código tributario art. 611-1 (D.Leg. 1/2024, red.
 *    Decreto-ley 5/2025, in force from 1 Jan 2025) — 9.5% to
 *    €12,500, 12.5% to €22,000, 16% to €33,000, 19% to €53,000,
 *    21.5% to €90,000, 23.5% to €120,000, 24.5% to €175,000,
 *    25.5% above; mínimo = state amounts (art. 611-2). Confirmed
 *    in the official Ministry of Finance "Tributación Autonómica.
 *    Medidas 2026" (hacienda.gob.es, updated 23 Sep 2026).
 *  - Galicia: Decreto Legislativo 1/2011 art. 4 — 9% to
 *    €12,985.35, 11.65% to €21,068.60, 14.9% to €35,200, 18.4%
 *    to €60,000, 22.5% above; mínimo contribuyente €5,789.
 *  - Comunidad de Madrid: Decreto Legislativo 1/2010 art. 1
 *    (red. Ley 13/2023, in force from 2023) — 8.5% to €13,362.22,
 *    10.7% to €19,004.63, 12.8% to €35,425.68, 17.4% to
 *    €57,320.40, 20.5% above; mínimo contribuyente €5,956.65.
 *  - Comunitat Valenciana: Ley 13/1997 art. 2 (red. Ley 5/2026
 *    art. 18, DOGV 10 Aug 2026, effects from 1 Jan 2026) — 11
 *    tramos, 8.8% to €12,000 … 29.35% above €200,000; mínimo
 *    contribuyente €6,105. This is the NEW 2026 scale — the 2025
 *    scale (9%–29.5%) is NOT used.
 *  Sources for the CCAA scales and mínimos: TaxDown (IRPF tables,
 *  updated 10/12/2026), the Ministry of Finance Tributación
 *  Autonómica 2026 PDF, and the titanesdeldinero.com 2026 net-pay
 *  guide (BOE consolidated texts consulted 23 Oct 2026, with the
 *  €30,000 cross-check table). One secondary source (globaltool.eu)
 *  prints a different Andalucía scale (14.80% in the €20,200–
 *  €35,200 band, 24.5% above €300,000); three sources agree on
 *  the version used here, so the globaltool version is treated as
 *  an error and NOT used.
 *
 * The calculation runs in this order, and every step is kept
 * separate — never collapse them:
 *   (1) Social Security on the gross: 6.50% (indefinite) / 6.55%
 *       (fixed-term) on the monthly base (gross ÷ 12, i.e. the
 *       prorrata of the pagas extraordinarias is ALWAYS in the
 *       base, even when paid in 14 pagas), capped at €5,101.20/mo,
 *       plus the solidaridad contribution above the cap, plus the
 *       additional OT contribution (4.70% employee on paid
 *       overtime, non-fuerza-mayor; fuerza mayor 2.00% is NOT
 *       modelled — see the constraints).
 *   (2) Rendimiento neto = gross − SS − €2,000 (otros gastos
 *       deducibles, art. 19.2.f). The art. 20 reduction is computed
 *       on the net BEFORE the €2,000 (gross − SS).
 *   (3) Base liquidable = rendimiento neto − art. 20 reduction,
 *       floored at €0.
 *   (4) Cuota íntegra = state scale on the base + autonomous scale
 *       on the base, each LESS the same scale applied to its own
 *       mínimo (state mínimo for the state half, CCAA mínimo for
 *       the autonomous half), each half floored at €0.
 *   (5) IRPF = cuota íntegra − DA 61ª deduction (low incomes),
 *       floored at €0.
 *   (6) Net annual = gross − SS − IRPF. This is what you keep
 *       after the year's tax is settled — NOT what lands in the
 *       bank each month: that is the RETENCIÓN (below).
 *
 * WITHHOLDING (retención) vs ANNUAL LIABILITY — two outputs.
 * The employer withholds with the COMMON scale (art. 101:
 * 19/24/30/37/45/47%) on the same base liquidable, less the same
 * scale applied to the STATE mínimo — in every CCAA, because the
 * employer applies the Reglamento scale, not the CCAA scale.
 * Tipo de retención = cuota de retención ÷ retribución anual,
 * TRUNCATED to two decimals (not rounded). The withholding is a
 * payment on account: the difference against the annual liability
 * is settled in the Renta return (spring 2027 for 2026 income) —
 * a refund when the liability is lower (e.g. Madrid residents,
 * SMI earners), a payment when it is higher (e.g. Valencia).
 * In the reference mode the withholding cuota equals the annual
 * liability, so the tipo is the effective annual rate (ES-1:
 * 19.36% truncated from 19.3625%).
 *
 * PAGAS (pay structure): 14 pagas (12 + 2 pagas extraordinarias)
 * is the legal default (ET art. 31). The SS base is prorated in
 * both modes, so the Social Security is paid in the 12 ordinary
 * months and the extra pays carry NO SS deduction — but they DO
 * carry IRPF withholding at the same tipo. With 12 pagas
 * (prorrateo, only if the convenio allows it) the extras are
 * spread into the 12 monthly pays. The annual figures are
 * identical either way; only the cash calendar changes.
 *
 * OVERTIME (horas extraordinarias): NO statutory premium rate.
 * ET art. 35: hours over the maximum ordinary working day (40 h/
 * week average per year, art. 34, unless the convenio sets less).
 * The convenio or contract chooses: pay at the amount fixed,
 * never below the ordinary-hour value, or compensate with
 * equivalent paid rest; if no pact, rest within 4 months. Cap
 * 80 hours/year (pro-rated; rest-compensated hours do not count;
 * fuerza-mayor hours are the exception). The premium % is a
 * user/convenio input (25% / 50% / 75% are common convenio
 * values, not law) — never hard-coded 1.5×. Paid OT is taxable
 * (IRPF) and bears the additional SS contribution (4.70%
 * employee, non-fuerza-mayor).
 *
 * SMI: €17,094/yr. An SMI-only earner ends with €0 annual IRPF
 * (DA 61ª), but withholding still appears on the payslip (tipo
 * 3.45% by the algorithm: cuota €590.89 ÷ €17,094, truncated)
 * and is refunded on Renta. One secondary source (TaxDown)
 * quotes ~3.06% for the SMI withholding — that figure was NOT
 * re-derived from the AEAT algorithm PDF in this pass and does
 * NOT match the algorithm's own arithmetic, so the engine uses
 * its own 3.45% and notes the discrepancy; the ES-3 vector is
 * annual-liability only and is unaffected.
 *
 * Dataset version: es-2026.1
 * Sources:
 *  - Ley 35/2006 del IRPF, art. 63 (state scale), art. 65
 *    (reference autonomous scale), art. 74 (CCAA scales), arts.
 *    56–61 (mínimo personal y familiar), art. 19.2.f (€2,000
 *    otros gastos), art. 20 (reducción por rendimientos del
 *    trabajo), art. 101.1 (withholding scale), DA 61ª (low-income
 *    deduction) — consolidated text updated 25/11/2026 —
 *    https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764
 *  - AEAT — Servicio de Cálculo de Retenciones 2026 and the
 *    algorithm PDF, version 10 Sept 2026 —
 *    https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/Algoritmo%20Retenciones-2026_10sept.pdf
 *  - Seguridad Social — employee contribution rates 2026 (Orden
 *    PJC/297/2026, BOE 31 Mar 2026): 6.50% indefinite / 6.55%
 *    fixed-term, max base €5,101.20/month, solidaridad bands —
 *    https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/10721/10957/583
 *  - RDL 126/2026 (SMI 2026, BOE 19 Feb 2026, eff. 1 Jan 2026):
 *    €17,094/yr, €1,221/month in 14 pagas —
 *    https://www.boe.es/buscar/act.php?lang=es&id=BOE-A-2026-3815&tn=0&p=20260219
 *  - Ministerio de Hacienda — Tributación Autonómica. Medidas
 *    2026, Capítulo IV (updated 23 Sep 2026): Cataluña scale
 *    (art. 611-1, Decreto-ley 5/2025) confirmed on the official
 *    document —
 *    https://www.hacienda.gob.es/SGFAL/FinanciacionTerritorial/Autonomica/Capitulo-IV-Tributacion-Autonomica-2026.pdf
 *  - TaxDown — Tramos del IRPF 2026 (state + autonomous scales,
 *    updated 10/12/2026): Madrid 8.5–20.5%, Andalucía 9.5–22.5%,
 *    Comunitat Valenciana 8.8–29.35% (Ley 5/2026) —
 *    https://taxdown.es/irpf/tabla-tramos
 *  - titanesdeldinero.com — Calculadora de sueldo neto 2026
 *    (BOE consolidated texts consulted 23 Oct 2026): all five
 *    CCAA scales, the per-CCAA mínimos, and the €30,000
 *    cross-check table reproduced exactly by this engine —
 *    https://titanesdeldinero.com/calculadoras/sueldo-neto-irpf/
 *
 * CONSTRAINTS — do not ship past these:
 *  - CCAA NOT LISTED (Aragón, Asturias, Baleares, Canarias,
 *    Cantabria, Castilla y León, Castilla-La Mancha, Extremadura,
 *    La Rioja, Murcia, Ceuta, Melilla): their 2026 scales were
 *    NOT verified — the calculator offers only the five verified
 *    CCAAs plus the reference mode, and refuses the rest rather
 *    than copying another CCAA's scale. (Extremadura changed its
 *    first two rates in 2026 — unverified here, so it is NOT
 *    offered.)
 *  - PAÍS VASCO and NAVARRA are foral — own IRPF scales, not
 *    covered here; the calculator excludes them entirely, never
 *    applies the common scale there.
 *  - CCAA DEDUCCIONES are NOT modelled (e.g. Madrid's 23
 *    deductions, Cataluña's 13 + 4 rural, Valencia's 32) — only
 *    the scales and the mínimos. A resident entitled to one pays
 *    less than this result.
 *  - The 2% minimum withholding tipo for contracts under one
 *    year (AEAT) is NOT modelled — contract duration is not an
 *    input; the result assumes an indefinite, full-year contract.
 *  - Fuerza-mayor overtime (2.00% employee additional SS) is NOT
 *    modelled — the 4.70% non-fuerza-mayor rate is applied to all
 *    paid overtime; a payslip with fuerza-mayor hours is slightly
 *    higher.
 *  - Joint taxation (declaración conjunta), savings income (base
 *    del ahorro, art. 66 scale), autónomo/RETA, employer Social
 *    Security, pension-plan contributions and the Ceuta/Melilla
 *    50% deduction are NOT modelled.
 *  - 2027: the 2027 SMI (€1,286/month, RD 1013/2026) already
 *    appears in secondary sources — out of scope for 2026, do
 *    not use. No 2027 mode.
 *  - SPAIN AND ITALY ARE SEPARATE ADAPTERS. Nothing in this file
 *    applies to Italy.
 */

import { roundToCents } from "../money";

export const ES_2026_DATASET_VERSION = "es-2026.1";
export const ES_2026_TAX_YEAR = 2026;
export const ES_2026_VERIFIED_AT = "2026-12-10";

/** State scale (art. 63): limits and rates on the base liquidable general. */
export const ES_STATE_LIMITS = [12450, 20200, 35200, 60000, 300000];
export const ES_STATE_RATES = [0.095, 0.12, 0.15, 0.185, 0.225, 0.245];

/** Withholding scale (art. 101.1): same limits, the combined reference rates. */
export const ES_WITHHOLDING_RATES = [0.19, 0.24, 0.3, 0.37, 0.45, 0.47];

/** Otros gastos deducibles (art. 19.2.f): €2,000/yr for every employee. */
export const ES_OTROS_GASTOS = 2000;

/** Art. 20 reducción por rendimientos del trabajo (RDL 4/2024). */
export const ES_ART20_MAX = 7302;
export const ES_ART20_BAND_1_END = 14852;
export const ES_ART20_BAND_2_END = 17673.52;
export const ES_ART20_BAND_2_VALUE = 2364.34;
export const ES_ART20_END = 19747.5;

/** DA 61ª low-income deduction (RDL 5/2026): €590.89 to €17,094, tapering 0.2× to €0 at €20,048.45. */
export const ES_DA61_MAX = 590.89;
export const ES_DA61_GROSS_LIMIT = 17094;
export const ES_DA61_TAPER_RATE = 0.2;
export const ES_DA61_END = 20048.45;

/** SMI 2026 (RDL 126/2026): €17,094/yr, €1,221/month in 14 pagas. */
export const ES_SMI_ANNUAL = 17094;
export const ES_SMI_MONTHLY_14 = 1221;

/** Employee Social Security 2026 (Orden PJC/297/2026). */
export const ES_SS_CC_RATE = 0.047;
export const ES_SS_DESEMPLEO_INDEFINITE_RATE = 0.0155;
export const ES_SS_DESEMPLEO_FIXED_TERM_RATE = 0.016;
export const ES_SS_FP_RATE = 0.001;
export const ES_SS_MEI_RATE = 0.0015;
export const ES_SS_MAX_BASE_MONTHLY = 5101.2;
export const ES_SS_MAX_BASE_ANNUAL = 61214.4;
/** Solidaridad (art. 17): monthly bands €5,101.21–5,611.32 (0.19%), €5,611.33–7,651.80 (0.21%), above (0.24%) — annualised below. */
export const ES_SOLIDARIDAD_BAND_1_END_ANNUAL = 67335.84;
export const ES_SOLIDARIDAD_BAND_2_END_ANNUAL = 91821.6;
export const ES_SOLIDARIDAD_RATES = [0.0019, 0.0021, 0.0024] as const;

/** Additional employee SS contribution on paid overtime (non-fuerza-mayor): 4.70%. Fuerza mayor (2.00%) is not modelled. */
export const ES_SS_OT_ADDITIONAL_RATE = 0.047;

export type EsCcaa =
  | "reference" | "andalucia" | "cataluna" | "galicia" | "madrid" | "valencia";

export const ES_CCAA_LABELS: Record<EsCcaa, string> = {
  reference: "Reference scale (state = autonomous) — NOT a real CCAA: an illustration only",
  andalucia: "Andalucía",
  cataluna: "Cataluña (Catalunya)",
  galicia: "Galicia",
  madrid: "Comunidad de Madrid",
  valencia: "Comunitat Valenciana",
};

/** Autonomous scale per CCAA: band limits and rates on the base liquidable general. The reference scale is the art. 65 scale (state = autonomous, except the top band 22.5%). */
export const ES_CCAA_SCALES: Record<EsCcaa, { limits: number[]; rates: number[] }> = {
  reference: { limits: ES_STATE_LIMITS, rates: [0.095, 0.12, 0.15, 0.185, 0.225, 0.225] },
  andalucia: { limits: [13000, 21100, 35200, 60000], rates: [0.095, 0.12, 0.15, 0.185, 0.225] },
  cataluna: { limits: [12500, 22000, 33000, 53000, 90000, 120000, 175000], rates: [0.095, 0.125, 0.16, 0.19, 0.215, 0.235, 0.245, 0.255] },
  galicia: { limits: [12985.35, 21068.6, 35200, 60000], rates: [0.09, 0.1165, 0.149, 0.184, 0.225] },
  madrid: { limits: [13362.22, 19004.63, 35425.68, 57320.4], rates: [0.085, 0.107, 0.128, 0.174, 0.205] },
  valencia: { limits: [12000, 22000, 32000, 42000, 52000, 62000, 72000, 100000, 150000, 200000], rates: [0.088, 0.117, 0.146, 0.17, 0.194, 0.219, 0.244, 0.261, 0.2735, 0.2835, 0.2935] },
};

export interface EsMinimoTable {
  /** Mínimo del contribuyente. */
  contribuyente: number;
  /** Extra for being over 65. */
  over65: number;
  /** Extra for being over 75 (on top of the over-65 extra). */
  over75: number;
  /** Per child under 25 (or disabled, any age): 1st, 2nd, 3rd, 4th and subsequent. */
  child1: number;
  child2: number;
  child3: number;
  child4plus: number;
  /** Extra per child under 3. */
  childUnder3: number;
}

export const ES_MINIMO_STATE: EsMinimoTable = {
  contribuyente: 5550, over65: 1150, over75: 1400,
  child1: 2400, child2: 2700, child3: 4000, child4plus: 4500, childUnder3: 2800,
};

/** Per-CCAA mínimo personal y familiar (arts. 56–61, CCAA-raised for the autonomous half). Cataluña applies the state amounts (art. 611-2). */
export const ES_MINIMO_CCAA: Record<EsCcaa, EsMinimoTable> = {
  reference: ES_MINIMO_STATE,
  andalucia: { contribuyente: 5790, over65: 1200, over75: 1460, child1: 2510, child2: 2820, child3: 4170, child4plus: 4700, childUnder3: 2920 },
  cataluna: ES_MINIMO_STATE,
  galicia: { contribuyente: 5789, over65: 1199, over75: 1460, child1: 2503, child2: 2816, child3: 4172, child4plus: 4694, childUnder3: 2920 },
  madrid: { contribuyente: 5956.65, over65: 1234.26, over75: 1502.58, child1: 2575.85, child2: 2897.83, child3: 4400, child4plus: 4950, childUnder3: 3005.16 },
  valencia: { contribuyente: 6105, over65: 1265, over75: 1540, child1: 2640, child2: 2970, child3: 4400, child4plus: 4950, childUnder3: 3080 },
};

export type EsContractType = "indefinite" | "fixed-term";
export type EsAgeBand = "under65" | "65-74" | "75plus";

export const ES_2026_SOURCES: { label: string; url: string }[] = [
  { label: "Ley 35/2006 del IRPF, consolidated text updated 25/11/2026 — art. 63 (state scale), art. 65 (reference scale), art. 74 (CCAA scales), arts. 56–61 (mínimo), art. 20 (reducción), art. 101.1 (withholding scale), DA 61ª (BOE)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764" },
  { label: "AEAT — Algoritmo de Retenciones 2026, version 10 Sept 2026 (PDF)", url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/Algoritmo%20Retenciones-2026_10sept.pdf" },
  { label: "Seguridad Social — employee contribution rates 2026 (Orden PJC/297/2026, BOE 31 Mar 2026): 6.50% indefinite / 6.55% fixed-term, max base €5,101.20/month, solidaridad bands", url: "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/10721/10957/583" },
  { label: "RDL 126/2026 — SMI 2026 (BOE 19 Feb 2026, eff. 1 Jan 2026): €17,094/yr, €1,221/month in 14 pagas", url: "https://www.boe.es/buscar/act.php?lang=es&id=BOE-A-2026-3815&tn=0&p=20260219" },
  { label: "Ministerio de Hacienda — Tributación Autonómica. Medidas 2026, Capítulo IV (updated 23 Sep 2026): Cataluña scale confirmed on the official document", url: "https://www.hacienda.gob.es/SGFAL/FinanciacionTerritorial/Autonomica/Capitulo-IV-Tributacion-Autonomica-2026.pdf" },
  { label: "TaxDown — Tramos del IRPF 2026 (updated 10/12/2026): Madrid 8.5–20.5%, Andalucía 9.5–22.5%, Comunitat Valenciana 8.8–29.35% (Ley 5/2026)", url: "https://taxdown.es/irpf/tabla-tramos" },
  { label: "titanesdeldinero.com — Calculadora de sueldo neto 2026 (BOE consolidated texts consulted 23 Oct 2026): all five CCAA scales, per-CCAA mínimos, and the €30,000 cross-check table reproduced exactly by this engine", url: "https://titanesdeldinero.com/calculadoras/sueldo-neto-irpf/" },
];

// ------------------------------------------------------------ scale math ---

/**
 * Tax on a base by a banded scale, UNROUNDED. The caller rounds once,
 * at the end of its own arithmetic — never per band and never per
 * half. Rounding each half separately drifts the total by €0.01 in
 * the SMI case (the state half 8,659.95 × 9.5% = €822.69525 rounds
 * up to €822.70, so two halves give €590.90 where the combined
 * 19% gives €590.89) — the same one-cent rule the Canada adapter
 * follows ("round the total once from the unrounded sum").
 */
export function applyScaleRaw(limits: number[], rates: number[], base: number): number {
  const b = Math.max(0, base);
  let total = 0;
  let prev = 0;
  for (let i = 0; i < rates.length; i++) {
    const upper = i < limits.length ? limits[i] : Infinity;
    const inBand = Math.max(0, Math.min(b, upper) - prev);
    total += inBand * rates[i];
    prev = upper;
    if (b <= upper) break;
  }
  return total;
}

/** Tax on a base by a banded scale, rounded to the cent once. */
export function applyScale(limits: number[], rates: number[], base: number): number {
  return roundToCents(applyScaleRaw(limits, rates, base));
}

/** Marginal rate of a banded scale at a base. */
export function scaleMarginalRate(limits: number[], rates: number[], base: number): number {
  const b = Math.max(0, base);
  for (let i = 0; i < rates.length; i++) {
    const upper = i < limits.length ? limits[i] : Infinity;
    if (b <= upper) return rates[i];
  }
  return rates[rates.length - 1];
}

// -------------------------------------------------------------- mínimo ---

/**
 * Mínimo personal y familiar (arts. 56–61) for one half of the tax.
 * The FULL amount is returned — for children it is normally split
 * 50/50 between parents (art. 61), so halve it in your own check
 * if you share it. Ascendientes and disability are NOT modelled
 * (not an input here).
 */
export function minimoPersonalAnnual(args: {
  table: EsMinimoTable;
  ageBand?: EsAgeBand;
  childrenUnder25?: number;
  childrenUnder3?: number;
}): number {
  const table = args.table;
  const children = Math.max(0, Math.floor(args.childrenUnder25 ?? 0));
  const under3 = Math.max(0, Math.floor(args.childrenUnder3 ?? 0));
  if (under3 > children) {
    throw new Error("The number of children under 3 cannot exceed the number of children under 25.");
  }
  let minimo = table.contribuyente;
  if (args.ageBand === "65-74") minimo += table.over65;
  if (args.ageBand === "75plus") minimo += table.over65 + table.over75;
  for (let i = 1; i <= children; i++) {
    minimo += i === 1 ? table.child1 : i === 2 ? table.child2 : i === 3 ? table.child3 : table.child4plus;
  }
  minimo += under3 * table.childUnder3;
  return roundToCents(minimo);
}

// ------------------------------------------------ art. 20 + DA 61ª ---

/**
 * Reducción por rendimientos del trabajo (art. 20, RDL 4/2024) on
 * the net work income BEFORE the €2,000 otros gastos (gross − SS).
 * €7,302 to €14,852; then €7,302 − 1.75×(excess over €14,852) to
 * €17,673.52; then €2,364.34 − 1.14×(excess over €17,673.52);
 * €0 at €19,747.50. Only when other non-exempt income ≤ €6,500 —
 * this engine assumes a single-income employee.
 */
export function art20ReductionAnnual(netBefore2000: number): number {
  const net = Math.max(0, netBefore2000);
  if (net <= ES_ART20_BAND_1_END) return ES_ART20_MAX;
  if (net <= ES_ART20_BAND_2_END) {
    return roundToCents(ES_ART20_MAX - 1.75 * (net - ES_ART20_BAND_1_END));
  }
  if (net < ES_ART20_END) {
    return roundToCents(Math.max(0, ES_ART20_BAND_2_VALUE - 1.14 * (net - ES_ART20_BAND_2_END)));
  }
  return 0;
}

/**
 * DA 61ª low-income deduction (RDL 5/2026) on the work income
 * (gross salary here). €590.89 if gross ≤ €17,094, tapering 0.2×
 * the excess to €0 at €20,048.45. Only when other income ≤ €6,500
 * — this engine assumes a single-income employee. The deduction
 * cannot exceed the cuota íntegra (capped by the caller).
 */
export function da61DeductionAnnual(gross: number): number {
  const g = Math.max(0, gross);
  if (g <= ES_DA61_GROSS_LIMIT) return ES_DA61_MAX;
  if (g < ES_DA61_END) return roundToCents(Math.max(0, ES_DA61_MAX - ES_DA61_TAPER_RATE * (g - ES_DA61_GROSS_LIMIT)));
  return 0;
}

// ------------------------------------------------------ Social Security ---

export interface EsSsResult {
  /** Employee SS for the year (regular + solidaridad + OT additional). */
  total: number;
  /** Regular 6.50% / 6.55% on the capped base. */
  regular: number;
  /** Solidaridad above the max base. */
  solidaridad: number;
  /** Additional 4.70% on paid overtime (non-fuerza-mayor). */
  otAdditional: number;
  /** The base the regular rate was charged on (gross capped at €61,214.40). */
  base: number;
}

/**
 * Employee Social Security (Orden PJC/297/2026). The base is the
 * monthly pay + prorrata of the pagas extraordinarias — i.e.
 * gross ÷ 12 — ALWAYS, even when paid in 14 pagas; the extra pays
 * therefore carry no SS. Capped at €5,101.20/month (€61,214.40/yr);
 * above the cap only the solidaridad contribution applies
 * (0.19% to €67,335.84/yr, 0.21% to €91,821.60/yr, 0.24% above).
 * FOGASA (0.20%) and AT/EP are employer-only — never in this total.
 */
export function ssEmployeeAnnual(args: {
  gross: number;
  contractType?: EsContractType;
  overtimePayAnnual?: number;
}): EsSsResult {
  const gross = Math.max(0, args.gross);
  const rate =
    (args.contractType ?? "indefinite") === "fixed-term"
      ? ES_SS_CC_RATE + ES_SS_DESEMPLEO_FIXED_TERM_RATE + ES_SS_FP_RATE + ES_SS_MEI_RATE
      : ES_SS_CC_RATE + ES_SS_DESEMPLEO_INDEFINITE_RATE + ES_SS_FP_RATE + ES_SS_MEI_RATE;
  const base = Math.min(gross, ES_SS_MAX_BASE_ANNUAL);
  const regular = roundToCents(base * rate);
  const over1 = Math.max(0, Math.min(gross, ES_SOLIDARIDAD_BAND_1_END_ANNUAL) - ES_SS_MAX_BASE_ANNUAL);
  const over2 = Math.max(0, Math.min(gross, ES_SOLIDARIDAD_BAND_2_END_ANNUAL) - ES_SOLIDARIDAD_BAND_1_END_ANNUAL);
  const over3 = Math.max(0, gross - ES_SOLIDARIDAD_BAND_2_END_ANNUAL);
  const solidaridad = roundToCents(
    over1 * ES_SOLIDARIDAD_RATES[0] + over2 * ES_SOLIDARIDAD_RATES[1] + over3 * ES_SOLIDARIDAD_RATES[2],
  );
  const otAdditional = roundToCents(Math.max(0, args.overtimePayAnnual ?? 0) * ES_SS_OT_ADDITIONAL_RATE);
  return { total: roundToCents(regular + solidaridad + otAdditional), regular, solidaridad, otAdditional, base };
}

// ------------------------------------------------------------------ IRPF ---

export interface EsIrpfResult {
  /** Gross salary (including overtime pay). */
  grossAnnual: number;
  /** Employee Social Security for the year. */
  ssAnnual: number;
  /** Rendimiento neto = gross − SS − €2,000 (art. 19.2.f). */
  rendimientoNeto: number;
  /** Art. 20 reducción por rendimientos del trabajo. */
  art20: number;
  /** Base liquidable general (floored at €0). */
  baseLiquidable: number;
  /** Mínimo personal y familiar — state half. */
  minimoState: number;
  /** Mínimo personal y familiar — autonomous half (CCAA-raised where applicable). */
  minimoAutonomous: number;
  /** Cuota íntegra — state half (state scale on the base, less state scale on the state mínimo). */
  stateCuota: number;
  /** Cuota íntegra — autonomous half (CCAA scale on the base, less CCAA scale on the CCAA mínimo). */
  autonomousCuota: number;
  /** DA 61ª low-income deduction (capped at the cuota íntegra). */
  da61: number;
  /** IRPF for the year (annual liability). */
  irpf: number;
  /** Marginal rate at the base liquidable (state + autonomous). */
  marginal: number;
}

/**
 * Annual IRPF liability. The mínimo is NOT subtracted from the
 * base: each half's scale is applied to the base, then the same
 * scale applied to that half's mínimo is deducted from the cuota
 * (art. 63.1.2º). Each half is floored at €0. The DA 61ª deduction
 * is capped at the total cuota íntegra.
 */
export function irpfAnnual(args: {
  gross: number;
  ssTotal: number;
  ccaa?: EsCcaa;
  ageBand?: EsAgeBand;
  childrenUnder25?: number;
  childrenUnder3?: number;
}): EsIrpfResult {
  const ccaa = args.ccaa ?? "reference";
  const gross = Math.max(0, args.gross);
  const ssTotal = Math.max(0, args.ssTotal);
  const netBefore2000 = roundToCents(gross - ssTotal);
  const art20 = art20ReductionAnnual(netBefore2000);
  const rendimientoNeto = roundToCents(netBefore2000 - ES_OTROS_GASTOS);
  const baseLiquidable = Math.max(0, roundToCents(rendimientoNeto - art20));
  const minimoState = minimoPersonalAnnual({
    table: ES_MINIMO_STATE,
    ageBand: args.ageBand,
    childrenUnder25: args.childrenUnder25,
    childrenUnder3: args.childrenUnder3,
  });
  const minimoAutonomous = minimoPersonalAnnual({
    table: ES_MINIMO_CCAA[ccaa],
    ageBand: args.ageBand,
    childrenUnder25: args.childrenUnder25,
    childrenUnder3: args.childrenUnder3,
  });
  const autonomousScale = ES_CCAA_SCALES[ccaa];
  // Round the TOTAL once from the unrounded sum (see applyScaleRaw):
  // the state half is rounded on its own, the total is rounded from
  // the unrounded parts, and the autonomous half is derived so the
  // two halves always add up to the total exactly. This reproduces
  // the published €30,000 cross-checks exactly (Madrid €4,598.02,
  // SMI cuota €590.89) where per-half rounding would drift €0.01.
  const stateCuota = Math.max(
    0,
    roundToCents(applyScaleRaw(ES_STATE_LIMITS, ES_STATE_RATES, baseLiquidable) - applyScaleRaw(ES_STATE_LIMITS, ES_STATE_RATES, minimoState)),
  );
  const cuotaIntegra = Math.max(
    0,
    roundToCents(
      (applyScaleRaw(ES_STATE_LIMITS, ES_STATE_RATES, baseLiquidable) +
        applyScaleRaw(autonomousScale.limits, autonomousScale.rates, baseLiquidable)) -
        (applyScaleRaw(ES_STATE_LIMITS, ES_STATE_RATES, minimoState) +
          applyScaleRaw(autonomousScale.limits, autonomousScale.rates, minimoAutonomous)),
    ),
  );
  const autonomousCuota = Math.max(0, roundToCents(cuotaIntegra - stateCuota));
  const da61 = Math.min(da61DeductionAnnual(gross), cuotaIntegra);
  const irpf = Math.max(0, roundToCents(cuotaIntegra - da61));
  const marginal =
    scaleMarginalRate(ES_STATE_LIMITS, ES_STATE_RATES, baseLiquidable) +
    scaleMarginalRate(autonomousScale.limits, autonomousScale.rates, baseLiquidable);
  return {
    grossAnnual: gross,
    ssAnnual: ssTotal,
    rendimientoNeto,
    art20,
    baseLiquidable,
    minimoState,
    minimoAutonomous,
    stateCuota,
    autonomousCuota,
    da61,
    irpf,
    marginal,
  };
}

// ------------------------------------------------------------- withholding ---

export interface EsWithholdingResult {
  /** Cuota de retención (art. 101 scale on the base, less the same scale on the state mínimo). */
  cuotaRetencion: number;
  /** Tipo de retención, TRUNCATED to two decimals (not rounded). */
  tipo: number;
}

/**
 * Retención (art. 101.1 + Reglamento arts. 82+). The employer
 * withholds with the COMMON scale in every CCAA, on the same base
 * liquidable, less the same scale applied to the STATE mínimo.
 * The tipo is the cuota ÷ the annual retribución, truncated to
 * two decimals. In the reference mode this equals the annual
 * liability; in a CCAA it does not — the difference is settled in
 * the Renta return.
 */
export function withholdingAnnual(args: { gross: number; baseLiquidable: number }): EsWithholdingResult {
  const gross = Math.max(0, args.gross);
  if (gross <= 0) return { cuotaRetencion: 0, tipo: 0 };
  const minimoState = minimoPersonalAnnual({ table: ES_MINIMO_STATE });
  const cuotaRetencion = Math.max(
    0,
    roundToCents(
      applyScaleRaw(ES_STATE_LIMITS, ES_WITHHOLDING_RATES, args.baseLiquidable) -
        applyScaleRaw(ES_STATE_LIMITS, ES_WITHHOLDING_RATES, minimoState),
    ),
  );
  // Truncated, not rounded: 19.3625% becomes 19.36%, never 19.37%.
  const tipo = Math.floor((cuotaRetencion / gross) * 10000 + 1e-9) / 10000;
  return { cuotaRetencion, tipo };
}

// ------------------------------------------------------------- overtime ---

export interface EsOvertimeInput {
  /** Gross hourly rate (€), ordinary hours. */
  hourlyRate: number;
  /** Overtime hours per week. */
  overtimeHoursWeekly: number;
  /** Multiplier from the convenio — default 1.0 (no premium). There is no statutory premium in Spain. */
  multiplier?: number;
}

export interface EsOvertimeResult {
  /** Overtime pay for the year (52 weeks) at the convenio multiplier. */
  overtimePayAnnual: number;
  /** Amount above the ordinary rate (the premium) for the year. */
  overtimePremiumAnnual: number;
  /** Overtime hours for the year. */
  overtimeHoursAnnual: number;
  /** Additional employee SS on the overtime pay (4.70%, non-fuerza-mayor). */
  additionalSsAnnual: number;
}

/**
 * Spanish overtime pay (ET art. 35). There is NO statutory premium
 * — the multiplier comes from the convenio colectivo or contract
 * (common: 25% / 50% / 75%). Default 1.0: the hour is paid at the
 * ordinary rate, never below it. Cap 80 h/year (pro-rated for
 * shorter annual working time; rest-compensated hours do not
 * count). Overtime pay is ordinary taxable income and bears the
 * additional SS contribution (4.70% employee, non-fuerza-mayor).
 */
export function overtimePayES(input: EsOvertimeInput): EsOvertimeResult {
  if (input.hourlyRate < 0 || input.overtimeHoursWeekly < 0) {
    throw new Error("Hourly rate and overtime hours must be non-negative.");
  }
  const multiplier = input.multiplier ?? 1;
  if (multiplier < 1) {
    throw new Error("The overtime multiplier cannot be below 1.0 — an overtime hour is paid at least at the ordinary rate.");
  }
  const hoursAnnual = input.overtimeHoursWeekly * 52;
  // No throw on the 80 h cap: it is pro-rated for shorter annual
  // working time and rest-compensated hours do not count, so the
  // adapter warns instead of refusing the calculation.
  const overtimePayAnnual = roundToCents(input.hourlyRate * multiplier * hoursAnnual);
  return {
    overtimePayAnnual,
    overtimePremiumAnnual: roundToCents(input.hourlyRate * (multiplier - 1) * hoursAnnual),
    overtimeHoursAnnual: hoursAnnual,
    additionalSsAnnual: roundToCents(overtimePayAnnual * ES_SS_OT_ADDITIONAL_RATE),
  };
}
