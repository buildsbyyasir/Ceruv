import { describe, expect, it } from "vitest";
import {
  DE_2026_DATASET_VERSION,
  churchTaxAnnual,
  grundtarif,
  isMidijob,
  isMinijob,
  klasseVTarif,
  lohnsteuerAnnual,
  midijobBases,
  overtimePayDE,
  pvEmployeeRate,
  section32aTax,
  socialInsuranceAnnual,
  soliAnnual,
  splittingtarif,
  vorsorgepauschale,
} from "../src/lib/tax/de-2026";
import { calculatePaycheck } from "../src/lib/tax/engine";

/**
 * Germany 2026 — worked examples from
 * ~/workspace/ceruv/research/countries/eu-de-fr-nl-it-es.md §1.6
 * (machine PAP, Kl. I, GKV, Zusatzbeitrag 2.9%, no church tax,
 * non-Saxony, 12 equal monthly payments).
 *
 * DE-1 (€60,000) is cross-checked against three independent PAP
 * calculators (dev.to 9 Dec 2026, germanycompass, worldsalaries —
 * all €9,389 / €37,561) and two further points (€48,000 →
 * Lohnsteuer €6,294 / Netto €31,266; €36,000 → €3,517 /
 * €24,653, matching brutto-netto-rechners.de €3,516.96 /
 * €24,653.04 within monthly rounding). The BMF online calculator
 * itself (bmf-steuerrechner.de) is an interactive form and was not
 * run directly — every result carries that warning.
 */

const base = {
  countryCode: "DE" as const,
  taxYear: 2026,
  filingStatus: "single" as const,
  annualGross: 60000,
  frequency: "monthly" as const,
};

describe("§32a tariff (machine PAP)", () => {
  it("is zero up to the Grundfreibetrag", () => {
    expect(section32aTax(0)).toBe(0);
    expect(grundtarif(12348)).toBe(0);
    expect(grundtarif(12349)).toBe(0); // (914.51·0.0001 + 1400)·0.0001 ≈ €0.14 → €0
  });
  it("matches the research vectors unrounded", () => {
    // DE-1: zvE €46,644 → t = 34,296 → €9,389.27 → €9,389.
    expect(section32aTax(46644 - 12348)).toBeCloseTo(9389.27, 2);
    expect(grundtarif(46644)).toBe(9389);
    // DE-2: zvE €101,735 → t = 89,387 → €31,593.07 → €31,593.
    expect(section32aTax(101735 - 12348)).toBeCloseTo(31593.07, 2);
    expect(grundtarif(101735)).toBe(31593);
  });
  it("splitting (Kl. III) is 2 × tax on half the zvE", () => {
    // €60,000 Kl. III: half-zvE €23,322 → €2,411 per half → €4,822.
    expect(splittingtarif(46644)).toBe(4822);
    // Splitting halves the effective rate: Kl. I pays €9,389 on the same zvE.
    expect(splittingtarif(46644)).toBeLessThan(grundtarif(46644));
  });
  it("Kl. V is the Grundtarif with NO Grundfreibetrag", () => {
    // €60,000 Kl. V: t = zvE = €46,644 → €13,846.10 → €13,846.
    expect(klasseVTarif(46644)).toBe(13846);
    expect(klasseVTarif(46644)).toBeGreaterThan(grundtarif(46644));
  });
  it("reaches the 45% Reichensteuer zone", () => {
    // t = 300,000 → 0.45 × 300,000 − 13,913.78 = €121,086.22.
    expect(section32aTax(300000)).toBeCloseTo(121086.22, 2);
  });
});

describe("Vorsorgepauschale (machine PAP, Anlage 1)", () => {
  it("DE-1: RV €5,580 + KV/PV €6,510 = €12,090 (reduced KV 7.0%, not 7.3%)", () => {
    const vp = vorsorgepauschale({ grossAnnual: 60000, childrenUnder25: 0 });
    expect(vp.rvPart).toBe(5580);
    // (7.0% + 1.45% + 2.4%) × €60,000 = €6,510.
    expect(vp.kvPvPart).toBe(6510);
    // KV/PV alone is above €1,900, so the AV part is €0.
    expect(vp.avPart).toBe(0);
    expect(vp.total).toBe(12090);
  });
  it("DE-2: rounded UP to whole euros (€16,998.08 → €16,999)", () => {
    const vp = vorsorgepauschale({ grossAnnual: 120000, childrenUnder25: 0 });
    expect(vp.rvPart).toBe(9430.2);
    expect(vp.kvPvPart).toBe(7567.88);
    expect(vp.avPart).toBe(0);
    expect(vp.total).toBe(16999);
  });
  it("adds the AV part only inside the €1,900 comparison (low pay)", () => {
    // €10,000: KV/PV €1,085, AV raw €130, 1,900 − 1,085 = €815 → AV €130.
    const vp = vorsorgepauschale({ grossAnnual: 10000, childrenUnder25: 0 });
    expect(vp.kvPvPart).toBe(1085);
    expect(vp.avPart).toBe(130);
    expect(vp.total).toBe(930 + 1085 + 130);
  });
});

describe("Lohnsteuer worked examples (research §1.6)", () => {
  it("DE-1: €60,000 Kl. I childless → Lohnsteuer €9,389, net €37,561/yr", () => {
    const r = calculatePaycheck({ ...base });
    expect(r.datasetVersion).toBe(DE_2026_DATASET_VERSION);
    expect(r.deZve).toBe(46644);
    expect(r.deVorsorgepauschaleAnnual).toBe(12090);
    expect(r.deLohnsteuerAnnual).toBe(9389);
    expect(r.deSoliAnnual).toBe(0);
    expect(r.deChurchTaxAnnual).toBe(0);
    expect(r.deSvEmployeeAnnual).toBe(13050);
    expect(r.netAnnual).toBe(37561);
    expect(r.netPerPeriod).toBe(3130.08);
    expect(r.grossPerPeriod).toBe(5000);
  });
  it("DE-2: €120,000 Kl. I childless → Lohnsteuer €31,593, Soli €1,337.92, net €68,543.55/yr", () => {
    const r = calculatePaycheck({ ...base, annualGross: 120000 });
    expect(r.deZve).toBe(101735);
    expect(r.deVorsorgepauschaleAnnual).toBe(16999);
    expect(r.deLohnsteuerAnnual).toBe(31593);
    expect(r.deSoliAnnual).toBe(1337.92);
    expect(r.deSvEmployeeAnnual).toBe(18525.53);
    expect(r.netAnnual).toBe(68543.55);
    expect(r.netPerPeriod).toBe(5711.96);
  });
  it("cross-checks: €48,000 → Lohnsteuer €6,294, net €31,266; €36,000 → €3,517 / €24,653", () => {
    const r48 = calculatePaycheck({ ...base, annualGross: 48000 });
    expect(r48.deLohnsteuerAnnual).toBe(6294);
    expect(r48.netAnnual).toBe(31266);
    const r36 = calculatePaycheck({ ...base, annualGross: 36000 });
    expect(r36.deLohnsteuerAnnual).toBe(3517);
    expect(r36.netAnnual).toBe(24653);
  });
  it("DE-1 with 1 child (Kl. I): PV 1.8%, VP €11,730, zvE €47,004, Lohnsteuer €9,511, net €37,799", () => {
    const r = calculatePaycheck({ ...base, deChildren: 1 });
    expect(r.deSvEmployeeAnnual).toBe(12690);
    expect(r.deVorsorgepauschaleAnnual).toBe(11730);
    expect(r.deZve).toBe(47004);
    expect(r.deLohnsteuerAnnual).toBe(9511);
    expect(r.netAnnual).toBe(37799);
  });
  it("every result warns that the BMF online calculator was not run directly", () => {
    const r = calculatePaycheck({ ...base });
    expect(r.warnings.some((w) => w.includes("bmf-steuerrechner.de"))).toBe(true);
    expect(r.warnings.some((w) => w.includes("NOT run directly"))).toBe(true);
  });
});

describe("Steuerklassen", () => {
  it("Kl. III (splitting) on €60,000: Lohnsteuer €4,822, net €42,128", () => {
    const r = calculatePaycheck({ ...base, deSteuerklasse: "III" });
    expect(r.deLohnsteuerAnnual).toBe(4822);
    expect(r.netAnnual).toBe(42128);
    expect(r.warnings.some((w) => w.includes("spouse"))).toBe(true);
  });
  it("Kl. V (no allowance) on €60,000: Lohnsteuer €13,846, net €33,104", () => {
    const r = calculatePaycheck({ ...base, deSteuerklasse: "V" });
    expect(r.deLohnsteuerAnnual).toBe(13846);
    expect(r.netAnnual).toBe(33104);
  });
  it("Kl. II (single parent, 1 child) on €60,000: Entlastungsbetrag €4,260, Lohnsteuer €8,091, net €39,219", () => {
    const r = calculatePaycheck({ ...base, deSteuerklasse: "II", deChildren: 1 });
    expect(r.deLohnsteuerAnnual).toBe(8091);
    expect(r.netAnnual).toBe(39219);
  });
  it("Kl. IV behaves like Kl. I for a single earner, with a Faktorverfahren warning", () => {
    const r = calculatePaycheck({ ...base, deSteuerklasse: "IV" });
    expect(r.deLohnsteuerAnnual).toBe(9389);
    expect(r.netAnnual).toBe(37561);
    expect(r.warnings.some((w) => w.includes("Faktorverfahren"))).toBe(true);
  });
  it("Kl. VI throws — the §39b special formula is not implemented", () => {
    expect(() => calculatePaycheck({ ...base, deSteuerklasse: "VI" })).toThrow(/Steuerklasse VI/);
  });
  it("Kl. II with no children throws", () => {
    expect(() => calculatePaycheck({ ...base, deSteuerklasse: "II", deChildren: 0 })).toThrow(/Steuerklasse II/);
  });
});

describe("Soli and church tax", () => {
  it("Soli is €0 at/below the Freigrenze and uses the Gleitzone above it", () => {
    expect(soliAnnual(20350, "I")).toBe(0);
    expect(soliAnnual(20351, "I")).toBe(0.12); // min(5.5% × 20,351, 11.9% × 1) = €0.12
    expect(soliAnnual(31593, "I")).toBe(1337.92);
    // Above the Gleitzone the 5.5% rate binds: 5.5% × €65,193 = €3,585.62.
    expect(soliAnnual(65193, "I")).toBe(3585.62);
    // Kl. III uses the €40,700 Freigrenze.
    expect(soliAnnual(40000, "III")).toBe(0);
    expect(soliAnnual(40701, "III")).toBe(0.12);
  });
  it("church tax is 8% in Bayern/Baden-Württemberg and 9% elsewhere, on the fictitious Lohnsteuer", () => {
    expect(churchTaxAnnual(9389, "other")).toBe(845.01);
    expect(churchTaxAnnual(9389, "BY")).toBe(751.12);
    expect(churchTaxAnnual(9389, "BW")).toBe(751.12);
  });
  it("church tax is off by default and warns about Kappung when on", () => {
    const off = calculatePaycheck({ ...base });
    expect(off.deChurchTaxAnnual).toBe(0);
    const on = calculatePaycheck({ ...base, deChurchTax: true, deChurchLand: "other" });
    expect(on.deChurchTaxAnnual).toBe(845.01);
    expect(on.netAnnual).toBe(36715.99);
    expect(on.warnings.some((w) => w.includes("Kappung"))).toBe(true);
  });
  it("Kinderfreibetrag lowers the Soli/church base, not the Lohnsteuer itself", () => {
    // €60,000 Kl. I, 1 child: fictitious Lohnsteuer is on zvE − €4,878.
    const t = lohnsteuerAnnual({ grossAnnual: 60000, steuerklasse: "I", childrenUnder25: 1 });
    expect(t.lohnsteuer).toBe(9511);
    expect(t.kinderfreibetrag).toBe(4878);
    expect(t.fictitiousLohnsteuer).toBeLessThan(t.lohnsteuer);
    // Still below the Soli Freigrenze, so Soli stays €0.
    expect(soliAnnual(t.fictitiousLohnsteuer, "I")).toBe(0);
  });
});

describe("Social insurance and ceilings", () => {
  it("employee rates: RV 9.3%, AV 1.3%, KV 8.75% (7.3% + ½ × 2.9%), PV 2.4% childless", () => {
    const sv = socialInsuranceAnnual({ grossAnnual: 60000, childrenUnder25: 0 });
    expect(sv.rv).toBe(5580);
    expect(sv.av).toBe(780);
    expect(sv.kv).toBe(5250);
    expect(sv.pv).toBe(1440);
    expect(sv.employeeTotal).toBe(13050);
    expect(sv.midijob).toBe(false);
  });
  it("PV rate falls per child under 25 and rises in Sachsen", () => {
    expect(pvEmployeeRate({ childrenUnder25: 0 })).toBe(0.024);
    expect(pvEmployeeRate({ childrenUnder25: 0, childlessSurcharge: false })).toBe(0.018);
    expect(pvEmployeeRate({ childrenUnder25: 1 })).toBe(0.018);
    expect(pvEmployeeRate({ childrenUnder25: 2 })).toBe(0.0155);
    expect(pvEmployeeRate({ childrenUnder25: 5 })).toBe(0.008);
    expect(pvEmployeeRate({ childrenUnder25: 1, sachsen: true })).toBe(0.023);
  });
  it("ceilings bind: at €200,000 RV/AV stop at €101,400 and KV/PV at €69,750", () => {
    const r = calculatePaycheck({ ...base, annualGross: 200000 });
    expect(r.deSvEmployeeAnnual).toBe(18525.53);
    expect(r.deLohnsteuerAnnual).toBe(65193);
    expect(r.deSoliAnnual).toBe(3585.62);
    expect(r.netAnnual).toBe(112695.85);
  });
  it("warns above the €77,400 Jahresarbeitsentgeltgrenze (PKV not modelled)", () => {
    const r = calculatePaycheck({ ...base, annualGross: 120000 });
    expect(r.warnings.some((w) => w.includes("Jahresarbeitsentgeltgrenze"))).toBe(true);
    const below = calculatePaycheck({ ...base, annualGross: 60000 });
    expect(below.warnings.some((w) => w.includes("Jahresarbeitsentgeltgrenze"))).toBe(false);
  });
  it("a custom Zusatzbeitrag changes KV (and the Vorsorgepauschale), not RV/AV/PV", () => {
    const r = calculatePaycheck({ ...base, deZusatzbeitrag: 0.021 });
    // KV (7.3% + 1.05%) × €60,000 = €5,010; SV total €12,810.
    // The lower Zusatzbeitrag also lowers the Vorsorgepauschale
    // (€11,850 vs €12,090), so the Lohnsteuer rises €9,389 → €9,470.
    expect(r.deSvEmployeeAnnual).toBe(12810);
    expect(r.deLohnsteuerAnnual).toBe(9470);
    expect(r.netAnnual).toBe(37720);
  });
});

describe("Minijob and Midijob", () => {
  it("Minijob (≤ €603/month) throws instead of a fabricated result", () => {
    expect(isMinijob(603)).toBe(true);
    expect(isMinijob(603.01)).toBe(false);
    expect(() => calculatePaycheck({ ...base, annualGross: 7236 })).toThrow(/Minijob/);
    expect(() => calculatePaycheck({ ...base, annualGross: 6000 })).toThrow(/Minijob/);
  });
  it("Midijob reduced bases follow §20 Abs. 2a SGB IV (F = 0.6619)", () => {
    // €1,200/month: BE = 1.145937223 × 1,200 − 291.8744452 = €1,083.25;
    // BEAN = 1.431639227 × (1,200 − 603) = €854.69.
    const bases = midijobBases(1200);
    expect(bases.totalBase).toBe(1083.25);
    expect(bases.employeeBase).toBe(854.69);
    expect(isMidijob(1200)).toBe(true);
    expect(isMidijob(2000)).toBe(true);
    expect(isMidijob(2000.01)).toBe(false);
    expect(isMidijob(603)).toBe(false);
  });
  it("Midijob €1,200/month: employee SV €2,230.73/yr (€185.89/month; secondary sources say ~€187)", () => {
    const sv = socialInsuranceAnnual({ grossAnnual: 14400, childrenUnder25: 0 });
    expect(sv.midijob).toBe(true);
    // 21.75% × BEAN €854.69/month = €185.89/month → €2,230.73/yr.
    expect(sv.employeeTotal).toBe(2230.73);
    const r = calculatePaycheck({ ...base, annualGross: 14400 });
    expect(r.deMidijob).toBe(true);
    expect(r.warnings.some((w) => w.includes("Midijob"))).toBe(true);
    expect(r.warnings.some((w) => w.includes("0.6619"))).toBe(true);
  });
});

describe("Overtime (DE)", () => {
  it("uses the contract multiplier — there is no statutory premium", () => {
    const ot = overtimePayDE({ hourlyRate: 25, overtimeHours: 8, multiplier: 1.25 });
    expect(ot.overtimePay).toBe(250);
    expect(ot.overtimePremium).toBe(50);
    expect(() => overtimePayDE({ hourlyRate: 25, overtimeHours: 8, multiplier: 0.5 })).toThrow(/no statutory overtime premium/);
  });
});

describe("Guard rails", () => {
  it("wrong tax year throws", () => {
    expect(() => calculatePaycheck({ ...base, taxYear: 2027 })).toThrow(/2026 only/);
  });
  it("unsupported pay frequencies throw", () => {
    expect(() => calculatePaycheck({ ...base, frequency: "biweekly" })).toThrow(/not a German pay frequency/);
    expect(() => calculatePaycheck({ ...base, frequency: "semimonthly" })).toThrow(/not a German pay frequency/);
  });
  it("weekly pay is the annual figures divided by 52", () => {
    const r = calculatePaycheck({ ...base, frequency: "weekly" });
    expect(r.netPerPeriod).toBeCloseTo(37561 / 52, 2);
    expect(r.periodsPerYear).toBe(52);
  });
});
