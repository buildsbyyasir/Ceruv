/**
 * Italy payroll tax rules — calendar year 2026.
 *
 * VERIFIED 2026-12-10 from the research file
 * (~/workspace/ceruv/research/countries/eu-de-fr-nl-it-es.md §4, with a
 * source per fact) and re-verified in this build:
 *  - IRPEF 23% / 33% / 43% (L. 199/2025, Legge di Bilancio 2026, art. 1
 *    c. 3 — second band cut from 35% to 33% from 1 Jan 2026) is
 *    corroborated by every secondary source citing the Agenzia delle
 *    Entrate "Aliquote e calcolo dell'Irpef" page (upd. 13 Jan 2026)
 *    and the Budget Law text (CNA, Ipsoa, calcbloc — see sources).
 *    The Agenzia page itself was NOT directly fetched in this session
 *    (it returned no verbatim URL in search) — see the constraints.
 *  - Milano comunale 0.8% flat with the €23,000 exemption IS verified
 *    in this build on the Comune di Milano official page (delibera
 *    CC n. 36/2013, exemption raised by CC n. 46/2020; no new 2026
 *    delibera was published, so the 2025 rates stay in force per
 *    L. 207/2024 commi 751–752).
 *  - Lazio regionale IS verified in this build on the MEF Dipartimento
 *    delle Finanze query result (published 22-GEN-26, L.R. 20/2025):
 *    1.73% to €15,000, 3.33% above, with the special rule that an
 *    imponibile up to €28,000 is charged 1.73% on the WHOLE income,
 *    plus a €60 detrazione for imponibile €28,001–€30,000. The Lazio
 *    rule is a cliff, not a marginal scale — see lazioRegionalAnnual.
 *
 * The calculation runs in this order, and every step is kept
 * separate — never collapse them:
 *   (1) INPS employee contributions on the RAL: 9.19% standard
 *       (9.49% in CIGS firms, 5.84% apprentices) + 1% IVS on the part
 *       above €56,224/yr, capped at the €122,295 massimale for workers
 *       first insured after 31 Dec 1995 (INPS Circ. 6, 30 Jan 2026).
 *   (2) IMPONIBILE IRPEF = RAL − INPS. For a single-income employee
 *       this is also the reddito complessivo, which is what the
 *       detrazioni and the cuneo are computed on.
 *   (3) IRPEF LORDA by bands: 23% to €28,000, 33% to €50,000, 43%
 *       above.
 *   (4) DETRAZIONI (art. 13 TUIR, lavoro dipendente): €1,955 to
 *       €15,000; 1,910 + 1,190 × (28,000 − reddito)/13,000 to
 *       €28,000; 1,910 × (50,000 − reddito)/22,000 to €50,000; €0
 *       above; + €65 if reddito is €25,000–€35,000. The €690 /
 *       €1,380 minimum in art. 13 c. 1 attaches ONLY to the
 *       ≤ €15,000 band (where the detrazione is €1,955 anyway) — it
 *       does NOT floor the tapering bands: at €50,000 the detrazione
 *       is €0.00 (verified against the TUIR art. 13 text on
 *       def.finanze.it in this build). The minimum only binds for
 *       part-year work (the detrazione is pro-rata to days worked),
 *       which this engine does not model — full year is assumed.
 *       Art. 13 c. 6 takes the decreasing ratio to four decimal
 *       places in the letter of the law; the worked examples in the
 *       research file use the full ratio (IT-1 would move €0.07
 *       with the four-decimal ratio), so this engine follows the
 *       worked examples and notes the difference here.
 *   (5) CUNEO FISCALE (L. 207/2024, structural since L. 199/2025):
 *       reddito ≤ €20,000 gets a tax-free SOMMA ESENTE added to the
 *       net (7.1% of employment income to €8,500; 5.3% to €15,000;
 *       4.8% to €20,000 — the band is chosen on annualised employment
 *       income, i.e. the RAL, not on the imponibile); reddito
 *       €20,001–€32,000 gets a further detrazione of €1,000 flat;
 *       €32,001–€40,000 gets 1,000 × (40,000 − reddito)/8,000.
 *       The cuneo is a FISCAL benefit, not a contribution cut — INPS
 *       is charged in full, so the pension base is unaffected.
 *   (6) TRATTAMENTO INTEGRATIVO (ex "Bonus Renzi", DL 3/2020):
 *       up to €1,200/yr, tax-free, paid by the employer. ≤ €15,000
 *       reddito: €1,200 if the gross tax exceeds the lavoro
 *       detrazione minus €75. €15,001–€28,000: only the excess of the
 *       listed detrazioni over the gross tax, capped at €1,200 — it
 *       is NOT automatic in this band (many rival calculators wrongly
 *       apply €100/month flat to €28,000). Above €28,000: €0.
 *   (7) IRPEF NETTA = lorda − detrazioni, floored at €0.
 *   (8) ADDIZIONALI (regional + municipal) on the SAME imponibile
 *       as IRPEF, with NO detrazioni of their own. They are NOT due
 *       at all when the IRPEF netta of the year is zero. They are
 *       withheld the FOLLOWING year (Jan–Nov in 11 instalments, plus
 *       a 30% comunale acconto) — so the monthly cash pay in 2026
 *       does not include the 2026 surtaxes; the calculator shows the
 *       annual liability and says so on every result.
 *
 * MENSILITÀ (pay structure): the RAL already includes the 13th month
 * (tredicesima — effectively universal, paid in December, taxed as
 * ordinary income). The 14th month (quattordicesima) exists ONLY if
 * the CCNL provides it (e.g. Commercio/Terziario, Turismo,
 * Alimentare — absent in Metalmeccanici). Mensilità changes the
 * MONTHLY net (netto ÷ 13 or ÷ 14), never the annual net.
 * TFR (trattamento di fine rapporto) accrues at ≈ 6.91% of gross
 * (RAL ÷ 13.5, less the 0.50% INPS fund contribution); it is an
 * accrued liability paid on termination, NOT paid monthly — shown
 * as an info line, never deducted from monthly pay.
 *
 * OVERTIME (lavoro straordinario): NO statutory premium rate.
 * D.Lgs. 66/2003: normal week 40 h, average max 48 h incl.
 * overtime, 250 h/yr cap if the CCNL is silent. The premium % is
 * set by the CCNL (typical: 25% first hour / 35% after, 50%
 * festive/night — varies by sector). The overtime helper takes the
 * multiplier as a user input (default 100%, i.e. no premium).
 * The 15% substitute tax on night/holiday/rest-day/shift
 * supplements (L. 199/2025, up to €1,500/yr) is NOT modelled — its
 * exact scope was not verified; see the constraints.
 *
 * No statutory national minimum wage — pay floors are set by the
 * CCNL. No single "minimum salary" input is valid for Italy.
 *
 * Dataset version: it-2026.1
 * Sources:
 *  - Legge di Bilancio 2026, L. 199/2025 art. 1 c. 3 — IRPEF second
 *    band cut from 35% to 33% from 1 Jan 2026 (scaglioni 23% to
 *    €28,000, 33% to €50,000, 43% above), corroborated by the CNA
 *    Budget Law table and the Ipsoa IRPEF guide, both citing the
 *    Agenzia delle Entrate "Aliquote e calcolo dell'Irpef" page
 *    (upd. 13 Jan 2026) — https://www.ipsoa.it/guide/irpef-calcolo
 *    and https://www.ra.cna.it/wp-content/uploads/2026/02/TABELLA_LEGGE_BILANCIO_2026_TEMPO_DIMPRESA.pdf
 *  - calcbloc — Italy Tax Tables 2026 (IRPEF, detrazioni, cuneo,
 *    INPS, surcharges), checked 2026-11-22 against the Agenzia
 *    page and L. 199/2025 art. 1 c. 3 —
 *    https://calcbloc.com/italy/tax-tables/2026
 *  - INPS Circ. 6, 30 Jan 2026 — employee INPS 9.19% (9.49% CIGS,
 *    5.84% apprentices), +1% IVS above €56,224/yr, massimale
 *    €122,295/yr, minimale giornaliero €58.13/day —
 *    https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.02.lavoratori-dipendenti-limite-minimo-di-retribuzione-giornaliera-2026.html
 *  - MEF Dipartimento delle Finanze — Addizionale regionale
 *    all'IRPEF, aliquote applicabili 2026, REGIONE LAZIO
 *    (published 22-GEN-26, L.R. 20 del 31 dicembre 2025): 1.73% to
 *    €15,000, 3.33% above, with the €28,000 whole-income rule and
 *    the €60 detrazione for €28,001–€30,000 (re-read in this
 *    build) —
 *    https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/addregirpef.php?reg=08
 *  - MEF Dipartimento delle Finanze — 2026 regional surcharge
 *    tables for the other implemented regions (Lombardia,
 *    Emilia-Romagna, Campania, Puglia, Toscana, Veneto, Sicilia,
 *    Sardegna, Basilicata), retrieved 2026-11-22 per the research
 *    file — the MEF query pages are interactive, so no single
 *    stable URL is cited for them; the Lazio URL above is the
 *    same portal.
 *  - Comune di Milano — Addizionale comunale IRPEF: single rate
 *    0.8%, exemption for imponibile up to €23,000 (delibera CC
 *    n. 36 del 21/10/2013; exemption raised by CC n. 46 del
 *    28/09/2020; no new 2026 delibera — 2025 rates stay in force
 *    per L. 207/2024 commi 751–752) — re-read in this build —
 *    https://www.comune.milano.it/en/aree-tematiche/tributi/addizionale-comunale-irpef
 *
 * CONSTRAINTS — do not ship past these:
 *  - AGENZIA IRPEF PAGE: the Agenzia delle Entrate "Aliquote e
 *    calcolo dell'Irpef" page itself was NOT directly fetched in
 *    this session (no verbatim URL was returned by search). The
 *    23/33/43% scale is corroborated by the Budget Law text
 *    (L. 199/2025 art. 1 c. 3) via CNA, Ipsoa and calcbloc — all
 *    citing that page — but no agenziaentrate.gov.it URL is cited
 *    anywhere in this file, because none was verified.
 *  - EMPLOYER INPS RATE: UNVERIFIED (secondary claims conflict,
 *    ~24% vs ~29–32%) — do not hard-code it; no employer-cost
 *    module is offered.
 *  - OT SUBSTITUTE TAX (L. 199/2025 art. 1 c. 4/7/10/11): the 15%
 *    substitute tax on night/holiday/rest-day/shift supplements
 *    (up to €1,500/yr, 2025 income ≤ €40,000) and the 5% on CCNL
 *    pay rises (2025 income ≤ €33,000) were NOT verified for scope
 *    — NOT modelled; overtime pay is taxed as ordinary income here
 *    and the result warns about it.
 *  - REGIONS NOT LISTED (Friuli-Venezia Giulia, Molise, Umbria,
 *    Liguria, Marche, Piemonte, Trentino-Alto Adige, Valle
 *    d'Aosta, Abruzzo, Calabria): their 2026 bands were not
 *    verified completely — the calculator offers only the regions
 *    above plus a user-entered flat rate, and refuses the rest
 *    rather than copying another region's rates.
 *  - REDDITO OVER €200,000: L. 199/2025 provides a proportional
 *    reduction of the detrazioni that cancels the benefit of the
 *    33% band — the exact mechanism was not verified, so results
 *    above €200,000 carry a warning and may overstate the
 *    detrazioni.
 *  - 2027: the Budget 2027 draft (approved by the Council of
 *    Ministers 28 Oct 2026) would extend the 33% band to
 *    €55,000 — a DRAFT, not law. No 2027 mode.
 *  - FAMILY DETRAZIONI: children under 21 have NO IRPEF
 *    detrazione (replaced by the INPS Assegno Unico, paid by INPS,
 *    not in the payslip — not modelled). Children 21–29 are
 *    modelled (see childrenDetrazioneAnnual); spouse and other
 *    dependants are NOT modelled — the exact phase-out formulas
 *    were not verified, so the calculator says so rather than
 *    inventing them.
 *  - SPOUSE/CHILDREN DETRAZIONI are normally split 50/50 between
 *    parents — the children detrazione here is the FULL amount;
 *    enter half if you share it.
 *  - ITALY AND SPAIN ARE SEPARATE ADAPTERS. Nothing in this file
 *    applies to Spain.
 */

import { roundToCents } from "../money";

export const IT_2026_DATASET_VERSION = "it-2026.1";
export const IT_2026_TAX_YEAR = 2026;
export const IT_2026_VERIFIED_AT = "2026-12-10";

/** IRPEF bands (imponibile per year): 23% to €28,000, 33% to €50,000, 43% above. */
export const IT_IRPEF_LIMIT_1 = 28000;
export const IT_IRPEF_LIMIT_2 = 50000;
export const IT_IRPEF_RATES = [0.23, 0.33, 0.43];

/** Detrazione per lavoro dipendente (art. 13 TUIR): €1,955 to €15,000; formula to €28,000 / €50,000; €0 above; +€65 for reddito €25,000–€35,000. The €690 / €1,380 minimum attaches only to the ≤ €15,000 band (art. 13 c. 1(a)) — it does not floor the tapering bands. */
export const IT_DETRAZIONE_BAND_1_LIMIT = 15000;
export const IT_DETRAZIONE_MAX_LOW = 1955;
export const IT_DETRAZIONE_BASE = 1910;
export const IT_DETRAZIONE_BAND_2_RATE = 1190;
export const IT_DETRAZIONE_PLUS_65_MIN = 25000;
export const IT_DETRAZIONE_PLUS_65_MAX = 35000;
export const IT_DETRAZIONE_PLUS_65 = 65;

/** Cuneo fiscale: somma esente bands (on employment income = RAL) and ulteriore detrazione. */
export const IT_CUNEO_SOMMA_BAND_1_LIMIT = 8500;
export const IT_CUNEO_SOMMA_BAND_1_RATE = 0.071;
export const IT_CUNEO_SOMMA_BAND_2_LIMIT = 15000;
export const IT_CUNEO_SOMMA_BAND_2_RATE = 0.053;
export const IT_CUNEO_SOMMA_BAND_3_LIMIT = 20000;
export const IT_CUNEO_SOMMA_BAND_3_RATE = 0.048;
export const IT_CUNEO_DETRAZIONE_FLAT = 1000;
export const IT_CUNEO_DETRAZIONE_LIMIT = 32000;
export const IT_CUNEO_DETRAZIONE_PHASEOUT_END = 40000;

/** Trattamento integrativo (DL 3/2020): up to €1,200/yr. */
export const IT_TRATTAMENTO_MAX = 1200;
export const IT_TRATTAMENTO_BAND_1_LIMIT = 15000;
export const IT_TRATTAMENTO_BAND_2_LIMIT = 28000;
export const IT_TRATTAMENTO_TOLERANCE = 75;

/** INPS employee: 9.19% standard, 9.49% CIGS, 5.84% apprentices; +1% IVS above €56,224; massimale €122,295 (post-31 Dec 1995 insured). */
export const IT_INPS_RATES = { standard: 0.0919, cigs: 0.0949, apprentice: 0.0584 } as const;
export type ItInpsVariant = keyof typeof IT_INPS_RATES;
export const IT_INPS_IVS_THRESHOLD = 56224;
export const IT_INPS_IVS_RATE = 0.01;
export const IT_INPS_MASSIMALE = 122295;

/** Regional surcharge bands: the IRPEF bands (€15,000 / €28,000 / €50,000). */
export const IT_SURTAX_LIMIT_1 = 15000;
export const IT_SURTAX_LIMIT_2 = 28000;
export const IT_SURTAX_LIMIT_3 = 50000;

/** Milano comunale: 0.8% flat, exemption for imponibile ≤ €23,000 (cliff — above it, 0.8% on the WHOLE imponibile). */
export const IT_MILANO_COMUNALE_RATE = 0.008;
export const IT_MILANO_COMUNALE_EXEMPTION = 23000;

/** TFR accrues at ≈ 6.91% of gross (RAL ÷ 13.5, less the 0.50% INPS fund contribution) — accrued, never paid monthly. */
export const IT_TFR_RATE = 0.0691;

/** Reddito above €200,000: L. 199/2025 reduces the detrazioni proportionally — mechanism unverified, warned, not modelled. */
export const IT_HIGH_INCOME_DETRAZIONE_WARNING = 200000;

export type ItRegion =
  | "lombardia" | "lazio" | "emilia-romagna" | "campania" | "puglia" | "toscana"
  | "veneto" | "sicilia" | "sardegna" | "basilicata" | "custom";

export const IT_REGION_LABELS: Record<ItRegion, string> = {
  lombardia: "Lombardia",
  lazio: "Lazio (incl. Roma — regional surcharge only)",
  "emilia-romagna": "Emilia-Romagna",
  campania: "Campania",
  puglia: "Puglia",
  toscana: "Toscana",
  veneto: "Veneto",
  sicilia: "Sicilia",
  sardegna: "Sardegna",
  basilicata: "Basilicata",
  custom: "Another region — flat rate entered by you",
};

/** Regional surcharge rates per band [≤€15k, €15–28k, €28–50k, >€50k] — MEF 2026 tables. Lazio is special (see lazioRegionalAnnual); flat regions repeat one rate. */
export const IT_REGIONAL_RATES: Record<Exclude<ItRegion, "custom" | "lazio">, [number, number, number, number]> = {
  lombardia: [0.0123, 0.0158, 0.0172, 0.0173],
  "emilia-romagna": [0.0133, 0.0193, 0.0278, 0.0333],
  campania: [0.0173, 0.0296, 0.032, 0.0333],
  puglia: [0.0133, 0.0213, 0.0323, 0.0333],
  toscana: [0.0142, 0.0143, 0.0332, 0.0333],
  veneto: [0.0123, 0.0123, 0.0123, 0.0123],
  sicilia: [0.0123, 0.0123, 0.0123, 0.0123],
  sardegna: [0.0123, 0.0123, 0.0123, 0.0123],
  basilicata: [0.0123, 0.0123, 0.0123, 0.0123],
};

export type ItMunicipality = "milano" | "custom" | "none";

export const IT_MUNICIPALITY_LABELS: Record<ItMunicipality, string> = {
  milano: "Milano (0.8% flat, exempt up to €23,000 imponibile)",
  custom: "Another comune — rate entered by you",
  none: "No municipal surcharge (my comune does not levy one)",
};

export const IT_2026_SOURCES: { label: string; url: string }[] = [
  { label: "Legge di Bilancio 2026, L. 199/2025 art. 1 c. 3 — IRPEF second band cut from 35% to 33% (Ipsoa guide, citing the Agenzia delle Entrate page)", url: "https://www.ipsoa.it/guide/irpef-calcolo" },
  { label: "CNA — Legge di Bilancio 2026 table (IRPEF scaglioni 23% / 33% / 43%)", url: "https://www.ra.cna.it/wp-content/uploads/2026/02/TABELLA_LEGGE_BILANCIO_2026_TEMPO_DIMPRESA.pdf" },
  { label: "calcbloc — Italy Tax Tables 2026 (IRPEF, detrazioni, cuneo, INPS, surcharges; checked 2026-11-22 against the Agenzia page and L. 199/2025)", url: "https://calcbloc.com/italy/tax-tables/2026" },
  { label: "INPS Circ. 6, 30 Jan 2026 — employee INPS 9.19% (9.49% CIGS, 5.84% apprentices), +1% IVS above €56,224, massimale €122,295", url: "https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.02.lavoratori-dipendenti-limite-minimo-di-retribuzione-giornaliera-2026.html" },
  { label: "MEF Dipartimento delle Finanze — Addizionale regionale IRPEF 2026, REGIONE LAZIO (published 22-GEN-26, L.R. 20/2025; re-read 2026-12-10)", url: "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/addregirpef.php?reg=08" },
  { label: "Comune di Milano — Addizionale comunale IRPEF: 0.8% single rate, exemption up to €23,000 (re-read 2026-12-10)", url: "https://www.comune.milano.it/en/aree-tematiche/tributi/addizionale-comunale-irpef" },
];

// ---------------------------------------------------------------- IRPEF ---

/** IRPEF lorda on an imponibile, by bands (each band rounded to the cent). */
export function irpefLordaAnnual(imponibile: number): { band1: number; band2: number; band3: number; total: number; marginal: number } {
  const base = Math.max(0, imponibile);
  const band1 = roundToCents(Math.min(base, IT_IRPEF_LIMIT_1) * IT_IRPEF_RATES[0]);
  const band2 = roundToCents(Math.max(0, Math.min(base, IT_IRPEF_LIMIT_2) - IT_IRPEF_LIMIT_1) * IT_IRPEF_RATES[1]);
  const band3 = roundToCents(Math.max(0, base - IT_IRPEF_LIMIT_2) * IT_IRPEF_RATES[2]);
  const marginal = base < IT_IRPEF_LIMIT_1 ? IT_IRPEF_RATES[0] : base < IT_IRPEF_LIMIT_2 ? IT_IRPEF_RATES[1] : IT_IRPEF_RATES[2];
  return { band1, band2, band3, total: roundToCents(band1 + band2 + band3), marginal };
}

/**
 * Detrazione per lavoro dipendente (art. 13 TUIR) on the reddito
 * complessivo (= imponibile for a single-income employee).
 * €1,955 to €15,000; 1,910 + 1,190 × (28,000 − reddito)/13,000 to
 * €28,000; 1,910 × (50,000 − reddito)/22,000 to €50,000; €0 above.
 * + €65 for reddito €25,000–€35,000. No floor in the tapering
 * bands — the €690 / €1,380 minimum in art. 13 c. 1(a) attaches
 * only to the ≤ €15,000 band (and only binds for part-year work,
 * which is not modelled here). At €50,000 the detrazione is €0.
 */
export function detrazioneLavoroDipendente(reddito: number): number {
  const r = Math.max(0, reddito);
  if (r > IT_IRPEF_LIMIT_2) return 0;
  let detrazione: number;
  if (r <= IT_DETRAZIONE_BAND_1_LIMIT) {
    detrazione = IT_DETRAZIONE_MAX_LOW;
  } else if (r <= IT_IRPEF_LIMIT_1) {
    detrazione = IT_DETRAZIONE_BASE + IT_DETRAZIONE_BAND_2_RATE * (IT_IRPEF_LIMIT_1 - r) / 13000;
  } else {
    detrazione = IT_DETRAZIONE_BASE * (IT_IRPEF_LIMIT_2 - r) / 22000;
  }
  if (r >= IT_DETRAZIONE_PLUS_65_MIN && r <= IT_DETRAZIONE_PLUS_65_MAX) detrazione += IT_DETRAZIONE_PLUS_65;
  return roundToCents(detrazione);
}

/** Children 21–29 detrazione (art. 12 TUIR): up to €950 per child, scaled by (threshold − reddito)/threshold; the threshold is €95,000 + €15,000 per child after the first. The FULL amount is returned — it is normally split 50/50 between parents, so enter half if you share it. */
export function childrenDetrazioneAnnual(args: { reddito: number; children21to29: number }): number {
  const n = Math.max(0, Math.floor(args.children21to29));
  if (n === 0) return 0;
  const threshold = 95000 + 15000 * (n - 1);
  return roundToCents(Math.max(0, n * 950 * (threshold - Math.max(0, args.reddito)) / threshold));
}

// ---------------------------------------------------------------- Cuneo ---

export interface ItCuneoResult {
  /** Tax-free somma esente added to the net (€0 when reddito > €20,000). */
  sommaEsente: number;
  /** Further detrazione from the IRPEF lorda (€0 when reddito ≤ €20,000 or > €40,000). */
  ulterioreDetrazione: number;
}

/**
 * Cuneo fiscale (L. 207/2024, structural since L. 199/2025).
 * The somma esente band is chosen on the annualised EMPLOYMENT
 * income (the RAL), not on the imponibile; the ulteriore detrazione
 * is chosen on the reddito (imponibile). A fiscal benefit, not a
 * contribution cut — INPS is charged in full.
 */
export function cuneoFiscaleAnnual(args: { reddito: number; employmentIncome: number }): ItCuneoResult {
  const reddito = Math.max(0, args.reddito);
  const income = Math.max(0, args.employmentIncome);
  let sommaEsente = 0;
  if (reddito <= IT_CUNEO_SOMMA_BAND_3_LIMIT) {
    const rate =
      income <= IT_CUNEO_SOMMA_BAND_1_LIMIT ? IT_CUNEO_SOMMA_BAND_1_RATE
      : income <= IT_CUNEO_SOMMA_BAND_2_LIMIT ? IT_CUNEO_SOMMA_BAND_2_RATE
      : IT_CUNEO_SOMMA_BAND_3_RATE;
    sommaEsente = roundToCents(income * rate);
  }
  let ulterioreDetrazione = 0;
  if (reddito > IT_CUNEO_SOMMA_BAND_3_LIMIT && reddito <= IT_CUNEO_DETRAZIONE_LIMIT) {
    ulterioreDetrazione = IT_CUNEO_DETRAZIONE_FLAT;
  } else if (reddito > IT_CUNEO_DETRAZIONE_LIMIT && reddito <= IT_CUNEO_DETRAZIONE_PHASEOUT_END) {
    ulterioreDetrazione = roundToCents(IT_CUNEO_DETRAZIONE_FLAT * (IT_CUNEO_DETRAZIONE_PHASEOUT_END - reddito) / 8000);
  }
  return { sommaEsente, ulterioreDetrazione };
}

// ------------------------------------------------- Trattamento integrativo ---

/**
 * Trattamento integrativo (ex "Bonus Renzi", DL 3/2020), up to
 * €1,200/yr, tax-free, paid by the employer.
 * ≤ €15,000: €1,200 if the gross tax exceeds the lavoro detrazione
 * minus €75. €15,001–€28,000: only the excess of the listed
 * detrazioni over the gross tax, capped at €1,200 — NOT automatic.
 * Above €28,000: €0.
 */
export function trattamentoIntegrativoAnnual(args: {
  reddito: number;
  impostaLorda: number;
  detrazioneLavoro: number;
  altreDetrazioni?: number;
}): number {
  const reddito = Math.max(0, args.reddito);
  if (reddito > IT_TRATTAMENTO_BAND_2_LIMIT) return 0;
  if (reddito <= IT_TRATTAMENTO_BAND_1_LIMIT) {
    return args.impostaLorda > args.detrazioneLavoro - IT_TRATTAMENTO_TOLERANCE ? IT_TRATTAMENTO_MAX : 0;
  }
  const listed = args.detrazioneLavoro + (args.altreDetrazioni ?? 0);
  return roundToCents(Math.min(IT_TRATTAMENTO_MAX, Math.max(0, listed - args.impostaLorda)));
}

// ---------------------------------------------------------------- INPS ---

export interface ItInpsResult {
  /** Employee INPS for the year (base rate + 1% IVS above €56,224). */
  total: number;
  /** The base-rate part. */
  base: number;
  /** The +1% IVS part on pay above €56,224. */
  ivsAdditional: number;
  /** The pensionable base actually charged (capped at the massimale when post-1995). */
  pensionableBase: number;
}

/**
 * Employee INPS (FPLD) on the RAL. The +1% IVS applies to the part
 * of the pensionable base above €56,224/yr. The massimale (€122,295)
 * caps the pensionable base for workers first insured after
 * 31 Dec 1995 only — pre-1996 workers have no massimale.
 */
export function inpsAnnual(args: { ral: number; variant?: ItInpsVariant; post1995?: boolean }): ItInpsResult {
  const ral = Math.max(0, args.ral);
  const rate = IT_INPS_RATES[args.variant ?? "standard"];
  const pensionableBase = args.post1995 === false ? ral : Math.min(ral, IT_INPS_MASSIMALE);
  const base = roundToCents(pensionableBase * rate);
  const ivsAdditional = roundToCents(Math.max(0, pensionableBase - IT_INPS_IVS_THRESHOLD) * IT_INPS_IVS_RATE);
  return { total: roundToCents(base + ivsAdditional), base, ivsAdditional, pensionableBase };
}

// ------------------------------------------------------------- Surtaxes ---

/** Marginal regional rate for an imponibile (the top band it falls in). Lazio's special whole-income rule is handled in lazioRegionalAnnual, not here. */
export function regionalMarginalRate(region: Exclude<ItRegion, "custom" | "lazio">, imponibile: number): number {
  const rates = IT_REGIONAL_RATES[region];
  const base = Math.max(0, imponibile);
  if (base <= IT_SURTAX_LIMIT_1) return rates[0];
  if (base <= IT_SURTAX_LIMIT_2) return rates[1];
  if (base <= IT_SURTAX_LIMIT_3) return rates[2];
  return rates[3];
}

/** Regional surcharge on an imponibile, banded by the IRPEF bands (€15k / €28k / €50k). No detrazioni of its own. Not due at all when the IRPEF netta of the year is zero. */
export function regionalSurchargeAnnual(args: {
  region: ItRegion;
  imponibile: number;
  irpefNetta: number;
  customRatePercent?: number;
}): number {
  if (args.irpefNetta <= 0) return 0;
  const base = Math.max(0, args.imponibile);
  if (base <= 0) return 0;
  if (args.region === "lazio") return lazioRegionalAnnual({ imponibile: base });
  if (args.region === "custom") {
    const rate = (args.customRatePercent ?? 0) / 100;
    return roundToCents(base * rate);
  }
  const rates = IT_REGIONAL_RATES[args.region];
  const band1 = roundToCents(Math.min(base, IT_SURTAX_LIMIT_1) * rates[0]);
  const band2 = roundToCents(Math.max(0, Math.min(base, IT_SURTAX_LIMIT_2) - IT_SURTAX_LIMIT_1) * rates[1]);
  const band3 = roundToCents(Math.max(0, Math.min(base, IT_SURTAX_LIMIT_3) - IT_SURTAX_LIMIT_2) * rates[2]);
  const band4 = roundToCents(Math.max(0, base - IT_SURTAX_LIMIT_3) * rates[3]);
  return roundToCents(band1 + band2 + band3 + band4);
}

/**
 * Lazio regional surcharge (L.R. 20/2025, MEF 22-GEN-26) — a CLIFF,
 * not a marginal scale. Imponibile up to €28,000: 1.73% on the WHOLE
 * income. Above €28,000: the ordinary scale (1.73% to €15,000,
 * 3.33% above) from the first euro — at €28,000 the surcharge is
 * €484.40; at €28,001 it is €692.43, softened by a €60 detrazione
 * for imponibile €28,001–€30,000 (€632.43). One euro of extra
 * income can cost €148.03 of extra surcharge.
 */
export function lazioRegionalAnnual(args: { imponibile: number }): number {
  const base = Math.max(0, args.imponibile);
  if (base <= IT_SURTAX_LIMIT_2) return roundToCents(base * 0.0173);
  const ordinary = roundToCents(IT_SURTAX_LIMIT_1 * 0.0173 + (base - IT_SURTAX_LIMIT_1) * 0.0333);
  const detrazione = base > IT_SURTAX_LIMIT_2 && base <= 30000 ? 60 : 0;
  return roundToCents(ordinary - detrazione);
}

/**
 * Municipal surcharge on an imponibile. Milano: 0.8% flat, exempt
 * when imponibile ≤ €23,000 — a CLIFF: above the threshold the 0.8%
 * applies to the WHOLE imponibile, not just the part above it.
 * Custom: the rate you enter (and an exemption threshold, if your
 * comune has one). Not due at all when the IRPEF netta is zero.
 */
export function municipalSurchargeAnnual(args: {
  municipality: ItMunicipality;
  imponibile: number;
  irpefNetta: number;
  customRatePercent?: number;
  customExemption?: number;
}): number {
  if (args.irpefNetta <= 0) return 0;
  const base = Math.max(0, args.imponibile);
  if (base <= 0) return 0;
  if (args.municipality === "none") return 0;
  if (args.municipality === "milano") {
    if (base <= IT_MILANO_COMUNALE_EXEMPTION) return 0;
    return roundToCents(base * IT_MILANO_COMUNALE_RATE);
  }
  const exemption = args.customExemption ?? 0;
  if (base <= exemption) return 0;
  return roundToCents(base * ((args.customRatePercent ?? 0) / 100));
}

// ------------------------------------------------------------------ TFR ---

/** TFR accrued for the year: ≈ 6.91% of gross (RAL ÷ 13.5, less the 0.50% INPS fund contribution). Accrued, NOT paid monthly — an info line only. */
export function tfrAccruedAnnual(ral: number): number {
  return roundToCents(Math.max(0, ral) * IT_TFR_RATE);
}

// ------------------------------------------------------------- Overtime ---

export interface ItOvertimeInput {
  /** Gross hourly rate (€), ordinary hours. */
  hourlyRate: number;
  /** Overtime hours per week. */
  overtimeHoursWeekly: number;
  /** Multiplier from the CCNL — default 1.0 (no premium). There is no statutory premium in Italy. */
  multiplier?: number;
}

export interface ItOvertimeResult {
  /** Overtime pay for the year (52 weeks) at the CCNL multiplier. */
  overtimePayAnnual: number;
  /** Amount above the ordinary rate (the premium) for the year. */
  overtimePremiumAnnual: number;
  /** Overtime hours for the year. */
  overtimeHoursAnnual: number;
}

/**
 * Italian overtime pay. There is NO statutory premium — the
 * multiplier comes from the CCNL (typical: 25% first hour / 35%
 * after, 50% festive/night — varies by sector). Default 1.0: the
 * hour is paid at the ordinary rate. D.Lgs. 66/2003 caps the week
 * at 40 h normal, 48 h average incl. overtime, 250 h/yr if the
 * CCNL is silent. Overtime pay is ordinary taxable income here —
 * the 15% substitute tax on night/holiday supplements was not
 * verified for scope and is NOT applied.
 */
export function overtimePayIT(input: ItOvertimeInput): ItOvertimeResult {
  if (input.hourlyRate < 0 || input.overtimeHoursWeekly < 0) {
    throw new Error("Hourly rate and overtime hours must be non-negative.");
  }
  const multiplier = input.multiplier ?? 1;
  if (multiplier < 1) {
    throw new Error("The overtime multiplier cannot be below 1.0 — an overtime hour is paid at least at the ordinary rate.");
  }
  const hoursAnnual = input.overtimeHoursWeekly * 52;
  const overtimePayAnnual = roundToCents(input.hourlyRate * multiplier * hoursAnnual);
  return {
    overtimePayAnnual,
    overtimePremiumAnnual: roundToCents(input.hourlyRate * (multiplier - 1) * hoursAnnual),
    overtimeHoursAnnual: hoursAnnual,
  };
}
