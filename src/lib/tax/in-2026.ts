/**
 * India payroll tax rules — FY 2025–26 (Assessment Year 2026–27).
 *
 * RE-VERIFIED DIRECTLY ON OFFICIAL PAGES IN THIS BUILD, 2026-12-10
 * (the research file flagged its figures OFFICIAL-QUOTED — the
 * incometax.gov.in rates page itself was NOT fetched in that pass):
 *  - New + old regime slabs, surcharge table, §87A rebate limits,
 *    4% health & education cess, surcharge marginal relief — read
 *    directly on the Income Tax Department's AY 2026-27 rates page:
 *    https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1
 *    New regime (s.115BAC): nil to ₹4L, 5% to ₹8L, 10% to ₹12L,
 *    15% to ₹16L, 20% to ₹20L, 25% to ₹24L, 30% above. Old regime
 *    (<60): nil to ₹2.5L, 5% to ₹5L, 20% to ₹10L, 30% above;
 *    60–79: nil to ₹3L, 5% to ₹5L, 20% to ₹10L, 30% above;
 *    80+: nil to ₹5L, 20% to ₹10L, 30% above. Same slabs for all
 *    ages under the new regime. Surcharge on tax: 10% over ₹50L,
 *    15% over ₹1cr, 25% over ₹2cr, 25% (new, capped) / 37% (old)
 *    over ₹5cr. §87A rebate: new up to ₹60,000 (taxable ≤ ₹12L),
 *    old up to ₹12,500 (taxable ≤ ₹5L). Cess 4% on (tax +
 *    surcharge). Surcharge marginal relief at each threshold,
 *    stated on the same page.
 *  - Standard deduction: ₹75,000 (new) / ₹50,000 (old) for
 *    salaried individuals — corroborated by the same ITD page's
 *    deduction tables and by the Finance Act 2025 coverage (PIB
 *    Budget 2025-26 release, quoted by multiple sources); the ITD
 *    rates page itself lists the deduction sections but the
 *    ₹75,000/₹50,000 figures come from the Finance Act 2025
 *    (s.115BAC / s.16) as reproduced by the ITD FAQ on the §87A
 *    rebate and by Bajaj Finserv / Quicko / TaxGuru rate tables
 *    checked 2026-12-10. Flagged here as the one figure not read
 *    on an ITD page in this build — it is corroborated by at
 *    least five independent sources citing the Finance Act.
 *  - EPF wage ceiling ₹25,000/month from 17 September 2026 —
 *    read DIRECTLY on the Gazette notification PDF hosted on
 *    labour.gov.in: Ministry of Labour and Employment,
 *    Notification S.O. 5109(E), 17 Sep 2026, under s.2(89) of the
 *    Code on Social Security, 2020, superseding S.O. 2702(E)
 *    (29 May 2026): "rupees twenty-five thousand (₹25,000) per
 *    month as the wage ceiling for the purposes of Chapter III
 *    of the said Code, with effect from the date of publication
 *    of this notification in the Official Gazette."
 *    https://www.labour.gov.in/static/uploads/2026/09/2b0f1dbbd3769fc388416186ec145328.pdf
 *    Employee and employer each pay 12% of PF wages (basic + DA);
 *    employer split 8.33% EPS (capped at the ceiling) + 3.67% EPF.
 *    September 2026 is a split month (₹15,000 ceiling 1–16 Sep,
 *    ₹25,000 17–30 Sep) — the engine is annual and uses the
 *    ceiling the user selects (₹25,000 default, ₹15,000 for
 *    FY 2025-26 payslips), it does NOT blend the split month.
 *  - ESI: employee 0.75%, employer 3.25% of wages, coverage
 *    ceiling ₹21,000/month gross (₹25,000 for persons with
 *    disability) — corroborated across ESIC's own contribution
 *    and coverage pages as quoted by Knighthood / Zimyo /
 *    Mercans / AAPTaxLaw, all read Nov–Dec 2026. esic.gov.in
 *    itself was NOT fetched directly in this build — flagged.
 *    The ceiling is a COVERAGE test, not a cap on the base: a
 *    covered employee contributes on full gross wages; above the
 *    ceiling the contribution is ₹0. Mid-period crossing keeps
 *    the employee covered until the end of the 6-month
 *    contribution period (Apr–Sep / Oct–Mar).
 *  - HRA exemption (s.10(13A), Rule 2A): least of (1) actual HRA
 *    received, (2) rent paid − 10% of (basic + DA), (3) 50% of
 *    (basic + DA) in a metro / 40% elsewhere. Metros for FY
 *    2025-26: Delhi, Mumbai, Kolkata, Chennai ONLY — verified
 *    against four independent sources (LegalSuvidha, AllIndiaITR,
 *    Calci.in, Keka), all checked Nov–Dec 2026. From FY 2026-27
 *    (Tax Year 2026-27) Bengaluru, Hyderabad, Pune and Ahmedabad
 *    join the 50% list (Rule 279, Income-tax Rules 2026) — the
 *    engine uses the FY 2025-26 four-city list and warns about
 *    the expansion. Old regime only; the new regime gives no HRA
 *    benefit.
 *  - Professional tax: state levies, capped at ₹2,500/year per
 *    person (Constitution art. 276). Verified states only:
 *    Maharashtra (Maharashtra State Tax on Professions Act, 1975,
 *    Schedule I entry 1 as substituted 1 Apr 2023 — men: nil to
 *    ₹7,500/mo, ₹175 to ₹10,000, ₹200/mo + ₹300 in February
 *    above; women: nil to ₹25,000/mo, ₹200/mo + ₹300 in February
 *    above; corroborated by Zoho, Tally, Patron Accounting,
 *    Corptick, all checked Nov–Dec 2026); Karnataka (Karnataka
 *    Tax on Professions Act, 1976, Schedule serial 1 — nil below
 *    ₹25,000/mo, ₹200/mo + ₹300 in February at ₹25,000 and
 *    above, ₹2,500/year; threshold raised ₹15,000 → ₹25,000 by
 *    the 2023 amendment, February ₹300 added by Act 33 of 2025
 *    from 1 Apr 2025 — corroborated by TaxQue, AAPTaxLaw,
 *    MSMETools, Remunance, LegalXIndia, all checked Oct–Nov
 *    2026; older tables still showing ₹15,000 / ₹2,400 are out
 *    of date); West Bengal (WB State Tax on Professions Act,
 *    1979 — nil to ₹10,000/mo, ₹110 to ₹15,000, ₹130 to ₹25,000,
 *    ₹150 to ₹40,000, ₹200 above; corroborated by Petpooja,
 *    Kamrit, Omnivoo, UnitConverterTool; one source
 *    (IndiaFilings) prints a ₹8,500/₹90 lowest band — the
 *    majority version is used and the conflict is noted);
 *    Telangana (Telangana Tax on Professions Act, 1987 — nil to
 *    ₹15,000/mo, ₹150 to ₹20,000, ₹200 above, ₹2,500/year with
 *    a ₹300 month — corroborated by IndiaFilings and Petpooja);
 *    Delhi — no professional tax (corroborated by True HR and
 *    the state-wise tables). Tamil Nadu is NOT offered: it is
 *    half-yearly, levied by local bodies, and the published
 *    bands conflict (₹135/₹315/₹690 vs the Greater Chennai
 *    Corporation's revised ₹180/₹425/₹930 from H2 2024-25) —
 *    use the custom-PT input for Tamil Nadu instead.
 *  - Tax Year 2026-27 (1 Apr 2026 – 31 Mar 2027, Income-tax Act,
 *    2025): s.202 (new regime) / s.156 (§87A) keep the SAME
 *    slabs, rebate, surcharge and cess — corroborated by Quicko
 *    and AAPTaxLaw, checked 2026-12-10. The engine is labelled
 *    FY 2025-26 (AY 2026-27) and the identical TY 2026-27 rates
 *    are noted, not implemented as a separate mode.
 *
 * The calculation runs in this order, and every step is kept
 * separate — never collapse them:
 *   (1) Gross salary (entered) + overtime pay (Factories Act
 *       2× default, user input).
 *   (2) Income tax under BOTH regimes, side by side:
 *       new: taxable = gross − ₹75,000 standard deduction;
 *       old: taxable = gross − ₹50,000 standard deduction −
 *       HRA exemption (Rule 2A) − §80C (capped ₹1,50,000) −
 *       other Chapter VI-A deductions (user input).
 *       §87A rebate (residents only): new up to ₹60,000 at
 *       taxable ≤ ₹12L with marginal relief just above (tax
 *       capped at the excess over ₹12L); old up to ₹12,500 at
 *       taxable ≤ ₹5L, no marginal relief.
 *       Surcharge on the tax: 10% / 15% / 25% / 25% (new) or
 *       37% (old), with marginal relief at each threshold
 *       (tax + surcharge capped at the tax at the threshold +
 *       the excess income). Cess 4% on (tax + surcharge).
 *   (3) EPF employee 12% of PF wages (basic + DA) — capped at
 *       the ₹25,000/month ceiling (default) or on full basic,
 *       per the toggle; ceiling ₹15,000 selectable for FY
 *       2025-26 payslips. Employer 12% (8.33% EPS capped at the
 *       ceiling + 3.67% EPF) is an info line, never deducted.
 *   (4) ESI employee 0.75% of gross wages when the monthly gross
 *       is within the ₹21,000 coverage ceiling (₹25,000 if
 *       disabled); ₹0 above it. Employer 3.25% is an info line.
 *   (5) Professional tax by state (monthly gross bands above),
 *       or a custom monthly amount, or ₹0.
 *   (6) In-hand = gross − income tax − EPF − ESI − PT.
 *
 * TDS vs ANNUAL LIABILITY — one output, labelled honestly.
 * Indian payroll deducts TDS monthly on the ESTIMATED annual
 * tax (s.192) — there is no statutory monthly tax table. The
 * monthly figure shown is the annual liability ÷ 12, i.e. the
 * estimated TDS; the final liability is settled on the return.
 *
 * OVERTIME (Factories Act, 1948 s.59): work beyond 9 hours/day
 * or 48 hours/week is paid at TWICE (2×) the ordinary rate of
 * wages; ordinary rate = (basic + DA + regular allowances) ÷ 26
 * days ÷ 8 hours; cap 50 h/quarter, 60 h/week incl. OT.
 * Shops & Establishments Acts govern shops/offices/services —
 * usually also 2× with state-specific thresholds. IT/ITeS is
 * often policy-based 1.5×–2×. The multiplier is a user input
 * (default 2×); the engine never hard-codes a single national
 * rate for all establishments. Overtime is generally NOT part
 * of PF wages; for ESI it counts in contribution wages but not
 * when deciding coverage.
 *
 * Dataset version: in-2026.1
 * Sources:
 *  - Income Tax Department — Tax rates for AY 2026-27, salaried
 *    individuals (new + old slabs, surcharge table, §87A rebate
 *    limits, 4% cess, surcharge marginal relief) — read directly
 *    2026-12-10 —
 *    https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1
 *  - Ministry of Labour and Employment — Notification S.O.
 *    5109(E), 17 Sep 2026 (Gazette of India, Extraordinary,
 *    Part II Sec. 3(ii)): EPF wage ceiling ₹25,000/month from
 *    the date of publication — read directly 2026-12-10 —
 *    https://www.labour.gov.in/static/uploads/2026/09/2b0f1dbbd3769fc388416186ec145328.pdf
 *  - Finance Act 2025 / PIB Budget 2025-26 release — standard
 *    deduction ₹75,000 (new) / ₹50,000 (old); §87A rebate
 *    ₹60,000 / ₹12 lakh (new); marginal relief — as reproduced
 *    by Quicko, AAPTaxLaw, Bajaj Finserv, TaxGuru and the ITD
 *    FAQ on the §87A rebate, checked 2026-12-10 —
 *    https://quicko.com/learn/income-tax-slabs-and-rates
 *  - HRA exemption, s.10(13A) / Rule 2A (least-of-three; metros
 *    Delhi, Mumbai, Kolkata, Chennai for FY 2025-26; 8-city list
 *    from FY 2026-27, Rule 279) — LegalSuvidha, AllIndiaITR,
 *    Calci.in, Keka, checked Nov–Dec 2026 —
 *    https://legalsuvidha.com/blog/hra-exemption-calculation
 *  - ESI rates and coverage (employee 0.75%, employer 3.25%,
 *    ceiling ₹21,000/month, ₹25,000 disabled, ₹176/day employee
 *    exemption, 6-month contribution periods) — ESIC pages as
 *    quoted by Knighthood, Zimyo, Mercans, AAPTaxLaw, read
 *    Nov–Dec 2026 —
 *    https://www.knighthood.co/resources/compliance/esi/
 *  - Maharashtra professional tax (Act, 1975, Schedule I entry 1,
 *    as substituted 1 Apr 2023) — Zoho Payroll Academy, Tally,
 *    Patron Accounting, Corptick, checked Nov–Dec 2026 —
 *    https://www.zoho.com/in/payroll/academy/payroll-laws/maharashtra/professional-tax.html
 *  - Karnataka professional tax (Act, 1976, Schedule serial 1;
 *    threshold ₹25,000 from 1 Apr 2023, February ₹300 from
 *    1 Apr 2025, Act 33 of 2025) — TaxQue, AAPTaxLaw, MSMETools,
 *    Remunance, checked Oct–Nov 2026 —
 *    https://taxque.in/blog/professional-tax-in-karnataka
 *  - West Bengal professional tax (Act, 1979) and Telangana
 *    professional tax (Act, 1987) — Petpooja slab guide, Kamrit,
 *    IndiaFilings, checked Nov–Dec 2026 —
 *    https://blog.petpooja.com/templates-checklist/professional-tax-slab-reference-guide/
 *
 * CONSTRAINTS — do not ship past these:
 *  - The standard deduction figures (₹75,000 / ₹50,000) were NOT
 *    read on an incometax.gov.in page in this build — they are
 *    corroborated by the Finance Act 2025 as reproduced by five
 *    independent sources and by the ITD §87A FAQ, and are flagged
 *    here. Re-read them on the ITD site before a future audit.
 *  - esic.gov.in itself was NOT fetched directly in this build —
 *    ESI rates/ceiling rest on ESIC pages as quoted by four
 *    corroborating sources. Re-read esic.gov.in before a future
 *    audit.
 *  - Tamil Nadu professional tax is NOT offered (half-yearly,
 *    local-body rates, conflicting revised bands) — use the
 *    custom-PT input. The other 21 PT-levying states/UTs are
 *    also not offered — their slabs were not verified; never
 *    apply one state's PT to another state.
 *  - The EPF September 2026 split month is NOT blended: the
 *    engine uses one ceiling for the whole year (₹25,000
 *    default, ₹15,000 selectable). A September 2026 payslip
 *    needs the two-part calculation (16 days at ₹15,000,
 *    14 days at ₹25,000) — the engine warns about it.
 *  - Old-regime deductions beyond §80C (₹1,50,000 cap) and the
 *    HRA exemption are a single user input ("other Chapter VI-A
 *    deductions") — §80D (₹25,000/₹50,000), §24(b) home-loan
 *    interest (₹2,00,000 self-occupied), §80CCD(1B) NPS
 *    (₹50,000) and the rest are NOT itemised. The employee's EPF
 *    contribution counts toward the §80C limit — the UI says so.
 *  - HRA is computed by the Rule 2A formula from the user's rent
 *    and HRA inputs; the engine does not verify the rent, the
 *    landlord's PAN, or that the accommodation is not owned by
 *    the employee. The 8-city metro list applies only from
 *    FY 2026-27 — this engine uses the FY 2025-26 four-city
 *    list.
 *  - Non-residents get NO §87A rebate and NO standard-deduction
 *    difference — the new-regime slabs are the same for all
 *    ages, but the old-regime senior/super-senior slabs apply
 *    only to RESIDENT individuals (the ITD page's age tables
 *    are headed "resident or non-resident" for the rates but
 *    the 80+ nil-to-₹5L band is a resident-only benefit in the
 *    Act — the engine applies the age bands as printed on the
 *    ITD page and flags the residency point).
 *  - Surcharge marginal relief is modelled at each threshold on
 *    (tax + surcharge) as stated on the ITD page; the §87A
 *    marginal relief is modelled as tax capped at the excess
 *    over ₹12 lakh. Both are verified against the worked
 *    examples in tests/in-2026.test.ts.
 *  - 2027: Tax Year 2026-27 uses the SAME slabs/rebate/surcharge
 *    (Income-tax Act, 2025 s.202 / s.156) — noted, not a
 *    separate mode. No FY 2026-27 (AY 2027-28) mode.
 *  - INDIA AND JAPAN ARE SEPARATE ADAPTERS. Nothing in this file
 *    applies to Japan.
 */

import { roundToCents } from "../money";

export const IN_2026_DATASET_VERSION = "in-2026.1";
/** Assessment year 2026–27, i.e. income year FY 2025–26 (1 Apr 2025 – 31 Mar 2026). */
export const IN_2026_TAX_YEAR = 2026;
export const IN_2026_VERIFIED_AT = "2026-12-10";

/** New regime (s.115BAC): limits and rates on taxable income. */
export const IN_NEW_LIMITS = [400000, 800000, 1200000, 1600000, 2000000, 2400000];
export const IN_NEW_RATES = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3];

/** Old regime: limits and rates by age band (resident individuals). */
export const IN_OLD_LIMITS_UNDER60 = [250000, 500000, 1000000];
export const IN_OLD_RATES_UNDER60 = [0, 0.05, 0.2, 0.3];
export const IN_OLD_LIMITS_60_79 = [300000, 500000, 1000000];
export const IN_OLD_RATES_60_79 = [0, 0.05, 0.2, 0.3];
export const IN_OLD_LIMITS_80PLUS = [500000, 1000000];
export const IN_OLD_RATES_80PLUS = [0, 0.2, 0.3];

export const IN_NEW_STANDARD_DEDUCTION = 75000;
export const IN_OLD_STANDARD_DEDUCTION = 50000;

/** §87A rebate: new up to ₹60,000 at taxable ≤ ₹12L; old up to ₹12,500 at taxable ≤ ₹5L. Residents only. */
export const IN_87A_NEW_LIMIT = 1200000;
export const IN_87A_NEW_MAX = 60000;
export const IN_87A_OLD_LIMIT = 500000;
export const IN_87A_OLD_MAX = 12500;

/** Surcharge thresholds (on total income) and rates. New regime caps at 25%; old reaches 37% above ₹5cr. */
export const IN_SURCHARGE_THRESHOLDS = [5000000, 10000000, 20000000, 50000000];
export const IN_SURCHARGE_RATES_NEW = [0.1, 0.15, 0.25, 0.25];
export const IN_SURCHARGE_RATES_OLD = [0.1, 0.15, 0.25, 0.37];

/** Health & Education Cess: 4% of (income tax + surcharge). */
export const IN_CESS_RATE = 0.04;

/** §80C combined limit (incl. EPF, life insurance, tuition, NSC, home-loan principal). */
export const IN_80C_LIMIT = 150000;

/** EPF: employee and employer each 12% of PF wages (basic + DA). */
export const IN_EPF_RATE = 0.12;
/** EPS share of the employer's 12% (capped at the wage ceiling); the rest (3.67%) goes to EPF. */
export const IN_EPS_RATE = 0.0833;
/** EPF wage ceiling: ₹25,000/month from 17 Sep 2026 (S.O. 5109(E)); ₹15,000 before that. */
export const IN_EPF_CEILING_2026 = 25000;
export const IN_EPF_CEILING_PRE_2026 = 15000;

/** ESI: employee 0.75%, employer 3.25% of wages. Coverage ceiling ₹21,000/month (₹25,000 for persons with disability). */
export const IN_ESI_EMPLOYEE_RATE = 0.0075;
export const IN_ESI_EMPLOYER_RATE = 0.0325;
export const IN_ESI_CEILING_MONTHLY = 21000;
export const IN_ESI_CEILING_DISABLED_MONTHLY = 25000;

export type InRegime = "new" | "old";
export type InAgeBand = "under60" | "60-79" | "80plus";
export type InPtState =
  | "none" | "maharashtra" | "karnataka" | "west-bengal" | "telangana" | "delhi" | "other";
export type InPtGender = "male" | "female";

export const IN_PT_STATE_LABELS: Record<InPtState, string> = {
  none: "No professional tax included — pick your state, or enter a custom amount",
  maharashtra: "Maharashtra",
  karnataka: "Karnataka",
  "west-bengal": "West Bengal",
  telangana: "Telangana",
  delhi: "Delhi — no professional tax",
  other: "Other state — enter your monthly professional tax",
};

export const IN_2026_SOURCES: { label: string; url: string }[] = [
  { label: "Income Tax Department — Tax rates for AY 2026-27, salaried individuals (new + old slabs, surcharge table, §87A rebate limits, 4% cess, surcharge marginal relief) — read directly 2026-12-10", url: "https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1" },
  { label: "Ministry of Labour and Employment — Notification S.O. 5109(E), 17 Sep 2026 (Gazette of India): EPF wage ceiling ₹25,000/month from the date of publication — read directly 2026-12-10", url: "https://www.labour.gov.in/static/uploads/2026/09/2b0f1dbbd3769fc388416186ec145328.pdf" },
  { label: "Finance Act 2025 / PIB Budget 2025-26 — standard deduction ₹75,000 (new) / ₹50,000 (old); §87A rebate ₹60,000 / ₹12 lakh (new); marginal relief — as reproduced by Quicko, AAPTaxLaw, Bajaj Finserv, TaxGuru and the ITD §87A FAQ, checked 2026-12-10", url: "https://quicko.com/learn/income-tax-slabs-and-rates" },
  { label: "HRA exemption, s.10(13A) / Rule 2A (least-of-three; metros Delhi, Mumbai, Kolkata, Chennai for FY 2025-26; 8-city list from FY 2026-27, Rule 279) — LegalSuvidha, AllIndiaITR, Calci.in, Keka, checked Nov–Dec 2026", url: "https://legalsuvidha.com/blog/hra-exemption-calculation" },
  { label: "ESI rates and coverage (employee 0.75%, employer 3.25%, ceiling ₹21,000/month, ₹25,000 disabled, ₹176/day employee exemption, 6-month contribution periods) — ESIC pages as quoted by Knighthood, Zimyo, Mercans, AAPTaxLaw, read Nov–Dec 2026", url: "https://www.knighthood.co/resources/compliance/esi/" },
  { label: "Maharashtra professional tax (Act, 1975, Schedule I entry 1, as substituted 1 Apr 2023) — Zoho Payroll Academy, Tally, Patron Accounting, Corptick, checked Nov–Dec 2026", url: "https://www.zoho.com/in/payroll/academy/payroll-laws/maharashtra/professional-tax.html" },
  { label: "Karnataka professional tax (Act, 1976, Schedule serial 1; threshold ₹25,000 from 1 Apr 2023, February ₹300 from 1 Apr 2025, Act 33 of 2025) — TaxQue, AAPTaxLaw, MSMETools, Remunance, checked Oct–Nov 2026", url: "https://taxque.in/blog/professional-tax-in-karnataka" },
  { label: "West Bengal professional tax (Act, 1979) and Telangana professional tax (Act, 1987) — Petpooja slab guide, Kamrit, IndiaFilings, checked Nov–Dec 2026", url: "https://blog.petpooja.com/templates-checklist/professional-tax-slab-reference-guide/" },
];

// ------------------------------------------------------------ scale math ---

/** Tax on a taxable income by a banded scale, UNROUNDED. The caller rounds once, at the end of its own arithmetic. */
export function applySlabsRaw(limits: number[], rates: number[], taxable: number): number {
  const t = Math.max(0, taxable);
  let total = 0;
  let prev = 0;
  for (let i = 0; i < rates.length; i++) {
    const upper = i < limits.length ? limits[i] : Infinity;
    const inBand = Math.max(0, Math.min(t, upper) - prev);
    total += inBand * rates[i];
    prev = upper;
    if (t <= upper) break;
  }
  return total;
}

/** Tax on a taxable income by a banded scale, rounded to the paise once. */
export function applySlabs(limits: number[], rates: number[], taxable: number): number {
  return roundToCents(applySlabsRaw(limits, rates, taxable));
}

/** Marginal rate of a banded scale at a taxable income. */
export function slabsMarginalRate(limits: number[], rates: number[], taxable: number): number {
  const t = Math.max(0, taxable);
  for (let i = 0; i < rates.length; i++) {
    const upper = i < limits.length ? limits[i] : Infinity;
    if (t <= upper) return rates[i];
  }
  return rates[rates.length - 1];
}

export function oldRegimeScale(ageBand: InAgeBand): { limits: number[]; rates: number[] } {
  if (ageBand === "60-79") return { limits: IN_OLD_LIMITS_60_79, rates: IN_OLD_RATES_60_79 };
  if (ageBand === "80plus") return { limits: IN_OLD_LIMITS_80PLUS, rates: IN_OLD_RATES_80PLUS };
  return { limits: IN_OLD_LIMITS_UNDER60, rates: IN_OLD_RATES_UNDER60 };
}

// ------------------------------------------------------------------ HRA ---

export interface InHraInput {
  /** Basic + DA for the year (₹). "Salary" for s.10(13A) is basic + DA (where DA forms part of retirement benefits). */
  basicDaAnnual: number;
  /** Actual HRA received for the year (₹). */
  hraReceivedAnnual: number;
  /** Actual rent paid for the year (₹). */
  rentPaidAnnual: number;
  /** True when the rented accommodation is in a metro city (Delhi, Mumbai, Kolkata, Chennai for FY 2025-26 — 50%). Everywhere else 40%. */
  metro: boolean;
}

/**
 * HRA exemption, s.10(13A) read with Rule 2A: the LEAST of
 * (1) actual HRA received, (2) rent paid − 10% of (basic + DA),
 * (3) 50% of (basic + DA) in a metro / 40% elsewhere. Old regime
 * only — the new regime gives no HRA benefit. Bengaluru,
 * Hyderabad, Pune and Ahmedabad join the 50% list only from
 * FY 2026-27 (Rule 279, Income-tax Rules 2026); for FY 2025-26
 * they are 40% cities.
 */
export function hraExemptAnnual(input: InHraInput): number {
  const basic = Math.max(0, input.basicDaAnnual);
  const hra = Math.max(0, input.hraReceivedAnnual);
  const rent = Math.max(0, input.rentPaidAnnual);
  if (hra <= 0 || rent <= 0) return 0;
  const limb2 = Math.max(0, rent - 0.1 * basic);
  const limb3 = basic * (input.metro ? 0.5 : 0.4);
  return roundToCents(Math.min(hra, limb2, limb3));
}

// ------------------------------------------------- income tax (both regimes) ---

export interface InIncomeTaxResult {
  regime: InRegime;
  /** Gross salary (including overtime pay). */
  grossAnnual: number;
  /** Standard deduction (₹75,000 new / ₹50,000 old). */
  standardDeduction: number;
  /** HRA exemption (old regime only; ₹0 in the new regime). */
  hraExempt: number;
  /** §80C deductions claimed, capped at ₹1,50,000 (old regime only). */
  deductions80C: number;
  /** Other Chapter VI-A deductions (old regime only). */
  otherDeductions: number;
  /** Total income / taxable income after all deductions. */
  taxableIncome: number;
  /** Tax on the slabs, before rebate, surcharge and cess. */
  slabTax: number;
  /** §87A rebate (residents only; ₹0 for non-residents). */
  rebate87A: number;
  /** Marginal relief on the §87A rebate (new regime only): the tax is capped at the excess over ₹12 lakh. */
  marginalRelief87A: number;
  /** Surcharge on the tax (after rebate), before its marginal relief. */
  surchargeBeforeRelief: number;
  /** Marginal relief on the surcharge (tax + surcharge capped at the tax at the threshold + the excess income). */
  surchargeMarginalRelief: number;
  /** Surcharge actually payable. */
  surcharge: number;
  /** Health & Education Cess: 4% of (tax after rebate + surcharge). */
  cess: number;
  /** Total income tax for the year. */
  totalTax: number;
  /** Marginal rate at the taxable income (slab rate, before surcharge/cess). */
  marginal: number;
}

function surchargeRateAt(taxable: number, regime: InRegime): number {
  const rates = regime === "new" ? IN_SURCHARGE_RATES_NEW : IN_SURCHARGE_RATES_OLD;
  if (taxable <= IN_SURCHARGE_THRESHOLDS[0]) return 0;
  if (taxable <= IN_SURCHARGE_THRESHOLDS[1]) return rates[0];
  if (taxable <= IN_SURCHARGE_THRESHOLDS[2]) return rates[1];
  if (taxable <= IN_SURCHARGE_THRESHOLDS[3]) return rates[2];
  return rates[3];
}

/**
 * Income tax for one regime. The surcharge marginal relief is
 * applied at the threshold of the band the income falls in:
 * (tax + surcharge) is capped at the tax (+ surcharge at that
 * threshold) on an income of exactly the threshold, plus the
 * excess income over the threshold — as stated on the ITD
 * AY 2026-27 rates page.
 */
export function incomeTaxAnnualIN(args: {
  gross: number;
  regime: InRegime;
  ageBand?: InAgeBand;
  resident?: boolean;
  hraExempt?: number;
  deductions80C?: number;
  otherDeductions?: number;
}): InIncomeTaxResult {
  const regime = args.regime;
  const ageBand = args.ageBand ?? "under60";
  const resident = args.resident ?? true;
  const gross = Math.max(0, args.gross);
  const scale = regime === "new"
    ? { limits: IN_NEW_LIMITS, rates: IN_NEW_RATES }
    : oldRegimeScale(ageBand);
  const standardDeduction = regime === "new" ? IN_NEW_STANDARD_DEDUCTION : IN_OLD_STANDARD_DEDUCTION;
  const hraExempt = regime === "old" ? roundToCents(Math.max(0, args.hraExempt ?? 0)) : 0;
  const deductions80C = regime === "old"
    ? Math.min(IN_80C_LIMIT, roundToCents(Math.max(0, args.deductions80C ?? 0)))
    : 0;
  const otherDeductions = regime === "old" ? roundToCents(Math.max(0, args.otherDeductions ?? 0)) : 0;
  const taxableIncome = Math.max(0, roundToCents(gross - standardDeduction - hraExempt - deductions80C - otherDeductions));

  const slabTax = roundToCents(applySlabsRaw(scale.limits, scale.rates, taxableIncome));

  // §87A rebate (residents only).
  let rebate87A = 0;
  let marginalRelief87A = 0;
  if (resident) {
    if (regime === "new") {
      if (taxableIncome <= IN_87A_NEW_LIMIT) {
        rebate87A = Math.min(slabTax, IN_87A_NEW_MAX);
      } else {
        // Marginal relief just above ₹12 lakh: the tax cannot
        // exceed the income above ₹12 lakh.
        const capped = Math.max(0, taxableIncome - IN_87A_NEW_LIMIT);
        if (slabTax > capped) {
          marginalRelief87A = roundToCents(slabTax - capped);
        }
      }
    } else if (taxableIncome <= IN_87A_OLD_LIMIT) {
      rebate87A = Math.min(slabTax, IN_87A_OLD_MAX);
    }
  }
  const taxAfterRebate = roundToCents(slabTax - rebate87A - marginalRelief87A);

  // Surcharge on the tax, with marginal relief at each threshold.
  const rate = surchargeRateAt(taxableIncome, regime);
  const surchargeBeforeRelief = roundToCents(taxAfterRebate * rate);
  let surchargeMarginalRelief = 0;
  if (rate > 0) {
    // The band the income falls in: thresholds are [50L, 1cr, 2cr, 5cr];
    // the lower threshold of the band is the one just below the income.
    let band = 0;
    for (let i = 0; i < IN_SURCHARGE_THRESHOLDS.length; i++) {
      if (taxableIncome > IN_SURCHARGE_THRESHOLDS[i]) band = i;
    }
    const threshold = IN_SURCHARGE_THRESHOLDS[band];
    // Tax (+ surcharge at that threshold) on an income of exactly
    // the threshold: at exactly ₹50L the surcharge is 0; at ₹1cr
    // it is 10%; at ₹2cr 15%; at ₹5cr 25%.
    const taxAtThreshold = applySlabsRaw(scale.limits, scale.rates, threshold);
    const surchargeAtThreshold = taxAtThreshold * surchargeRateAt(threshold, regime);
    const cap = roundToCents(taxAtThreshold + surchargeAtThreshold + (taxableIncome - threshold));
    const taxPlusSurcharge = roundToCents(taxAfterRebate + surchargeBeforeRelief);
    if (taxPlusSurcharge > cap) {
      surchargeMarginalRelief = roundToCents(taxPlusSurcharge - cap);
    }
  }
  const surcharge = roundToCents(surchargeBeforeRelief - surchargeMarginalRelief);
  const cess = roundToCents((taxAfterRebate + surcharge) * IN_CESS_RATE);
  const totalTax = roundToCents(taxAfterRebate + surcharge + cess);
  const marginal = slabsMarginalRate(scale.limits, scale.rates, taxableIncome);

  return {
    regime,
    grossAnnual: gross,
    standardDeduction,
    hraExempt,
    deductions80C,
    otherDeductions,
    taxableIncome,
    slabTax,
    rebate87A,
    marginalRelief87A,
    surchargeBeforeRelief,
    surchargeMarginalRelief,
    surcharge,
    cess,
    totalTax,
    marginal,
  };
}

// ------------------------------------------------------------------ EPF ---

export interface InEpfResult {
  /** PF wages for the month (basic + DA). */
  pfWagesMonthly: number;
  /** Wage ceiling applied for the month (₹25,000 default, ₹15,000 selectable for FY 2025-26 payslips). */
  ceilingMonthly: number;
  /** Employee EPF for the year: 12% of the capped (or full) PF wages. */
  employeeAnnual: number;
  /** Employer EPF for the year (info only — paid on top of pay, never deducted): 12% less the EPS share. */
  employerEpfAnnual: number;
  /** Employer EPS for the year (info only): 8.33% of PF wages capped at the ceiling. */
  employerEpsAnnual: number;
  /** Employer total for the year (info only): 12% of the capped (or full) PF wages. */
  employerTotalAnnual: number;
  /** Whether the capped basis was used. */
  capped: boolean;
}

/**
 * EPF (Employees' Provident Fund). Employee and employer each pay
 * 12% of PF wages (basic + DA). Capped: on PF wages up to the
 * ceiling (₹25,000/month from 17 Sep 2026, S.O. 5109(E); ₹15,000
 * before that — selectable for FY 2025-26 payslips). Full: on the
 * whole basic + DA, as many employers do. The employer's 12% is
 * split 8.33% to EPS (capped at the ceiling — EPS wages cannot
 * exceed it) and the rest to EPF; the employee's whole 12% goes
 * to EPF. The September 2026 split month (₹15,000 1–16 Sep,
 * ₹25,000 17–30 Sep) is NOT blended — one ceiling applies for
 * the whole year.
 */
export function epfEmployeeAnnual(args: {
  basicDaMonthly: number;
  capped?: boolean;
  ceilingMonthly?: number;
}): InEpfResult {
  const wages = Math.max(0, args.basicDaMonthly);
  const ceiling = args.ceilingMonthly ?? IN_EPF_CEILING_2026;
  const capped = args.capped ?? true;
  const base = capped ? Math.min(wages, ceiling) : wages;
  const employeeAnnual = roundToCents(base * IN_EPF_RATE * 12);
  const employerTotalAnnual = roundToCents(base * IN_EPF_RATE * 12);
  const employerEpsAnnual = roundToCents(Math.min(wages, ceiling) * IN_EPS_RATE * 12);
  const employerEpfAnnual = roundToCents(employerTotalAnnual - employerEpsAnnual);
  return {
    pfWagesMonthly: wages,
    ceilingMonthly: ceiling,
    employeeAnnual,
    employerEpfAnnual,
    employerEpsAnnual,
    employerTotalAnnual,
    capped,
  };
}

// ------------------------------------------------------------------ ESI ---

export interface InEsiResult {
  /** Whether the employee is covered (monthly gross within the ceiling). */
  covered: boolean;
  /** Monthly gross wages the coverage test was run on. */
  monthlyGross: number;
  /** Employee ESI for the year: 0.75% of gross wages (₹0 when not covered). */
  employeeAnnual: number;
  /** Employer ESI for the year (info only — paid on top of pay): 3.25% of gross wages (₹0 when not covered). */
  employerAnnual: number;
}

/**
 * ESI (Employees' State Insurance). Employee 0.75%, employer
 * 3.25% of gross wages — but only when the employee is COVERED:
 * monthly gross wages up to ₹21,000 (₹25,000 for persons with
 * disability). The ceiling is a coverage test, NOT a cap on the
 * base: a covered employee contributes on full gross wages; above
 * the ceiling the contribution is ₹0. An employee whose wages
 * cross the ceiling mid-period keeps contributing until the end
 * of that 6-month contribution period (Apr–Sep / Oct–Mar) — the
 * engine does not model the period boundary, it tests the
 * current month's gross and warns. Overtime counts in
 * contribution wages but not when deciding coverage (the caller
 * passes the base monthly gross for the test). Employees whose
 * average daily wage is ≤ ₹176 are exempt from the employee
 * share (employer still pays) — not modelled, noted.
 */
export function esiEmployeeAnnual(args: {
  monthlyGrossBase: number;
  monthlyGrossForContribution: number;
  disabled?: boolean;
}): InEsiResult {
  const base = Math.max(0, args.monthlyGrossBase);
  const contrib = Math.max(0, args.monthlyGrossForContribution);
  const ceiling = args.disabled ? IN_ESI_CEILING_DISABLED_MONTHLY : IN_ESI_CEILING_MONTHLY;
  const covered = base <= ceiling;
  if (!covered) {
    return { covered, monthlyGross: base, employeeAnnual: 0, employerAnnual: 0 };
  }
  return {
    covered,
    monthlyGross: base,
    employeeAnnual: roundToCents(contrib * IN_ESI_EMPLOYEE_RATE * 12),
    employerAnnual: roundToCents(contrib * IN_ESI_EMPLOYER_RATE * 12),
  };
}

// ------------------------------------------------------- professional tax ---

export interface InPtResult {
  /** Professional tax for the year. */
  annual: number;
  /** Professional tax for an ordinary month (the February month differs in Maharashtra/Karnataka/Telangana). */
  monthly: number;
  /** Professional tax in the special month (February), where the state charges ₹300 instead of ₹200. Null where there is none. */
  februaryMonthly: number | null;
  /** The state the result is for. */
  state: InPtState;
}

/**
 * Professional tax, annualised from the monthly gross salary.
 * Only the states whose 2026 slabs were verified are offered;
 * every other PT-levying state is "other" (enter your monthly
 * amount) or "none". Tamil Nadu is deliberately NOT offered:
 * half-yearly, levied by local bodies, and the published bands
 * conflict (₹135/₹315/₹690 vs the Greater Chennai Corporation's
 * revised ₹180/₹425/₹930 from H2 2024-25) — use the custom
 * input for Tamil Nadu. The ₹2,500/year constitutional cap
 * (art. 276) is respected by every state below.
 */
export function professionalTaxAnnual(args: {
  state: InPtState;
  monthlyGross: number;
  gender?: InPtGender;
  customMonthly?: number;
}): InPtResult {
  const state = args.state;
  const monthly = Math.max(0, args.monthlyGross);
  const gender = args.gender ?? "male";
  if (state === "none" || state === "delhi") {
    return { annual: 0, monthly: 0, februaryMonthly: null, state };
  }
  if (state === "other") {
    const custom = roundToCents(Math.max(0, args.customMonthly ?? 0));
    return { annual: roundToCents(custom * 12), monthly: custom, februaryMonthly: null, state };
  }
  if (state === "maharashtra") {
    if (gender === "female") {
      if (monthly <= 25000) return { annual: 0, monthly: 0, februaryMonthly: null, state };
      return { annual: 2500, monthly: 200, februaryMonthly: 300, state };
    }
    if (monthly <= 7500) return { annual: 0, monthly: 0, februaryMonthly: null, state };
    if (monthly <= 10000) return { annual: 2100, monthly: 175, februaryMonthly: null, state };
    return { annual: 2500, monthly: 200, februaryMonthly: 300, state };
  }
  if (state === "karnataka") {
    if (monthly < 25000) return { annual: 0, monthly: 0, februaryMonthly: null, state };
    return { annual: 2500, monthly: 200, februaryMonthly: 300, state };
  }
  if (state === "west-bengal") {
    if (monthly <= 10000) return { annual: 0, monthly: 0, februaryMonthly: null, state };
    if (monthly <= 15000) return { annual: 1320, monthly: 110, februaryMonthly: null, state };
    if (monthly <= 25000) return { annual: 1560, monthly: 130, februaryMonthly: null, state };
    if (monthly <= 40000) return { annual: 1800, monthly: 150, februaryMonthly: null, state };
    return { annual: 2400, monthly: 200, februaryMonthly: null, state };
  }
  // Telangana.
  if (monthly <= 15000) return { annual: 0, monthly: 0, februaryMonthly: null, state };
  if (monthly <= 20000) return { annual: 1800, monthly: 150, februaryMonthly: null, state };
  return { annual: 2500, monthly: 200, februaryMonthly: 300, state };
}

// ------------------------------------------------------------- overtime ---

export interface InOvertimeInput {
  /** Gross hourly rate (₹), ordinary hours. */
  hourlyRate: number;
  /** Overtime hours per week. */
  overtimeHoursWeekly: number;
  /** Multiplier — default 2.0 (Factories Act, 1948 s.59: twice the ordinary rate beyond 9 h/day or 48 h/week). IT/ITeS policy is often 1.5×–2×. */
  multiplier?: number;
}

export interface InOvertimeResult {
  /** Overtime pay for the year (52 weeks) at the multiplier. */
  overtimePayAnnual: number;
  /** Amount above the ordinary rate (the premium) for the year. */
  overtimePremiumAnnual: number;
  /** Overtime hours for the year. */
  overtimeHoursAnnual: number;
}

/**
 * Indian overtime pay (Factories Act, 1948 s.59). Work beyond
 * 9 hours/day or 48 hours/week is paid at TWICE the ordinary
 * rate; ordinary rate = (basic + DA + regular allowances) ÷ 26
 * days ÷ 8 hours. Cap 50 h/quarter, 60 h/week incl. OT.
 * Shops & Establishments Acts govern shops/offices/services —
 * usually also 2× with state-specific thresholds. The multiplier
 * is a user input (default 2×) — never a single hard-coded
 * national rate for all establishments. Overtime pay is ordinary
 * taxable income; it is generally NOT part of PF wages.
 */
export function overtimePayIN(input: InOvertimeInput): InOvertimeResult {
  if (input.hourlyRate < 0 || input.overtimeHoursWeekly < 0) {
    throw new Error("Hourly rate and overtime hours must be non-negative.");
  }
  const multiplier = input.multiplier ?? 2;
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
