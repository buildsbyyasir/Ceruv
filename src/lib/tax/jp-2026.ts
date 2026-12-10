/**
 * Japan payroll tax rules — calendar year 2026 (Reiwa 8).
 *
 * RE-VERIFIED IN THIS BUILD, 2026-12-10 (the research file flagged
 * its figures OFFICIAL-QUOTED — the NTA Tax Answer pages themselves
 * were NOT fetched in that pass):
 *  - National income tax rates + quick-calculation deductions and the
 *    2.1% reconstruction surtax — read DIRECTLY on NTA Tax Answer
 *    No.2260 (law as of 1 Apr 2026):
 *    https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm
 *    5% to ¥1,949,000 / 10% to ¥3,299,000 (−¥97,500) / 20% to
 *    ¥6,949,000 (−¥427,500) / 23% to ¥8,999,000 (−¥636,000) / 33%
 *    to ¥17,999,000 (−¥1,536,000) / 40% to ¥39,999,000 (−¥2,796,000)
 *    / 45% above (−¥4,796,000). Taxable income is rounded DOWN to
 *    the nearest ¥1,000. NTA's own example: taxable ¥7,000,000 ×
 *    23% − ¥636,000 = ¥974,000; surtax ¥974,000 × 2.1% = ¥20,454.
 *    The same page states the surtax is 2.1% of the base income tax
 *    through 2037, and that from 2027 a defence special income tax
 *    (1%) + reconstruction surtax (1.1%) apply instead — the
 *    combined rate stays 2.1%, so 2026 is unaffected.
 *  - Employment income deduction (kyūyo shotoku kōjo) 2026 — the
 *    NTA Tax Answer No.1410 page itself did NOT load in this build
 *    (upstream fetch failure), so the table below is verified
 *    against NTA's own "令和8年4月 源泉所得税の改正のあらまし"
 *    (Outline of the April 2026 withholding-tax amendments) as
 *    reproduced by Yayoi (citing No.1410) and by the Shinano Town
 *    resident-tax notice (citing the same NTA outline), both
 *    checked 2026-12-10:
 *    https://www.yayoi-kk.co.jp/kyuyo/oyakudachi/kyuyoshotokukojo/
 *    https://www.town.shinano.lg.jp/docs/13462030.html
 *    Salary ≤ ¥2,200,000 → ¥740,000; ¥2,200,001–3,600,000 → 30% +
 *    ¥80,000; 3,600,001–6,600,000 → 20% + ¥440,000; 6,600,001–
 *    8,500,000 → 10% + ¥1,100,000; above ¥8,500,000 → ¥1,950,000
 *    (cap). The minimum rose from ¥650,000 (2025) to ¥740,000 for
 *    2026–27 only — a time-limited measure (base ¥690,000 + ¥50,000
 *    add-on); it returns to ¥690,000 from 2028 as the law stands.
 *    The change applies to the whole of 2026 income but is settled
 *    at the December year-end adjustment (nenmatsu chōsei) — Jan–Nov
 *    withholding used the old figures.
 *  - Basic deduction (kiso kōjo) 2026 — the NTA Tax Answer No.1199
 *    page itself did NOT load in this build (same upstream failure),
 *    so the table below is verified against NTA's amendment outline
 *    as reproduced by jibunshinkoku (citing No.1199) and by the
 *    Kyodo PR Wire / Shiojuku piece citing NTA's "令和8年度税制改正
 *    による所得税の基礎控除の引上げ等について" and the NTA
 *    "令和8年分 年末調整のしかた", both checked 2026-12-10:
 *    https://jibunshinkoku.com/tools/basic-deduction
 *    https://kyodonewsprwire.jp/corp/shioj/12728/
 *    Total income ≤ ¥4,890,000 → ¥1,040,000; ≤ ¥6,550,000 →
 *    ¥670,000; ≤ ¥23,500,000 → ¥620,000; ≤ ¥24,000,000 →
 *    ¥480,000; ≤ ¥24,500,000 → ¥320,000; ≤ ¥25,000,000 →
 *    ¥160,000; above ¥25,000,000 → ¥0. The ¥1,040,000 / ¥670,000
 *    figures are the statutory base (¥620,000) plus a resident-only
 *    special add-on (¥420,000 / ¥50,000) that applies to 2026 and
 *    2027 only. In force 1 Dec 2026, applies to the whole of 2026
 *    income; Jan–Nov withholding used a ¥580,000 basic deduction
 *    and the difference is settled at the December year-end
 *    adjustment. Salary-only no-tax threshold 2026: ¥740,000 +
 *    ¥1,040,000 = ¥1,780,000 (before the social-insurance
 *    deduction); 2028: ¥1,680,000.
 *  - Non-residents: flat 20.42% withholding on salary (20% + the
 *    2.1% surtax) — OFFICIAL-DIRECT, NTA Tax Answer No.12006, read
 *    2026-12-07 in the research pass:
 *    https://www.nta.go.jp/english/taxes/individual/12006.htm
 *  - Resident tax (jūminzei): flat 10% (prefectural 4% + municipal
 *    6%; local governments may vary slightly) on the PRIOR year's
 *    taxable base + per-capita levy ≈ ¥5,000/year (incl. ¥1,000
 *    forest environment tax). Own basic deduction ¥430,000 (total
 *    income ≤ ¥24,000,000; ¥290,000 to ¥24,500,000; ¥150,000 to
 *    ¥25,000,000; ¥0 above — Hiroshima Prefecture's resident-tax
 *    page, checked 2026-12-10). The adjustment deduction
 *    (chōsei kōjo) is 5% of the FIXED statutory difference between
 *    the income-tax and resident-tax personal deductions — for the
 *    basic deduction that difference is frozen at ¥50,000 (the
 *    pre-2007-reform ¥380,000 vs ¥330,000), NOT the actual 2026
 *    difference of ¥610,000 (¥1,040,000 − ¥430,000). The city
 *    pages state this explicitly ("表の金額は調整控除を算出する
 *    ための金額であり、実際の所得税と市・県民税の控除の差額と
 *    異なります" — Utsunomiya City). Formula: base ≤ ¥2,000,000 →
 *    5% of min(¥50,000, base); base > ¥2,000,000 → 5% of (¥50,000
 *    − (base − ¥2,000,000)), floored at ¥2,500; no adjustment when
 *    total income exceeds ¥25,000,000. For a single person with no
 *    dependents that gives ¥2,500 at almost any salary — which is
 *    why the research worked examples' ¥2,500 figure is CORRECT,
 *    not merely simplified: it is the statutory formula, and this
 *    engine implements it rather than the ¥2,500 flat figure.
 *    Sources: Utsunomiya City (adjustment-credit page) and Niigata
 *    City (tax-credit calculation page), checked 2026-12-10:
 *    https://www.city.utsunomiya.lg.jp/kurashi/zeikin/shinzei/1003626.html
 *    https://www.city.niigata.lg.jp/kurashi/zei/siraberu/kojin/zeigakukoujo_keisan.html
 *    Payable June (following year) – May, withheld monthly by the
 *    employer. A first-year employee pays NO resident tax in year 1.
 *  - Social insurance (shakai hoken), employee share, FY2026 —
 *    corroborated 2026-12-10 against the official tables as
 *    published: Kyōkai Kenpo FY2026 prefectural rates (Tokyo
 *    9.85% total from Mar 2026; range Niigata 9.21% – Saga 10.55%)
 *    on the Kyōkai Kenpo site, the child & childcare support levy
 *    0.23% total from Apr 2026 (Children and Families Agency),
 *    care insurance 1.62% total (ages 40–64), employees' pension
 *    18.3% total (fixed since Sep 2017), and the MHLW FY2026
 *    employment-insurance rates (general business: employee 0.5%,
 *    employer 0.85%, total 1.35%, from 1 Apr 2026):
 *    https://www.kyoukaikenpo.or.jp/about/business/insurance_rate/rate_prefectures/r08/
 *    https://www.mhlw.go.jp/content/001692566.pdf
 *    Employee total, Tokyo, under 40: 14.69% of pay (health 4.925%
 *    + child levy 0.115% + pension 9.15% + employment 0.5%).
 *    Ages 40–64: +0.81% = 15.50%. Employer-only: child-rearing
 *    contribution 0.36% and workers' accident compensation
 *    (0.25%–8.8% by industry). National Pension (self-employed,
 *    not employees): flat ¥17,920/month, FY2026 — never mixed in.
 *    IMPORTANT: premiums are charged on STANDARD MONTHLY
 *    REMUNERATION (hyōjun hōshū getsugaku, graded bands), NOT
 *    exact pay. This engine approximates SMR by the actual monthly
 *    pay and says so on every result; it does NOT implement the
 *    grade table. Caps applied: pension SMR ¥650,000/month, health
 *    SMR ¥1,390,000/month, bonus health cap ¥5,730,000 cumulative
 *    per Apr–Mar year, bonus pension cap ¥1,500,000 per payment.
 *    Employment insurance is charged on TOTAL wages (salary +
 *    bonus + overtime), no cap — and its FY2026 rate (0.5%) applies
 *    from 1 Apr 2026; Jan–Mar 2026 was 0.55%, so the blended
 *    calendar-2026 rate would be 0.5125%. The engine uses 0.5%
 *    flat (as the research worked examples do) and warns about the
 *    Jan–Mar difference.
 *  - Overtime (Labour Standards Act): 8 h/day, 40 h/week; work
 *    beyond statutory hours / on rest days is prohibited UNLESS a
 *    written Article 36 (36-kyōtei) agreement is filed. Caps:
 *    45 h/month, 360 h/year (42/320 under a >3-month variable-
 *    hours system); special clause: 720 h/year, >45 h in ≤6
 *    months/year, OT + rest-day work <100 h in any single month,
 *    average ≤80 h/month over any 2–6 month span. Premiums
 *    (minimum, on the normal hourly wage): OT +25% (125%); OT
 *    beyond 60 h/month +50% (150%); statutory rest-day work +35%
 *    (135%); night work 22:00–05:00 +25% (stacks: OT at night
 *    150%). Managerial/supervisory staff are narrowly exempt from
 *    the hours limits.
 *
 * The calculation runs in this order, and every step is kept
 * separate — never collapse them:
 *   (1) Gross salary (entered) + bonus (shōyo, optional) +
 *       overtime pay (banded premiums above).
 *   (2) Social insurance, employee share (Tokyo Kyōkai Kenpo
 *       default; 5 verified prefectures + a custom health rate).
 *       SI premiums are deductible in full from BOTH national
 *       income tax and resident tax.
 *   (3) National income tax (residents): employment income =
 *       gross − employment income deduction; taxable = employment
 *       income − SI − basic deduction, rounded DOWN to the nearest
 *       ¥1,000; tax by the NTA quick-calculation table; +2.1%
 *       reconstruction surtax. This is the ANNUAL liability,
 *       settled at the December year-end adjustment (nenmatsu
 *       chōsei) — monthly withholding uses the NTA withholding
 *       tables and is NOT the same figure.
 *       Non-residents: flat 20.42% of gross, no deductions.
 *   (4) Resident tax (residents, steady state): base = employment
 *       income − SI − ¥430,000 resident basic deduction, rounded
 *       DOWN to the nearest ¥1,000; 10% − adjustment deduction
 *       (formula above) + ¥5,000 per-capita. Charged on the PRIOR
 *       year's income, payable June–May — the figure shown is what
 *       this year's income will produce next year (as if last
 *       year's income were the same). First-year employees pay ¥0.
 *   (5) Take-home (tedori) = gross − SI − national tax − resident
 *       tax.
 *
 * Dataset version: jp-2026.1
 * Sources:
 *  - NTA Tax Answer No.2260 — income tax rates, quick-calculation table, 2.1% reconstruction surtax (law as of 1 Apr 2026) — read directly 2026-12-10 —
 *    https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm
 *  - NTA Tax Answer No.1410 — employment income deduction 2026 (minimum ¥740,000 for 2026–27) — page did not load in this build; verified against NTA's "令和8年4月 源泉所得税の改正のあらまし" as reproduced by Yayoi (citing No.1410) and the Shinano Town notice, checked 2026-12-10 —
 *    https://www.yayoi-kk.co.jp/kyuyo/oyakudachi/kyuyoshotokukojo/
 *  - NTA Tax Answer No.1199 — basic deduction 2026 (¥1,040,000 at total income ≤ ¥4,890,000; ¥670,000 to ¥6,550,000; ¥620,000 to ¥23,500,000; in force 1 Dec 2026) — page did not load in this build; verified against NTA's amendment outline as reproduced by jibunshinkoku (citing No.1199) and the Kyodo PR Wire / Shiojuku piece citing NTA, checked 2026-12-10 —
 *    https://jibunshinkoku.com/tools/basic-deduction
 *  - NTA Tax Answer No.12006 — non-resident salary withholding, flat 20.42% — OFFICIAL-DIRECT, read 2026-12-07 in the research pass —
 *    https://www.nta.go.jp/english/taxes/individual/12006.htm
 *  - Kyōkai Kenpo — FY2026 (Reiwa 8) prefectural health insurance rates (Tokyo 9.85% total from Mar 2026; range Niigata 9.21% – Saga 10.55%) and the child & childcare support levy 0.23% total from Apr 2026 — official rate tables as published, checked 2026-12-10 —
 *    https://www.kyoukaikenpo.or.jp/about/business/insurance_rate/rate_prefectures/r08/
 *  - MHLW — FY2026 employment insurance rates (general business: employee 0.5%, employer 0.85%, total 1.35%, from 1 Apr 2026) — official notice as published, checked 2026-12-10 —
 *    https://www.mhlw.go.jp/content/001692566.pdf
 *  - Resident tax adjustment deduction (chōsei kōjo): the ¥50,000 fixed statutory basic-deduction difference, the two cases either side of ¥2,000,000 and the ¥2,500 floor — Utsunomiya City and Niigata City tax-credit pages, checked 2026-12-10 —
 *    https://www.city.utsunomiya.lg.jp/kurashi/zeikin/shinzei/1003626.html
 *  - Resident tax basics (flat 10%, per-capita ≈ ¥5,000 incl. ¥1,000 forest environment tax, prior-year income, June–May) — YenTake guide to the Ministry of Internal Affairs and Communications resident-tax pages, figures for 2026 income, checked 2026-12-10 —
 *    https://yentake.tekiba.app/guide/japan-resident-tax-10-percent-how-it-is-calculated/
 *
 * CONSTRAINTS — do not ship past these:
 *  - The NTA Tax Answer No.1410 (employment income deduction) and
 *    No.1199 (basic deduction) pages themselves did NOT load in
 *    this build — the tables are verified against NTA's own
 *    amendment outline as reproduced by the sources above, and are
 *    flagged here. Re-read the two NTA pages directly before a
 *    future audit.
 *  - Social insurance is approximated on ACTUAL pay, not on the
 *    standard monthly remuneration (SMR) grades — the grade table
 *    is not implemented. A payslip's premiums are computed on the
 *    SMR grade, so small differences (up to a few thousand yen a
 *    year) are expected; the engine says so on every result.
 *  - Employment insurance uses 0.5% flat for calendar 2026; Jan–
 *    Mar 2026 was 0.55% (blended 0.5125%). The difference is at
 *    most ¥625 on a ¥5,000,000 salary — warned, not blended.
 *  - Only FIVE prefectures have verified Kyōkai Kenpo health rates
 *    (Tokyo 9.85%, Osaka 10.13%, Hokkaido 10.28%, Niigata 9.21%,
 *    Saga 10.55%). Every other prefecture uses the custom-rate
 *    input — never apply one prefecture's rate to another.
 *    Health insurance unions (kenpo kumiai) and mutual aid
 *    associations (kyōsai kumiai) set their own rates — not
 *    modelled; the engine is Kyōkai Kenpo only.
 *  - Single, no dependents, salary income only. Spouse deduction,
 *    dependent deductions (general / specific / elderly), single-
 *    parent deduction, disability deduction, life/medical insurance
 *    deductions, housing-loan deduction, furusato nōzei and iDeCo
 *    are NOT modelled — a married employee or a parent will owe
 *    less tax than this calculator shows.
 *  - The income amount adjustment deduction (shotoku kingaku
 *    chōsei kōjo, up to ¥150,000 for salary over ¥8,500,000 with
 *    a dependent under 23 or a special disabled dependent) is NOT
 *    modelled.
 *  - Monthly withholding is NOT modelled: national tax is shown as
 *    the annual liability, settled at the December year-end
 *    adjustment (nenmatsu chōsei). Jan–Nov 2026 withholding used
 *    the OLD basic deduction (¥580,000) and employment deduction
 *    minimum (¥650,000); the difference comes back in December.
 *    Bonus withholding (table method) is not modelled either.
 *  - Resident tax is computed on THIS year's income as if it were
 *    last year's — the actual bill next June–May is on last year's
 *    income. The per-capita levy is ¥5,000 standard but varies
 *    slightly by municipality. A payment made 4+ times a year is
 *    not a bonus for SI purposes — not modelled.
 *  - Employees aged 70+ do not pay employees' pension (they are
 *    outside the scheme) and employees 65+ do not pay care
 *    insurance from salary (Category 1, paid separately) — the
 *    engine charges pension only under 70 and care only at 40–64,
 *    and warns at those ages.
 *  - Non-residents: flat 20.42% withholding on salary, no
 *    deductions, no resident tax. SI still applies when enrolled.
 *    Employees covered by a social-security totalization agreement
 *    may be exempt from Japanese SI — not modelled.
 *  - 2027: defence special income tax 1% + reconstruction surtax
 *    1.1% = the same 2.1% combined, so 2026 is unaffected — noted,
 *    not a separate mode. From 2028 the basic deduction falls back
 *    to ¥620,000 and the employment deduction minimum to ¥690,000
 *    as the law stands — no 2028 mode.
 *  - INDIA AND JAPAN ARE SEPARATE ADAPTERS. Nothing in this file
 *    applies to India.
 */

export const JP_2026_DATASET_VERSION = "jp-2026.1";
/** Calendar year 2026 (Reiwa 8). */
export const JP_2026_TAX_YEAR = 2026;
export const JP_2026_VERIFIED_AT = "2026-12-10";

/** Yen has no cents — round to the nearest whole yen (half up). */
export function roundToYen(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value + 1e-9);
}

/** Round DOWN to the nearest ¥1,000 (NTA: taxable income is the amount after cutting off amounts under ¥1,000). */
export function floorToThousand(value: number): number {
  return Math.max(0, Math.floor(value / 1000) * 1000);
}

// ------------------------------------------------- national income tax ---

/** NTA Tax Answer No.2260 quick-calculation table (law as of 1 Apr 2026). Limits are the tops of the bands on TAXABLE income. */
export const JP_TAX_LIMITS = [1949000, 3299000, 6949000, 8999000, 17999000, 39999000];
export const JP_TAX_RATES = [0.05, 0.1, 0.2, 0.23, 0.33, 0.4, 0.45];
export const JP_TAX_QUICK_DEDUCTIONS = [0, 97500, 427500, 636000, 1536000, 2796000, 4796000];

/** Reconstruction surtax: 2.1% of the base income tax, through 2037. */
export const JP_RECONSTRUCTION_SURTAX_RATE = 0.021;
/** Non-resident flat withholding on salary: 20% + the 2.1% surtax (NTA No.12006). */
export const JP_NONRESIDENT_RATE = 0.2042;

// ----------------------------------------- employment income deduction ---

/** Employment income deduction (kyūyo shotoku kōjo), 2026–27. Minimum ¥740,000 (time-limited; base ¥690,000 + ¥50,000 add-on). */
export function employmentIncomeDeductionAnnual(gross: number): number {
  const g = Math.max(0, gross);
  if (g <= 2200000) return 740000;
  if (g <= 3600000) return roundToYen(g * 0.3 + 80000);
  if (g <= 6600000) return roundToYen(g * 0.2 + 440000);
  if (g <= 8500000) return roundToYen(g * 0.1 + 1100000);
  return 1950000;
}

// ------------------------------------------------------- basic deduction ---

/**
 * Basic deduction (kiso kōjo), 2026–27, by TOTAL income (here: the
 * employment income, salary-only assumption). The ¥1,040,000 /
 * ¥670,000 figures are the statutory base (¥620,000) plus a
 * RESIDENT-only special add-on (¥420,000 / ¥50,000) that applies to
 * 2026 and 2027 only. Non-residents get the base only (max
 * ¥620,000). In force 1 Dec 2026, applies to the whole of 2026
 * income; settled at the December year-end adjustment.
 */
export function basicDeductionAnnual(totalIncome: number, resident = true): number {
  const t = Math.max(0, totalIncome);
  if (t > 25000000) return 0;
  if (t > 24500000) return 160000;
  if (t > 24000000) return 320000;
  if (t > 23500000) return 480000;
  if (!resident) return 620000;
  if (t > 6550000) return 620000;
  if (t > 4890000) return 670000;
  return 1040000;
}

// ------------------------------------------------------- income tax (JP) ---

export interface JpIncomeTaxResult {
  /** Gross salary + bonus + overtime pay. */
  grossAnnual: number;
  /** Employment income deduction (kyūyo shotoku kōjo). */
  employmentIncomeDeduction: number;
  /** Employment income (gross − employment income deduction) = total income for the basic deduction. */
  employmentIncome: number;
  /** Basic deduction (kiso kōjo) by total income. */
  basicDeduction: number;
  /** Social-insurance premiums paid (deductible in full). */
  socialInsurance: number;
  /** Taxable income, rounded DOWN to the nearest ¥1,000. */
  taxableIncome: number;
  /** Income tax before the surtax (NTA quick-calculation table). */
  tax: number;
  /** Reconstruction surtax: 2.1% of the tax. */
  surtax: number;
  /** Total national income tax for the year. */
  totalTax: number;
  /** Marginal rate at the taxable income (bracket rate, before the surtax). */
  marginal: number;
}

function jpBracketAt(taxable: number): { rate: number; quickDeduction: number } {
  for (let i = 0; i < JP_TAX_RATES.length; i++) {
    const upper = i < JP_TAX_LIMITS.length ? JP_TAX_LIMITS[i] : Infinity;
    if (taxable <= upper) return { rate: JP_TAX_RATES[i], quickDeduction: JP_TAX_QUICK_DEDUCTIONS[i] };
  }
  return { rate: JP_TAX_RATES[JP_TAX_RATES.length - 1], quickDeduction: JP_TAX_QUICK_DEDUCTIONS[JP_TAX_QUICK_DEDUCTIONS.length - 1] };
}

/**
 * National income tax for a resident: employment income − SI −
 * basic deduction, taxable rounded DOWN to the nearest ¥1,000,
 * tax by the NTA quick-calculation table, +2.1% reconstruction
 * surtax. This is the ANNUAL liability — monthly withholding uses
 * the NTA withholding tables and is reconciled at the December
 * year-end adjustment (nenmatsu chōsei).
 */
export function incomeTaxAnnualJP(args: {
  gross: number;
  siAnnual: number;
  resident?: boolean;
}): JpIncomeTaxResult {
  const resident = args.resident ?? true;
  const gross = Math.max(0, args.gross);
  const si = Math.max(0, args.siAnnual);
  const employmentIncomeDeduction = employmentIncomeDeductionAnnual(gross);
  const employmentIncome = Math.max(0, roundToYen(gross - employmentIncomeDeduction));
  const basicDeduction = basicDeductionAnnual(employmentIncome, resident);
  const taxableIncome = floorToThousand(employmentIncome - si - basicDeduction);
  const { rate, quickDeduction } = jpBracketAt(taxableIncome);
  const tax = roundToYen(Math.max(0, taxableIncome * rate - quickDeduction));
  const surtax = roundToYen(tax * JP_RECONSTRUCTION_SURTAX_RATE);
  return {
    grossAnnual: gross,
    employmentIncomeDeduction,
    employmentIncome,
    basicDeduction,
    socialInsurance: si,
    taxableIncome,
    tax,
    surtax,
    totalTax: roundToYen(tax + surtax),
    marginal: rate,
  };
}

/** Non-resident salary tax: flat 20.42% of gross, no deductions (NTA No.12006). Generally final — no return is filed. */
export function nonResidentTaxAnnualJP(gross: number): number {
  return roundToYen(Math.max(0, gross) * JP_NONRESIDENT_RATE);
}

// ---------------------------------------------------------- resident tax ---

/** Resident tax (jūminzei): flat 10% (prefectural 4% + municipal 6%) + per-capita ≈ ¥5,000/year (incl. ¥1,000 forest environment tax). */
export const JP_RESIDENT_TAX_RATE = 0.1;
export const JP_RESIDENT_PER_CAPITA = 5000;
/** Resident-tax basic deduction by total income: ¥430,000 to ¥24,000,000; ¥290,000 to ¥24,500,000; ¥150,000 to ¥25,000,000; ¥0 above. */
export function residentBasicDeductionAnnual(totalIncome: number): number {
  const t = Math.max(0, totalIncome);
  if (t > 25000000) return 0;
  if (t > 24500000) return 150000;
  if (t > 24000000) return 290000;
  return 430000;
}

/**
 * Adjustment deduction (chōsei kōjo). The difference between the
 * income-tax and resident-tax personal deductions is FIXED by the
 * statutory table — for the basic deduction it is ¥50,000 (the
 * pre-2007-reform ¥380,000 vs ¥330,000), NOT the actual 2026
 * difference of ¥610,000 (¥1,040,000 − ¥430,000). The city pages
 * state this explicitly. Single, no dependents: the difference
 * total is ¥50,000.
 *   base ≤ ¥2,000,000 → 5% of min(¥50,000, base)
 *   base > ¥2,000,000 → 5% of (¥50,000 − (base − ¥2,000,000)), floored at ¥2,500
 *   total income > ¥25,000,000 → ¥0
 */
export function adjustmentDeductionAnnual(base: number, totalIncome: number): number {
  if (totalIncome > 25000000) return 0;
  const difference = 50000;
  if (base <= 2000000) return roundToYen(Math.min(difference, base) * 0.05);
  return Math.max(2500, roundToYen((difference - (base - 2000000)) * 0.05));
}

export interface JpResidentTaxResult {
  /** Resident-tax taxable base (employment income − SI − ¥430,000 resident basic deduction), rounded DOWN to the nearest ¥1,000. */
  base: number;
  /** Income portion: 10% of the base. */
  incomePortion: number;
  /** Adjustment deduction (chōsei kōjo). */
  adjustment: number;
  /** Per-capita levy (≈ ¥5,000 standard; varies slightly by municipality). */
  perCapita: number;
  /** Total resident tax for the year. */
  total: number;
  /** True when this is a first-year employee (no resident tax in year 1). */
  firstYear: boolean;
}

/**
 * Resident tax on the PRIOR year's income, payable June–May and
 * withheld monthly by the employer. The engine computes it on THIS
 * year's income as if it were last year's — the actual bill next
 * June–May is on last year's income. A first-year employee pays ¥0.
 */
export function residentTaxAnnualJP(args: {
  employmentIncome: number;
  siAnnual: number;
  totalIncome: number;
  firstYear?: boolean;
}): JpResidentTaxResult {
  const firstYear = args.firstYear ?? false;
  if (firstYear) {
    return { base: 0, incomePortion: 0, adjustment: 0, perCapita: 0, total: 0, firstYear: true };
  }
  const residentBasic = residentBasicDeductionAnnual(args.totalIncome);
  const base = floorToThousand(args.employmentIncome - args.siAnnual - residentBasic);
  const incomePortion = roundToYen(base * JP_RESIDENT_TAX_RATE);
  const adjustment = adjustmentDeductionAnnual(base, args.totalIncome);
  const perCapita = JP_RESIDENT_PER_CAPITA;
  return {
    base,
    incomePortion,
    adjustment,
    perCapita,
    total: roundToYen(Math.max(0, incomePortion - adjustment + perCapita)),
    firstYear: false,
  };
}

// ------------------------------------------------------- social insurance ---

/** Kyōkai Kenpo health insurance: total rate (employee pays half). Prefectures whose FY2026 rates were verified. */
export const JP_HEALTH_RATES: Record<string, number> = {
  tokyo: 0.0985,
  osaka: 0.1013,
  hokkaido: 0.1028,
  niigata: 0.0921,
  saga: 0.1055,
};
export type JpPrefecture = "tokyo" | "osaka" | "hokkaido" | "niigata" | "saga" | "other";

export const JP_PREFECTURE_LABELS: Record<JpPrefecture, string> = {
  tokyo: "Tokyo — 9.85%",
  osaka: "Osaka — 10.13%",
  hokkaido: "Hokkaidō — 10.28%",
  niigata: "Niigata — 9.21% (lowest)",
  saga: "Saga — 10.55% (highest)",
  other: "Other prefecture — enter your Kyōkai Kenpo rate",
};

/** Employees' pension: 18.3% total (fixed since Sep 2017), employee 9.15%. */
export const JP_PENSION_RATE_EMPLOYEE = 0.0915;
/** Child & childcare support levy: 0.23% total from Apr 2026, employee 0.115%. */
export const JP_CHILD_LEVY_RATE_EMPLOYEE = 0.00115;
/** Long-term care insurance: 1.62% total, employee 0.81% — ages 40–64 only. */
export const JP_CARE_RATE_EMPLOYEE = 0.0081;
/** Employment insurance, general business, FY2026 (from 1 Apr 2026): employee 0.5%, employer 0.85%. */
export const JP_EI_RATE_EMPLOYEE = 0.005;
export const JP_EI_RATE_EMPLOYER = 0.0085;
/** Employer-only child-rearing contribution: 0.36% of total wages. */
export const JP_CHILD_REARING_RATE_EMPLOYER = 0.0036;
/** Standard monthly remuneration caps: pension ¥650,000/month, health ¥1,390,000/month. */
export const JP_SMR_CAP_PENSION_MONTHLY = 650000;
export const JP_SMR_CAP_HEALTH_MONTHLY = 1390000;
/** Bonus caps: health ¥5,730,000 cumulative per Apr–Mar year; pension ¥1,500,000 per payment. */
export const JP_BONUS_HEALTH_CAP_ANNUAL = 5730000;
export const JP_BONUS_PENSION_CAP_PER_PAYMENT = 1500000;

export interface JpSocialInsuranceResult {
  /** Monthly salary the premiums were computed on (excluding bonus). */
  monthlySalary: number;
  /** Health insurance (kenkō hoken), employee share, for the year (salary + bonus). */
  healthAnnual: number;
  /** Child & childcare support levy, employee share, for the year (salary + bonus). */
  childLevyAnnual: number;
  /** Long-term care insurance (kaigo hoken), employee share, for the year — ¥0 under 40 and at 65+. */
  careAnnual: number;
  /** Employees' pension (kōsei nenkin), employee share, for the year (salary + bonus, capped). */
  pensionAnnual: number;
  /** Employment insurance (koyō hoken), employee share, for the year (0.5% of total wages incl. bonus + overtime). */
  employmentAnnual: number;
  /** Total employee social insurance for the year. */
  totalAnnual: number;
  /** Employer social insurance for the year (info only — paid on top of pay): health + child levy + care + pension + EI 0.85% + child-rearing contribution 0.36%. */
  employerAnnual: number;
  /** Employer child-rearing contribution for the year (0.36% of total wages, employer only). */
  employerChildRearingAnnual: number;
  /** Whether the pension SMR cap (¥650,000/month) bound the salary. */
  pensionCapped: boolean;
  /** Whether the health SMR cap (¥1,390,000/month) bound the salary. */
  healthCapped: boolean;
  /** Whether the bonus pension cap (¥1,500,000/payment) bound the bonus. */
  bonusPensionCapped: boolean;
  /** Whether the bonus health cap (¥5,730,000/year) bound the bonus. */
  bonusHealthCapped: boolean;
}

/**
 * Employee social insurance (shakai hoken). Premiums are charged on
 * STANDARD MONTHLY REMUNERATION (graded bands), NOT exact pay —
 * this engine approximates SMR by the actual monthly pay and says
 * so on every result; it does NOT implement the grade table.
 * Health / child levy / care / pension are halved between employee
 * and employer; employment insurance is 0.5% employee / 0.85%
 * employer on total wages (no cap). Pension is charged only under
 * age 70; care only at ages 40–64 (65+ pay Category 1 care
 * insurance separately, not from salary).
 */
export function socialInsuranceAnnualJP(args: {
  monthlySalary: number;
  bonusAnnual?: number;
  bonusPayments?: number;
  age?: number;
  healthRateTotal?: number;
  eiWagesAnnual?: number;
}): JpSocialInsuranceResult {
  const monthlySalary = Math.max(0, args.monthlySalary);
  const bonusAnnual = Math.max(0, args.bonusAnnual ?? 0);
  const bonusPayments = Math.max(1, args.bonusPayments ?? 2);
  const age = args.age ?? 30;
  const healthRateTotal = args.healthRateTotal ?? JP_HEALTH_RATES.tokyo;
  const eiWagesAnnual = Math.max(0, args.eiWagesAnnual ?? monthlySalary * 12 + bonusAnnual);

  const healthBaseMonthly = Math.min(monthlySalary, JP_SMR_CAP_HEALTH_MONTHLY);
  const pensionBaseMonthly = Math.min(monthlySalary, JP_SMR_CAP_PENSION_MONTHLY);
  const healthCapped = monthlySalary > JP_SMR_CAP_HEALTH_MONTHLY;
  const pensionCapped = monthlySalary > JP_SMR_CAP_PENSION_MONTHLY;

  const bonusHealthBase = Math.min(bonusAnnual, JP_BONUS_HEALTH_CAP_ANNUAL);
  const bonusPensionBase = Math.min(bonusAnnual, JP_BONUS_PENSION_CAP_PER_PAYMENT * bonusPayments);
  const bonusHealthCapped = bonusAnnual > JP_BONUS_HEALTH_CAP_ANNUAL;
  const bonusPensionCapped = bonusAnnual > JP_BONUS_PENSION_CAP_PER_PAYMENT * bonusPayments;

  const healthAnnual = roundToYen((healthBaseMonthly * 12 + bonusHealthBase) * (healthRateTotal / 2));
  const childLevyAnnual = roundToYen((healthBaseMonthly * 12 + bonusHealthBase) * JP_CHILD_LEVY_RATE_EMPLOYEE);
  const careAnnual = age >= 40 && age < 65
    ? roundToYen((healthBaseMonthly * 12 + bonusHealthBase) * JP_CARE_RATE_EMPLOYEE)
    : 0;
  const pensionAnnual = age < 70
    ? roundToYen(pensionBaseMonthly * 12 * JP_PENSION_RATE_EMPLOYEE + bonusPensionBase * JP_PENSION_RATE_EMPLOYEE)
    : 0;
  const employmentAnnual = roundToYen(eiWagesAnnual * JP_EI_RATE_EMPLOYEE);

  const totalAnnual = roundToYen(healthAnnual + childLevyAnnual + careAnnual + pensionAnnual + employmentAnnual);

  // Employer: same health / child levy / care / pension as the
  // employee, EI 0.85% of total wages, child-rearing contribution
  // 0.36% of total wages (salary + bonus; overtime is in EI wages
  // but the child-rearing contribution is on standard remuneration
  // — the engine uses salary + bonus and says so).
  const employerHealth = roundToYen((healthBaseMonthly * 12 + bonusHealthBase) * (healthRateTotal / 2));
  const employerChildLevy = childLevyAnnual;
  const employerCare = careAnnual;
  const employerPension = pensionAnnual;
  const employerEi = roundToYen(eiWagesAnnual * JP_EI_RATE_EMPLOYER);
  const employerChildRearingAnnual = roundToYen((monthlySalary * 12 + bonusAnnual) * JP_CHILD_REARING_RATE_EMPLOYER);
  const employerAnnual = roundToYen(
    employerHealth + employerChildLevy + employerCare + employerPension + employerEi + employerChildRearingAnnual,
  );

  return {
    monthlySalary,
    healthAnnual,
    childLevyAnnual,
    careAnnual,
    pensionAnnual,
    employmentAnnual,
    totalAnnual,
    employerAnnual,
    employerChildRearingAnnual,
    pensionCapped,
    healthCapped,
    bonusPensionCapped,
    bonusHealthCapped,
  };
}

// ------------------------------------------------------------- overtime ---

export interface JpOvertimeInput {
  /** Normal gross hourly rate (¥). */
  hourlyRate: number;
  /** Overtime hours per month up to 60 h (premium +25%). */
  otHoursMonthly?: number;
  /** Overtime hours per month BEYOND 60 h (premium +50%). */
  otOver60HoursMonthly?: number;
  /** Statutory rest-day hours per month (premium +35%). */
  restDayHoursMonthly?: number;
  /** Night hours per month, 22:00–05:00 (premium +25%, stacks with overtime: OT at night = 150%). Enter night hours that are also overtime in BOTH the overtime bucket and this one. */
  nightHoursMonthly?: number;
}

export interface JpOvertimeResult {
  /** Overtime pay for the year (12 months) at the banded premiums. */
  overtimePayAnnual: number;
  /** Amount above the ordinary rate (the premium) for the year. */
  overtimePremiumAnnual: number;
  /** Overtime + rest-day hours for the year (night hours excluded — they are a premium on hours already counted, not extra hours). */
  overtimeHoursAnnual: number;
  /** Overtime + rest-day hours in a single month (the <100 h/month special-clause limit is tested on this). */
  otPlusRestMonthly: number;
  /** Overtime hours (excluding rest days) in a single month (the 45 h/month cap is tested on this). */
  otMonthly: number;
}

/**
 * Japanese overtime pay (Labour Standards Act). Premiums on the
 * normal hourly wage: OT +25% (125%); OT beyond 60 h/month +50%
 * (150%); statutory rest-day work +35% (135%); night work
 * 22:00–05:00 +25% (stacks — OT at night is 150%). OT beyond
 * statutory hours / on rest days requires a written Article 36
 * (36-kyōtei) agreement; caps: 45 h/month, 360 h/year (special
 * clause: 720 h/year, >45 h in ≤6 months/year, OT + rest-day work
 * <100 h in any single month, average ≤80 h/month over any 2–6
 * month span). The engine prices the hours entered and warns
 * about the caps — it does not refuse the calculation.
 */
export function overtimePayJP(input: JpOvertimeInput): JpOvertimeResult {
  const ot = Math.max(0, input.otHoursMonthly ?? 0);
  const over60 = Math.max(0, input.otOver60HoursMonthly ?? 0);
  const rest = Math.max(0, input.restDayHoursMonthly ?? 0);
  const night = Math.max(0, input.nightHoursMonthly ?? 0);
  if (input.hourlyRate < 0) {
    throw new Error("Hourly rate must be non-negative.");
  }
  const rate = input.hourlyRate;
  const monthlyPay = rate * (1.25 * ot + 1.5 * over60 + 1.35 * rest + 1.25 * night);
  const monthlyOrdinary = rate * (ot + over60 + rest + night);
  return {
    overtimePayAnnual: roundToYen(monthlyPay * 12),
    overtimePremiumAnnual: roundToYen((monthlyPay - monthlyOrdinary) * 12),
    overtimeHoursAnnual: roundToYen((ot + over60 + rest) * 12),
    otPlusRestMonthly: roundToYen(ot + over60 + rest),
    otMonthly: roundToYen(ot + over60),
  };
}

// -------------------------------------------------------------- sources ---

export const JP_2026_SOURCES: { label: string; url: string }[] = [
  { label: "NTA Tax Answer No.2260 — income tax rates, quick-calculation table, 2.1% reconstruction surtax (law as of 1 Apr 2026) — read directly 2026-12-10", url: "https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm" },
  { label: "NTA Tax Answer No.1410 — employment income deduction 2026 (minimum ¥740,000 for 2026–27) — page did not load in this build; verified against NTA's '令和8年4月 源泉所得税の改正のあらまし' as reproduced by Yayoi (citing No.1410) and the Shinano Town notice, checked 2026-12-10", url: "https://www.yayoi-kk.co.jp/kyuyo/oyakudachi/kyuyoshotokukojo/" },
  { label: "NTA Tax Answer No.1199 — basic deduction 2026 (¥1,040,000 at total income ≤ ¥4,890,000; ¥670,000 to ¥6,550,000; ¥620,000 to ¥23,500,000; in force 1 Dec 2026) — page did not load in this build; verified against NTA's amendment outline as reproduced by jibunshinkoku (citing No.1199) and the Kyodo PR Wire / Shiojuku piece citing NTA, checked 2026-12-10", url: "https://jibunshinkoku.com/tools/basic-deduction" },
  { label: "NTA Tax Answer No.12006 — non-resident salary withholding, flat 20.42% — OFFICIAL-DIRECT, read 2026-12-07 in the research pass", url: "https://www.nta.go.jp/english/taxes/individual/12006.htm" },
  { label: "Kyōkai Kenpo — FY2026 (Reiwa 8) prefectural health insurance rates (Tokyo 9.85% total from Mar 2026; range Niigata 9.21% – Saga 10.55%) and the child & childcare support levy 0.23% total from Apr 2026 — official rate tables as published, checked 2026-12-10", url: "https://www.kyoukaikenpo.or.jp/about/business/insurance_rate/rate_prefectures/r08/" },
  { label: "MHLW — FY2026 employment insurance rates (general business: employee 0.5%, employer 0.85%, total 1.35%, from 1 Apr 2026) — official notice as published, checked 2026-12-10", url: "https://www.mhlw.go.jp/content/001692566.pdf" },
  { label: "Resident tax adjustment deduction (chōsei kōjo): the ¥50,000 fixed statutory basic-deduction difference, the two cases either side of ¥2,000,000 and the ¥2,500 floor — Utsunomiya City and Niigata City tax-credit pages, checked 2026-12-10", url: "https://www.city.utsunomiya.lg.jp/kurashi/zeikin/shinzei/1003626.html" },
  { label: "Resident tax basics (flat 10%, per-capita ≈ ¥5,000 incl. ¥1,000 forest environment tax, prior-year income, June–May) — YenTake guide to the Ministry of Internal Affairs and Communications resident-tax pages, figures for 2026 income, checked 2026-12-10", url: "https://yentake.tekiba.app/guide/japan-resident-tax-10-percent-how-it-is-calculated/" },
];
