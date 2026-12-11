/**
 * Tier C state paycheck tests (2026).
 *
 * Vectors are the worked examples in ~/workspace/ceruv/usa-50/packages/:
 *  #01 Texas (worked-examples.md), #02 Florida (worked-examples.md),
 *  #06 Illinois (worked-examples.md), #11 Georgia (worked-examples.md),
 *  #14 Colorado (worked-examples.md).
 *
 * Rounding (same convention as Tier A/B tests): annual lines are
 * asserted exactly. Per-paycheck lines are annual ÷ periods rounded
 * half-up to the cent, and net per paycheck is gross per paycheck minus
 * the sum of the rounded per-paycheck lines, so displayed lines always
 * add up. That can differ by $0.01–$0.02 from net-annual ÷ periods —
 * the worked examples themselves disclose this drift; where it occurs
 * the test asserts the line-based figure and says so.
 *
 * For high earners above the Social Security wage base, net per
 * paycheck is the FIRST paycheck's net (full Social Security, no
 * Additional Medicare yet) — the worked examples' per-period net for
 * those vectors is the annual ÷ periods average, which hides the
 * mid-year cap crossovers. Annual net is asserted exactly in all cases.
 */
import { describe, expect, it } from "vitest";
import {
  CO_SOURCES,
  coloradoLiability,
  coloradoPaycheck,
  coloradoTaxableIncome,
  FL_SOURCES,
  floridaPaycheck,
  GA_SOURCES,
  georgiaLiability,
  georgiaPaycheck,
  georgiaTaxableIncome,
  IL_SOURCES,
  illinoisPaycheck,
  illinoisWithholdingPerPeriod,
  texasPaycheck,
  TX_SOURCES,
  US_STATES_C_DATASET_VERSION,
  US_STATES_C_TAX_YEAR,
  US_STATES_C_VERIFIED_AT,
} from "../src/lib/tax/us-states-c";

const close = (a: number, b: number, tol = 0.02) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

describe("Tier C metadata", () => {
  it("dataset version / tax year / verified date", () => {
    expect(US_STATES_C_DATASET_VERSION).toBe("us-states-c-2026.1");
    expect(US_STATES_C_TAX_YEAR).toBe(2026);
    expect(US_STATES_C_VERIFIED_AT).toBe("2026-12-11");
  });
  it("every state exports at least one official source URL", () => {
    for (const sources of [TX_SOURCES, FL_SOURCES, IL_SOURCES, GA_SOURCES, CO_SOURCES]) {
      expect(sources.length).toBeGreaterThanOrEqual(1);
      for (const s of sources) expect(s.url).toMatch(/^https:\/\//);
    }
  });
});

describe("Texas (#01, $0 state tax)", () => {
  it("Ex 1: $52,000 single biweekly — federal $156.15, state $0, net $1,690.85", () => {
    const r = texasPaycheck({ grossAnnual: 52000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(4060);
    expect(r.federalWithholdingPerPeriod).toBe(156.15);
    expect(r.stateTaxAnnual).toBe(0);
    expect(r.stateTaxPerPeriod).toBe(0);
    expect(r.stateTaxKind).toBe("withholding");
    expect(r.netPerPeriod).toBe(1690.85);
    expect(r.netAnnual).toBe(43962);
    expect(r.lines.find((l) => l.label.startsWith("Texas"))?.note).toContain("another state");
  });
  it("Ex 2: $104,000 MFJ biweekly — federal $312.31, state $0, net $3,381.69", () => {
    const r = texasPaycheck({ grossAnnual: 104000, frequency: "biweekly", status: "married-joint" });
    expect(r.federalWithholdingAnnual).toBe(8120);
    expect(r.federalWithholdingPerPeriod).toBe(312.31);
    expect(r.stateTaxAnnual).toBe(0);
    expect(r.netPerPeriod).toBe(3381.69);
    expect(r.netAnnual).toBe(87924);
  });
  it("T5 zero-tax floor: $15,000 single biweekly — federal $0, SS $35.77, Medicare $8.37, net $532.78", () => {
    const r = texasPaycheck({ grossAnnual: 15000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingPerPeriod).toBe(0);
    expect(r.socialSecurityPerPeriod).toBe(35.77);
    expect(r.medicarePerPeriod).toBe(8.37);
    expect(r.netPerPeriod).toBe(532.78);
  });
});

describe("Florida (#02, $0 state tax)", () => {
  it("Ex 1: $60,000 single biweekly — federal $193.08, state $0, net $1,938.07 / $50,390.00", () => {
    const r = floridaPaycheck({ grossAnnual: 60000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(5020);
    expect(r.federalWithholdingPerPeriod).toBe(193.08);
    expect(r.socialSecurityPerPeriod).toBe(143.08);
    expect(r.medicarePerPeriod).toBe(33.46);
    expect(r.stateTaxAnnual).toBe(0);
    expect(r.stateTaxPerPeriod).toBe(0);
    expect(r.stateTaxKind).toBe("withholding");
    expect(r.netPerPeriod).toBe(1938.07);
    expect(r.netAnnual).toBe(50390);
    // Local-$0 is UNVERIFIED officially: the note must say "not modelled", never present it as verified.
    expect(r.lines.find((l) => l.label.startsWith("Florida"))?.note).toContain("not been verified");
  });
  it("Ex 3: $30/hr × 45 hrs/wk ($74,100) single weekly — federal $143.69, net $1,172.30 / $60,959.35", () => {
    const r = floridaPaycheck({ grossAnnual: 74100, frequency: "weekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(7472);
    expect(r.federalWithholdingPerPeriod).toBe(143.69);
    expect(r.socialSecurityPerPeriod).toBe(88.35);
    expect(r.medicarePerPeriod).toBe(20.66);
    expect(r.netPerPeriod).toBe(1172.3);
    expect(r.netAnnual).toBe(60959.35);
  });
  it("Ex 2: $250,000 single biweekly — SS capped $11,439, Addl Medicare $450, net annual $183,182.00", () => {
    const r = floridaPaycheck({ grossAnnual: 250000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(51304);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.additionalMedicareAnnual).toBe(450);
    expect(r.netAnnual).toBe(183182);
    expect(r.ssCapPaycheck).toBe(20);
    // First-paycheck net (full SS, no Additional Medicare yet); the worked
    // example's $7,045.46 is the annual ÷ 26 average.
    expect(r.netPerPeriod).toBe(6906.58);
  });
});

describe("Illinois (#06, flat 4.95% withholding)", () => {
  it("IL-700-T: $2,500 biweekly, 1 allowance → $118.18; 0 allowances → $123.75", () => {
    expect(illinoisWithholdingPerPeriod({ grossPerPeriod: 2500, frequency: "biweekly" })).toBe(118.18);
    expect(illinoisWithholdingPerPeriod({ grossPerPeriod: 2500, frequency: "biweekly", exemptions: 0 })).toBe(123.75);
  });
  it("Ex 1: $65,000 single biweekly, 1 allowance — IL $118.18, net $1,974.42", () => {
    const r = illinoisPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingPerPeriod).toBe(216.15);
    expect(r.stateTaxPerPeriod).toBe(118.18);
    expect(r.stateTaxAnnual).toBe(3072.68);
    expect(r.stateTaxKind).toBe("withholding");
    expect(r.illinoisTaxablePerPeriod).toBe(2387.5);
    expect(r.netPerPeriod).toBe(1974.42);
    // Annual $51,334.82 governs (annual lines); the worked example's
    // per-paycheck × 26 net is $51,334.92 and its unrounded annual net
    // $51,334.79 — $0.10 federal + $0.03 Illinois rounding drift.
    expect(r.netAnnual).toBe(51334.82);
  });
  it("Ex 2: $220,000 single biweekly, early paycheck — IL $413.28, net $5,796.95", () => {
    const r = illinoisPaycheck({ grossAnnual: 220000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingPerPeriod).toBe(1604);
    expect(r.socialSecurityPerPeriod).toBe(524.62);
    expect(r.medicarePerPeriod).toBe(122.69);
    expect(r.stateTaxPerPeriod).toBe(413.28);
    expect(r.stateTaxAnnual).toBe(10745.28);
    expect(r.netPerPeriod).toBe(5796.95);
    expect(r.ssCapPaycheck).toBe(22);
    // Worked example's unrounded-basis annual net is $152,741.79
    // (IL $10,745.21); the engine's annual is per-period-rounded IL.
    expect(r.netAnnual).toBe(152741.72);
  });
  it("Ex 3: $20/hr + 5 OT hrs/wk ($49,400) single weekly — IL $44.24, net $761.00", () => {
    const r = illinoisPaycheck({ grossAnnual: 49400, frequency: "weekly", status: "single" });
    expect(r.federalWithholdingPerPeriod).toBe(72.08);
    expect(r.stateTaxPerPeriod).toBe(44.24);
    expect(r.stateTaxAnnual).toBe(2300.48);
    expect(r.netPerPeriod).toBe(761);
    // Annual $39,572.42 governs (annual lines: Medicare $716.30 = 1.45% ×
    // $49,400). The worked example's per-week × 52 net is $39,572.00
    // (weekly Medicare $13.78 × 52 = $716.56) — $0.42 rounding drift.
    expect(r.netAnnual).toBe(39572.42);
  });
  it("exemption cliff is a return note, not withholding: $260,000 single still withholds on the allowance", () => {
    const r = illinoisPaycheck({ grossAnnual: 260000, frequency: "biweekly", status: "single" });
    expect(r.stateTaxPerPeriod).toBeGreaterThan(0);
    expect(r.warnings.some((w) => w.includes("disappears entirely") && w.includes("return rule"))).toBe(true);
  });
});

describe("Georgia (#11, flat 4.99% liability)", () => {
  it("boundaries: $15,000 single → GA $0; $16,100 single → GA $54.89", () => {
    expect(georgiaTaxableIncome(15000, "single")).toBe(0);
    expect(georgiaLiability(15000, "single")).toBe(0);
    expect(georgiaTaxableIncome(16100, "single")).toBe(1100);
    expect(georgiaLiability(16100, "single")).toBe(54.89);
  });
  it("Ex 1: $60,000 single biweekly — GA $2,245.50, net $1,851.70 / $48,144.50", () => {
    const r = georgiaPaycheck({ grossAnnual: 60000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(5020);
    expect(r.georgiaTaxableIncome).toBe(45000);
    expect(r.stateTaxAnnual).toBe(2245.5);
    expect(r.stateTaxPerPeriod).toBe(86.37);
    expect(r.stateTaxKind).toBe("liability");
    expect(r.netPerPeriod).toBe(1851.7);
    expect(r.netAnnual).toBe(48144.5);
  });
  it("Ex 2: $120,000 MFJ biweekly, 2 dependents — GA $3,992.00, net $3,722.62 / $96,788.00", () => {
    const r = georgiaPaycheck({ grossAnnual: 120000, frequency: "biweekly", status: "married-joint", dependents: 2 });
    expect(r.federalWithholdingAnnual).toBe(10040);
    expect(r.georgiaTaxableIncome).toBe(80000);
    expect(r.stateTaxAnnual).toBe(3992);
    expect(r.stateTaxPerPeriod).toBe(153.54);
    expect(r.netPerPeriod).toBe(3722.62);
    expect(r.netAnnual).toBe(96788);
  });
  it("Ex 4: $25/hr + 5 OT hrs/wk ($61,750) single weekly — GA $2,332.83, net $951.21 / $49,463.29", () => {
    const r = georgiaPaycheck({ grossAnnual: 61750, frequency: "weekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(5230);
    expect(r.georgiaTaxableIncome).toBe(46750);
    expect(r.stateTaxAnnual).toBe(2332.83);
    expect(r.stateTaxPerPeriod).toBe(44.86);
    expect(r.netPerPeriod).toBe(951.21);
    expect(r.netAnnual).toBe(49463.29);
  });
  it("Ex 3: $250,000 single biweekly — GA $11,726.50, SS capped $11,439, net annual $171,455.50", () => {
    const r = georgiaPaycheck({ grossAnnual: 250000, frequency: "biweekly", status: "single" });
    expect(r.stateTaxAnnual).toBe(11726.5);
    expect(r.stateTaxPerPeriod).toBe(451.02);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.additionalMedicareAnnual).toBe(450);
    expect(r.netAnnual).toBe(171455.5);
    // First-paycheck net; the worked example's $6,594.44 is annual ÷ 26.
    expect(r.netPerPeriod).toBe(6455.56);
    expect(r.ssCapPaycheck).toBe(20);
  });
});

describe("Colorado (#14, flat 4.4% liability on federal taxable income)", () => {
  it("Ex 1: $65,000 single biweekly — CO $2,151.60, net annual $52,255.90", () => {
    const r = coloradoPaycheck({ grossAnnual: 65000, frequency: "biweekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(5620);
    expect(r.coloradoTaxableIncome).toBe(48900);
    expect(r.stateTaxAnnual).toBe(2151.6);
    expect(r.stateTaxPerPeriod).toBe(82.75);
    expect(r.stateTaxKind).toBe("liability");
    expect(r.netAnnual).toBe(52255.9);
    // Line-based net per paycheck $2,009.85; the worked example's $2,009.84
    // is annual ÷ 26 rounded (1¢ drift, disclosed in the package).
    expect(r.netPerPeriod).toBe(2009.85);
    close(r.netPerPeriod, 2009.84);
  });
  it("Ex 2: $120,000 MFJ monthly — CO $3,863.20, net $8,076.40 / $96,916.80", () => {
    const r = coloradoPaycheck({ grossAnnual: 120000, frequency: "monthly", status: "married-joint" });
    expect(r.federalWithholdingAnnual).toBe(10040);
    expect(r.federalWithholdingPerPeriod).toBe(836.67);
    expect(r.coloradoTaxableIncome).toBe(87800);
    expect(r.stateTaxAnnual).toBe(3863.2);
    expect(r.stateTaxPerPeriod).toBe(321.93);
    expect(r.netPerPeriod).toBe(8076.4);
    expect(r.netAnnual).toBe(96916.8);
  });
  it("Ex 4: $28/hr + 5 OT hrs/wk ($69,160) single weekly — CO $2,334.64, net annual $55,149.42", () => {
    const r = coloradoPaycheck({ grossAnnual: 69160, frequency: "weekly", status: "single" });
    expect(r.federalWithholdingAnnual).toBe(6385.2);
    expect(r.coloradoTaxableIncome).toBe(53060);
    expect(r.stateTaxAnnual).toBe(2334.64);
    expect(r.stateTaxPerPeriod).toBe(44.9);
    expect(r.netAnnual).toBe(55149.42);
    // Line-based net $1,060.56; worked example's $1,060.57 is annual ÷ 52.
    expect(r.netPerPeriod).toBe(1060.56);
    close(r.netPerPeriod, 1060.57);
  });
  it("Ex 3: $250,000 single monthly — CO $10,291.60, SS capped $11,439, net annual $172,890.40", () => {
    const r = coloradoPaycheck({ grossAnnual: 250000, frequency: "monthly", status: "single" });
    expect(r.coloradoTaxableIncome).toBe(233900);
    expect(r.stateTaxAnnual).toBe(10291.6);
    expect(r.stateTaxPerPeriod).toBe(857.63);
    expect(r.socialSecurityAnnual).toBe(11439);
    expect(r.additionalMedicareAnnual).toBe(450);
    expect(r.netAnnual).toBe(172890.4);
    // DR 0004 allowance is withholding-only: it must NOT change the liability.
    expect(coloradoLiability(65000, "single")).toBe(2151.6);
    expect(r.warnings.some((w) => w.includes("FAMLI"))).toBe(true);
    expect(r.warnings.some((w) => w.includes("Amendment 87"))).toBe(true);
  });
});
