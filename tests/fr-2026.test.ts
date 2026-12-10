/**
 * France 2026 (fr-2026.1) — worked examples from
 * ~/workspace/ceruv/research/countries/eu-de-fr-nl-it-es.md §2.12,
 * cross-checked against CGI art. 197 (loi de finances 2026, in force
 * 21 Feb 2026) as quoted verbatim on kohenavocats.fr, and against
 * the official economie.gouv.fr / service-public.gouv.fr pages for
 * the QF cap (€1,807 per demi-part).
 *
 * Rounding note: the research examples compute annual figures from
 * unrounded monthly values, while this engine rounds each monthly
 * line to the cent and multiplies by 12 — so annual figures can
 * differ from the research file by a few cents (noted per test).
 * Per-period figures match exactly.
 */

import { describe, expect, it } from "vitest";
import { calculatePaycheck } from "../src/lib/tax/engine";
import {
  baremeTaxPerPart,
  decote,
  employeeContributionsMonthly,
  incomeTaxAnnualFR,
  overtimePayFR,
  partsForHousehold,
  pasDefaultRate,
  smicMonthlyBrut,
  FR_2026_DATASET_VERSION,
} from "../src/lib/tax/fr-2026";

describe("barème 2026 per part (CGI art. 197)", () => {
  it("0% to €11,600, 11% to €29,579, 30% to €84,577, 41% to €181,917, 45% above", () => {
    expect(baremeTaxPerPart(11600)).toBeCloseTo(0, 2);
    expect(baremeTaxPerPart(29579)).toBeCloseTo(1977.69, 2);
    expect(baremeTaxPerPart(84577)).toBeCloseTo(1977.69 + 0.3 * 54998, 2);
    expect(baremeTaxPerPart(181917)).toBeCloseTo(1977.69 + 0.3 * 54998 + 0.41 * 97340, 2);
    expect(baremeTaxPerPart(200000)).toBeCloseTo(1977.69 + 0.3 * 54998 + 0.41 * 97340 + 0.45 * 18083, 2);
  });
  it("single with RNI €30,000: IR brut €2,104 (kohenavocats example)", () => {
    const r = incomeTaxAnnualFR({ rni: 30000, household: "single" });
    expect(r.parts).toBe(1);
    expect(r.irBrut).toBe(2104);
    expect(r.decoteAmount).toBe(0); // €2,104 ≥ the €1,982 décote threshold
    expect(r.irNet).toBe(2104);
  });
});

describe("quotient familial + plafonnement + décote", () => {
  it("parts: single 1, single parent 2 with one child, couple 2, couple +2 children 3", () => {
    expect(partsForHousehold("single", 0)).toBe(1);
    expect(partsForHousehold("single-parent", 1)).toBe(2);
    expect(partsForHousehold("single-parent", 2)).toBe(2.5);
    expect(partsForHousehold("single-parent", 3)).toBe(3.5);
    expect(partsForHousehold("couple", 0)).toBe(2);
    expect(partsForHousehold("couple", 1)).toBe(2.5);
    expect(partsForHousehold("couple", 2)).toBe(3);
    expect(partsForHousehold("couple", 3)).toBe(4);
  });
  it("couple RNI €50,000: IR brut €2,948, décote €149, IR €2,799 (kohenavocats example)", () => {
    const r = incomeTaxAnnualFR({ rni: 50000, household: "couple" });
    expect(r.parts).toBe(2);
    expect(r.irBrut).toBe(2948);
    expect(r.decoteAmount).toBe(149);
    expect(r.irNet).toBe(2799);
    expect(r.qfCapped).toBe(false);
  });
  it("couple + 2 children RNI €60,000: QF applies fully, décote → IR €2,543", () => {
    const r = incomeTaxAnnualFR({ rni: 60000, household: "couple", children: 2 });
    expect(r.parts).toBe(3);
    expect(r.irBrut).toBe(2772);
    expect(r.qfCapped).toBe(false);
    expect(r.decoteAmount).toBe(229);
    expect(r.irNet).toBe(2543);
  });
  it("couple + 2 children RNI €80,000: QF cap binds — IR €6,594 (10,208 − 3,614)", () => {
    const r = incomeTaxAnnualFR({ rni: 80000, household: "couple", children: 2 });
    expect(r.parts).toBe(3);
    expect(r.qfCapped).toBe(true);
    expect(r.qfCapAmount).toBe(1622); // advantage 5,236 − cap 3,614
    expect(r.irBrut).toBe(6594);
    expect(r.irNet).toBe(6594);
  });
  it("single parent, 1 child, RNI €35,000: parent-isolé cap €4,262 does not bind, IR €988", () => {
    const r = incomeTaxAnnualFR({ rni: 35000, household: "single-parent", children: 1 });
    expect(r.parts).toBe(2);
    expect(r.irBrut).toBe(1298);
    expect(r.qfCapped).toBe(false);
    expect(r.decoteAmount).toBe(310);
    expect(r.irNet).toBe(988);
  });
  it("décote: single €897 − 45.25% × IR brut below €1,982; couple €1,483 below €3,277", () => {
    // €897 − 45.25% × €500 = €670.75, but the décote is capped at the
    // tax due (CGI art. 197: "dans la limite de son montant"), so €500.
    expect(decote(500, "single")).toBe(500);
    expect(decote(1500, "single")).toBeCloseTo(218.25, 2);
    expect(decote(1982, "single")).toBe(0);
    expect(decote(2948, "couple")).toBeCloseTo(149.03, 2);
    expect(decote(3277, "couple")).toBe(0);
  });
});

describe("employee contributions (monthly)", () => {
  it("Ex. 1: €3,750 brut/mo non-cadre → €781.51 deductions, net avant impôt €2,968.49", () => {
    const c = employeeContributionsMonthly(3750, false);
    expect(c.vieillessePlafonnee).toBe(258.75);
    expect(c.vieillesseDeplafonnee).toBe(15);
    expect(c.retraiteComplementaire).toBe(150.38); // Agirc-Arrco 3.15% + CEG 0.86% = 4.01%
    expect(c.apec).toBe(0);
    expect(c.csg).toBe(338.96);
    expect(c.csgDeductible).toBe(250.54);
    expect(c.csgNonDeductible).toBe(88.43);
    expect(c.crds).toBe(18.42);
    expect(c.total).toBe(781.51);
    expect(c.netAvantImpot).toBe(2968.49);
    expect(c.netImposable).toBe(3075.34);
  });
  it("Ex. 2: SMIC €1,823.03 brut/mo → €379.92 deductions, net €1,443.11 (official SMIC net)", () => {
    const c = employeeContributionsMonthly(1823.03, false);
    expect(c.total).toBe(379.92);
    expect(c.netAvantImpot).toBe(1443.11);
    // Net imposable €1,495.06 here vs €1,495.05 in the research file —
    // a €0.01 monthly-rounding difference; the IR result (€0) is unaffected.
    expect(c.netImposable).toBe(1495.06);
  });
  it("cadre at €5,000/mo: APEC 0.024% (€1.20) and tranche 2 retraite (9.86%)", () => {
    const c = employeeContributionsMonthly(5000, true);
    expect(c.vieillessePlafonnee).toBe(276.35);
    expect(c.vieillesseDeplafonnee).toBe(20);
    expect(c.retraiteComplementaire).toBe(258.71); // 4.01% × €4,005 + 9.86% × €995
    expect(c.apec).toBe(1.2);
    expect(c.csg).toBe(451.95);
    expect(c.crds).toBe(24.56);
    expect(c.total).toBe(1032.77);
    expect(c.netAvantImpot).toBe(3967.23);
    expect(c.netImposable).toBe(4109.69);
  });
});

describe("SMIC 2026 — date-aware (three steps)", () => {
  it("Jan–May €1,823.03, Jun–Nov €1,867.02, Dec €1,897.35", () => {
    expect(smicMonthlyBrut(1)).toBe(1823.03);
    expect(smicMonthlyBrut(5)).toBe(1823.03);
    expect(smicMonthlyBrut(6)).toBe(1867.02);
    expect(smicMonthlyBrut(11)).toBe(1867.02);
    expect(smicMonthlyBrut(12)).toBe(1897.35);
  });
});

describe("PAS taux neutre grid (métropole, from 1 May 2026)", () => {
  it("0% below €1,635; 0.5% at €1,635; 7.5% at €3,075.34; 43% at €55,558+", () => {
    expect(pasDefaultRate(1634)).toBe(0);
    expect(pasDefaultRate(1635)).toBe(0.005);
    expect(pasDefaultRate(3075.34)).toBe(0.075);
    expect(pasDefaultRate(55558)).toBe(0.43);
    expect(pasDefaultRate(100000)).toBe(0.43);
  });
});

describe("overtime — banded premium, never a flat 1.5×", () => {
  it("10 h/week at €20/h: 8 h at 1.25× + 2 h at 1.5× = €13,520/yr, premium €3,120/yr", () => {
    const ot = overtimePayFR({ hourlyRate: 20, overtimeHoursWeekly: 10 });
    expect(ot.overtimeHoursAnnual).toBe(520);
    expect(ot.overtimePayAnnual).toBe(13520);
    expect(ot.overtimePremiumAnnual).toBe(3120);
  });
  it("5 h/week at €20/h: all in the first band (1.25×)", () => {
    const ot = overtimePayFR({ hourlyRate: 20, overtimeHoursWeekly: 5 });
    expect(ot.overtimePayAnnual).toBe(6500);
    expect(ot.overtimePremiumAnnual).toBe(1300);
  });
  it("0 h/week: no overtime pay", () => {
    const ot = overtimePayFR({ hourlyRate: 20, overtimeHoursWeekly: 0 });
    expect(ot.overtimePayAnnual).toBe(0);
    expect(ot.overtimePremiumAnnual).toBe(0);
  });
});

describe("FR-1 worked example — single, non-cadre, €45,000/yr (research §2.12)", () => {
  const r = calculatePaycheck({
    countryCode: "FR", taxYear: 2026, filingStatus: "single",
    annualGross: 45000, frequency: "monthly",
    frHousehold: "single", frCadre: false, frPasMode: "personnalise",
  });
  it("matches the research vector: net après impôt €2,712.82/mo", () => {
    expect(r.datasetVersion).toBe(FR_2026_DATASET_VERSION);
    expect(r.frParts).toBe(1);
    expect(r.frIrAnnual).toBe(3068);
    expect(r.frPasPersonnaliseMonthly).toBe(255.67);
    expect(r.frPasNeutreMonthly).toBe(230.65);
    expect(r.netPerPeriod).toBe(2712.82);
    // Annual net €32,553.84 here vs €32,553.80 in the research file —
    // €0.04 of monthly rounding: the PAS actually withheld each month
    // is €255.67 (rounded), so €255.67 × 12 = €3,068.04 is paid over
    // the year and regularised against the €3,068 IR on the return.
    expect(r.netAnnual).toBe(32553.84);
    expect(r.frNetImposableAnnual).toBe(36904.08);
    expect(r.frRniAnnual).toBe(33214);
  });
  it("shows the PAS neutre figure as a separate line", () => {
    const neutre = r.lines.find((l) => l.label.includes("taux neutre"));
    expect(neutre).toBeDefined();
    expect(neutre!.amountPerPeriod).toBe(230.65);
  });
});

describe("FR-2 worked example — SMIC full-time, Jan–May 2026", () => {
  const r = calculatePaycheck({
    countryCode: "FR", taxYear: 2026, filingStatus: "single",
    annualGross: 1823.03 * 12, frequency: "monthly",
    frHousehold: "single", frCadre: false, frMonth: 3,
  });
  it("matches the official SMIC net €1,443.11/mo, IR €0 (décote absorbs it)", () => {
    expect(r.frIrAnnual).toBe(0);
    expect(r.frPasPersonnaliseMonthly).toBe(0);
    expect(r.frPasNeutreMonthly).toBe(0);
    expect(r.netPerPeriod).toBe(1443.11);
    expect(r.frRniAnnual).toBe(16147);
  });
});

describe("France adapter — behaviour", () => {
  it("QF cap binds through the adapter: couple + 2 children, €120,000", () => {
    const r = calculatePaycheck({
      countryCode: "FR", taxYear: 2026, filingStatus: "single",
      annualGross: 120000, frequency: "monthly",
      frHousehold: "couple", frChildren: 2,
    });
    expect(r.frParts).toBe(3);
    expect(r.frQfCapped).toBe(true);
    expect(r.frIrAnnual).toBe(9369);
  });
  it("overtime IR exemption is capped at €7,500/yr", () => {
    const r = calculatePaycheck({
      countryCode: "FR", taxYear: 2026, filingStatus: "single",
      annualGross: 45000, frequency: "monthly",
      frHousehold: "single",
      frOtHoursWeekly: 10, frOtHourlyRate: 20,
    });
    expect(r.grossAnnual).toBe(58520); // €45,000 base + €13,520 overtime pay
    expect(r.frOtExemptAnnual).toBe(7500);
    expect(r.warnings.some((w) => w.includes("L241-17"))).toBe(true);
  });
  it("PAS neutre mode: net après impôt uses the default grid rate", () => {
    const r = calculatePaycheck({
      countryCode: "FR", taxYear: 2026, filingStatus: "single",
      annualGross: 45000, frequency: "monthly",
      frHousehold: "single", frPasMode: "neutre",
    });
    expect(r.netPerPeriod).toBe(2737.84); // €2,968.49 − €230.65
  });
  it("warns when the month is before the May 2026 PAS grid", () => {
    const r = calculatePaycheck({
      countryCode: "FR", taxYear: 2026, filingStatus: "single",
      annualGross: 45000, frequency: "monthly",
      frHousehold: "single", frMonth: 2,
    });
    expect(r.warnings.some((w) => w.includes("1 May 2026"))).toBe(true);
  });
  it("wrong tax year and semimonthly pay throw", () => {
    expect(() => calculatePaycheck({ countryCode: "FR", taxYear: 2027, filingStatus: "single", annualGross: 45000, frequency: "monthly" })).toThrow(/2026 only/);
    expect(() => calculatePaycheck({ countryCode: "FR", taxYear: 2026, filingStatus: "single", annualGross: 45000, frequency: "semimonthly" })).toThrow(/monthly/);
  });
});
