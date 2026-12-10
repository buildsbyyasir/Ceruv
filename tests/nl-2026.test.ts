/**
 * Netherlands 2026 (nl-2026.1) — worked examples from
 * ~/workspace/ceruv/research/countries/eu-de-fr-nl-it-es.md §3.8,
 * cross-checked against nettorekenaar.nl in the research file, and
 * against the Belastingdienst Table 1 (brackets) and Table 2a/2b
 * (tax credits), re-read directly on 2026-12-10 in this build.
 *
 * Both worked examples are stated on the TAXABLE wage (i.e. the
 * salary including vakantiegeld); the incl./excl. toggle is tested
 * separately below.
 */

import { describe, expect, it } from "vitest";
import { calculatePaycheck } from "../src/lib/tax/engine";
import {
  algemeneHeffingskorting,
  arbeidskorting,
  box1TaxAnnualNL,
  employerZvwAnnual,
  incomeTaxAnnualNL,
  overtimePayNL,
  ruling30TaxableWage,
  vakantiegeldAnnual,
  vakantiegeldInsideAnnual,
  NL_2026_DATASET_VERSION,
} from "../src/lib/tax/nl-2026";

const nl = (overrides: Record<string, unknown> = {}) => ({
  countryCode: "NL" as const,
  taxYear: 2026,
  filingStatus: "single" as const, // The Netherlands has no filing status; the NL adapter ignores this.
  annualGross: 60000,
  frequency: "monthly" as const,
  ...overrides,
});

describe("worked example NL-1 — €60,000 incl. vakantiegeld", () => {
  it("tax €15,906.47, net €44,093.53/yr (€3,674.46/mo average)", () => {
    const r = calculatePaycheck(nl());
    expect(r.country).toBe("NL");
    expect(r.datasetVersion).toBe(NL_2026_DATASET_VERSION);
    expect(r.nlTaxableWage).toBe(60000);
    expect(r.nlBox1TaxAnnual).toBeCloseTo(21832.22, 2);
    expect(r.nlAlgemeneAnnual).toBeCloseTo(1178.71, 2);
    expect(r.nlArbeidskortingAnnual).toBeCloseTo(4747.04, 2);
    expect(r.annualFederalLiability).toBeCloseTo(15906.47, 2);
    expect(r.netAnnual).toBeCloseTo(44093.53, 2);
    expect(r.netPerPeriod).toBeCloseTo(3674.46, 2);
    // Marginal rate ~50.5%: 37.56% Box 1 + 6.398% algemene phase-out + 6.510% arbeidskorting phase-out.
    expect(r.marginalRate).toBeCloseTo(0.5047, 4);
    expect(r.effectiveRate).toBeCloseTo(0.2651, 4);
  });
  it("Box 1 splits €13,900.67 / €7,931.55 across the two brackets", () => {
    const box = box1TaxAnnualNL({ taxableWage: 60000 });
    expect(box.bracket1).toBeCloseTo(13900.67, 2);
    expect(box.bracket2).toBeCloseTo(7931.55, 2);
    expect(box.bracket3).toBe(0);
    expect(box.total).toBeCloseTo(21832.22, 2);
  });
});

describe("worked example NL-2 — €36,000 (taxable wage)", () => {
  it("tax €4,657.75, net €31,342.25/yr (€2,611.85/mo average)", () => {
    const r = calculatePaycheck(nl({ annualGross: 36000 }));
    expect(r.nlBox1TaxAnnual).toBeCloseTo(12870, 2);
    expect(r.nlAlgemeneAnnual).toBeCloseTo(2714.23, 2);
    expect(r.nlArbeidskortingAnnual).toBeCloseTo(5498.02, 2);
    expect(r.annualFederalLiability).toBeCloseTo(4657.75, 2);
    expect(r.netAnnual).toBeCloseTo(31342.25, 2);
    expect(r.netPerPeriod).toBeCloseTo(2611.85, 2);
    // Marginal at €36,000: 35.75% + 6.398% phase-out − 1.950% accrual = 40.20%.
    expect(r.marginalRate).toBeCloseTo(0.402, 3);
  });
});

describe("vakantiegeld incl./excl. toggle", () => {
  it("€36,000 EXCLUDING vakantiegeld → taxable €38,880, tax €5,815.45, net €33,064.55", () => {
    // Algemene: €3,115 − 6.398% × €9,144 (€585.03) = €2,529.97; arbeidskorting €5,554.18.
    const r = calculatePaycheck(nl({ annualGross: 36000, nlVakantiegeldIncluded: false }));
    expect(r.grossAnnual).toBeCloseTo(38880, 2);
    expect(r.nlVakantiegeldAnnual).toBeCloseTo(2880, 2);
    expect(r.nlTaxableWage).toBeCloseTo(38880, 2);
    expect(r.annualFederalLiability).toBeCloseTo(5815.45, 2);
    expect(r.netAnnual).toBeCloseTo(33064.55, 2);
  });
  it("€60,000 INCLUDING vakantiegeld contains €4,444.44 of vakantiegeld (gross × 8/108)", () => {
    const r = calculatePaycheck(nl());
    expect(r.nlVakantiegeldAnnual).toBeCloseTo(4444.44, 2);
  });
  it("8% of the base salary, and the 8/108 split of an inclusive salary", () => {
    expect(vakantiegeldAnnual(36000)).toBe(2880);
    expect(vakantiegeldInsideAnnual(60000)).toBeCloseTo(4444.44, 2);
  });
  it("warns above the 3× minimum-wage ceiling (€7,011/month), where the statutory 8% is no longer guaranteed", () => {
    const r = calculatePaycheck(nl({ annualGross: 90000, nlVakantiegeldIncluded: false }));
    expect(r.warnings.some((w) => w.includes("7.011"))).toBe(true);
    const below = calculatePaycheck(nl({ annualGross: 60000, nlVakantiegeldIncluded: false }));
    expect(below.warnings.some((w) => w.includes("7.011"))).toBe(false);
  });
});

describe("heffingskortingen (tax credits)", () => {
  it("algemene: €3,115 to €29,736, phasing out 6.398%, €0 at €78,426", () => {
    expect(algemeneHeffingskorting(0)).toBe(3115);
    expect(algemeneHeffingskorting(29736)).toBe(3115);
    expect(algemeneHeffingskorting(60000)).toBeCloseTo(1178.71, 2);
    expect(algemeneHeffingskorting(78426)).toBe(0);
    expect(algemeneHeffingskorting(200000)).toBe(0);
  });
  it("arbeidskorting: €996 at €11,965, €5,300 at €25,845, max €5,685 at €45,592, €0 at €132,920", () => {
    expect(arbeidskorting(0)).toBe(0);
    expect(arbeidskorting(11965)).toBeCloseTo(996, 1);
    expect(arbeidskorting(25845)).toBeCloseTo(5300, 1);
    expect(arbeidskorting(45592)).toBe(5685);
    expect(arbeidskorting(60000)).toBeCloseTo(4747.04, 2);
    expect(arbeidskorting(132920)).toBe(0);
    expect(arbeidskorting(200000)).toBe(0);
  });
  it("tax is floored at €0: €10,000 pays no Box 1 tax (credits exceed the bill)", () => {
    const r = calculatePaycheck(nl({ annualGross: 10000 }));
    expect(r.annualFederalLiability).toBe(0);
    expect(r.netAnnual).toBe(10000);
  });
});

describe("AOW age", () => {
  it("at AOW age all year, €60,000: bracket 1 at 17.85%, tax €8,946.42, net €51,053.58", () => {
    const r = calculatePaycheck(nl({ nlAowStatus: "at-aow" }));
    expect(r.nlBox1TaxAnnual).toBeCloseTo(14872.17, 2);
    expect(r.annualFederalLiability).toBeCloseTo(8946.42, 2);
    expect(r.netAnnual).toBeCloseTo(51053.58, 2);
  });
  it("born before 1 Jan 1946, €60,000: bracket 1 runs to €41,123, tax €8,504.91, net €51,495.09", () => {
    const r = calculatePaycheck(nl({ nlAowStatus: "born-before-1946" }));
    expect(r.nlBox1TaxAnnual).toBeCloseTo(14430.66, 2);
    expect(r.annualFederalLiability).toBeCloseTo(8504.91, 2);
    expect(r.netAnnual).toBeCloseTo(51495.09, 2);
  });
  it("reaching AOW age during 2026 throws — the month-dependent first-bracket table is unverified", () => {
    expect(() => calculatePaycheck(nl({ nlAowStatus: "transition" }))).toThrow(/transition/i);
  });
});

describe("pension (input only, never a default)", () => {
  it("€60,000 with a €3,000 pension contribution: taxable €57,000, tax €14,392.43, net €42,607.57", () => {
    const r = calculatePaycheck(nl({ nlPensionAnnual: 3000 }));
    expect(r.nlTaxableWage).toBe(57000);
    expect(r.nlPensionAnnual).toBe(3000);
    expect(r.annualFederalLiability).toBeCloseTo(14392.43, 2);
    expect(r.netAnnual).toBeCloseTo(42607.57, 2);
  });
  it("pension cannot exceed the gross salary", () => {
    expect(() => calculatePaycheck(nl({ nlPensionAnnual: 60001 }))).toThrow(/pension/i);
  });
});

describe("30% ruling (optional toggle, never a default)", () => {
  it("€100,000 with the ruling: €30,000 tax-free, taxable €70,000, tax €20,953.27, net €79,046.73", () => {
    const r = calculatePaycheck(nl({ annualGross: 100000, nlRuling30: true }));
    expect(r.nlRuling30TaxFreeAnnual).toBe(30000);
    expect(r.nlTaxableWage).toBe(70000);
    expect(r.annualFederalLiability).toBeCloseTo(20953.27, 2);
    expect(r.netAnnual).toBeCloseTo(79046.73, 2);
  });
  it("€60,000 with the ruling throws — taxable wage €42,000 is below the €48,013 threshold", () => {
    expect(() => calculatePaycheck(nl({ nlRuling30: true }))).toThrow(/30% ruling does not apply/);
  });
  it("under-30 master's threshold is €36,497: €60,000 qualifies there (taxable €42,000)", () => {
    const r = calculatePaycheck(nl({ nlRuling30: true, nlRuling30Under30Masters: true }));
    expect(r.nlTaxableWage).toBe(42000);
  });
  it("the €78,600 WNT cap binds at €300,000 (tax-free €78,600, taxable €221,400)", () => {
    const ruling = ruling30TaxableWage({ grossAnnual: 300000 });
    expect(ruling.taxFreeAmount).toBe(78600);
    expect(ruling.taxableWage).toBe(221400);
    expect(ruling.capped).toBe(true);
    const r = calculatePaycheck(nl({ annualGross: 300000, nlRuling30: true }));
    expect(r.nlRuling30TaxFreeAnnual).toBe(78600);
    expect(r.warnings.some((w) => w.includes("€78,600"))).toBe(true);
  });
});

describe("overtime — no statutory premium", () => {
  it("€20/h, 5 h/week at 1.5×: overtime pay €7,800/yr, premium €2,600/yr", () => {
    const ot = overtimePayNL({ hourlyRate: 20, overtimeHoursWeekly: 5, multiplier: 1.5 });
    expect(ot.overtimePayAnnual).toBe(7800);
    expect(ot.overtimePremiumAnnual).toBe(2600);
    expect(ot.overtimeHoursAnnual).toBe(260);
  });
  it("default multiplier is 1.0 — no premium unless the contract/CAO says so", () => {
    const ot = overtimePayNL({ hourlyRate: 20, overtimeHoursWeekly: 5 });
    expect(ot.overtimePayAnnual).toBe(5200);
    expect(ot.overtimePremiumAnnual).toBe(0);
  });
  it("a multiplier below 1.0 throws", () => {
    expect(() => overtimePayNL({ hourlyRate: 20, overtimeHoursWeekly: 5, multiplier: 0.5 })).toThrow(/1\.0/);
  });
  it("overtime pay is ordinary taxable pay: €60,000 + 5 h/week at 1.5× on €20/h", () => {
    const r = calculatePaycheck(nl({ nlOtHoursWeekly: 5, nlOtHourlyRate: 20, nlOtMultiplier: 1.5 }));
    expect(r.grossAnnual).toBeCloseTo(67800, 2);
    expect(r.nlTaxableWage).toBeCloseTo(67800, 2);
  });
});

describe("employer costs — never deducted from net", () => {
  it("Zvw werkgeversheffing 6.10%: €3,660 on €60,000; capped at €4,843.95 above €79,409", () => {
    expect(employerZvwAnnual(60000)).toBe(3660);
    expect(employerZvwAnnual(100000)).toBeCloseTo(4843.95, 2);
    const r = calculatePaycheck(nl());
    expect(r.nlEmployerZvwAnnual).toBe(3660);
    expect(r.netAnnual).toBeCloseTo(44093.53, 2);
  });
  it("no Zvw 4.85% employee deduction and no WW/WIA employee deduction anywhere in the lines", () => {
    const r = calculatePaycheck(nl());
    expect(r.lines.some((l) => l.label.includes("Zvw") && l.kind !== "info")).toBe(false);
    expect(r.lines.some((l) => /WW|WIA/.test(l.label))).toBe(false);
  });
});

describe("frequencies, warnings and guards", () => {
  it("monthly, 4-weekly and weekly are the Dutch frequencies; semimonthly throws", () => {
    const monthly = calculatePaycheck(nl());
    expect(monthly.periodsPerYear).toBe(12);
    const fourWeekly = calculatePaycheck(nl({ frequency: "four-weekly" }));
    expect(fourWeekly.periodsPerYear).toBe(13);
    expect(fourWeekly.netPerPeriod).toBeCloseTo(44093.53 / 13, 2);
    const weekly = calculatePaycheck(nl({ frequency: "weekly" }));
    expect(weekly.periodsPerYear).toBe(52);
    expect(() => calculatePaycheck(nl({ frequency: "semimonthly" }))).toThrow(/not a Netherlands pay frequency/);
  });
  it("monthly net is the annual net ÷ 12 (average) — the vakantiegeld arrives as a lump sum, and the result says so", () => {
    const r = calculatePaycheck(nl());
    expect(r.warnings.some((w) => w.includes("lump sum"))).toBe(true);
    expect(r.warnings.some((w) => w.includes("loonheffing"))).toBe(true);
  });
  it("wrong tax year throws — 2027 figures are not law, no 2027 mode", () => {
    expect(() => calculatePaycheck(nl({ taxYear: 2027 }))).toThrow(/2026 only/);
  });
  it("negative gross throws", () => {
    expect(() => calculatePaycheck(nl({ annualGross: -1 }))).toThrow(/non-negative/);
  });
  it("incomeTaxAnnualNL: €60,000 gives the NL-1 figures directly", () => {
    const t = incomeTaxAnnualNL({ taxableWage: 60000 });
    expect(t.taxBeforeCredits).toBeCloseTo(21832.22, 2);
    expect(t.algemene).toBeCloseTo(1178.71, 2);
    expect(t.arbeidskorting).toBeCloseTo(4747.04, 2);
    expect(t.tax).toBeCloseTo(15906.47, 2);
    expect(t.marginalRate).toBeCloseTo(0.5047, 4);
  });
});
