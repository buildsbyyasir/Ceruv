/**
 * Federal paycheck-tool tests — #44 Biweekly Paycheck and #46 Paycheck Tax.
 *
 * Vectors are the worked examples in
 * ~/workspace/ceruv/usa-50/packages/44-biweekly-paycheck/worked-examples.md
 * (Vectors 1–3) and
 * ~/workspace/ceruv/usa-50/packages/46-paycheck-tax/worked-examples.md
 * (Vectors 1–4), dataset us-2026.1, tax year 2026.
 *
 * Rounding: annual figures are asserted exactly; per-paycheck figures are
 * rounded to the cent, so 26 x a rounded per-paycheck line can drift a few
 * cents from the annual total (e.g. #44 V1: 26 x $2,368.94 = $61,592.44 vs
 * the exact annual $61,592.50). Tests assert the annual column exactly and
 * per-period lines to within $0.02 unless noted.
 *
 * The $250,000 edge case: the engine's per-period Social Security is the
 * YTD-correct figure for the current paycheck ($596.15 on paychecks 1–19,
 * $112.08 on paycheck 20, $0 after), NOT the $439.96 annualised average
 * shown in #46 Vector 3 as a planning display. Tests assert the annual
 * $11,439.00 exactly and the paycheck-1 per-period split.
 */
import { describe, expect, it } from "vitest";
import { calculatePaycheck } from "../src/lib/tax/engine";

const close = (a: number, b: number, tol = 0.02) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);

function line(result: ReturnType<typeof calculatePaycheck>, startsWith: string) {
  const found = result.lines.find((l) => l.label.startsWith(startsWith));
  if (!found) throw new Error(`missing line: ${startsWith}`);
  return found;
}

describe("#44 biweekly — Vector 1: $75,000 single, biweekly (live hero)", () => {
  it("gross $2,884.62, federal $295.00, SS $178.85, Medicare $41.83, take-home $2,368.94 per check; $61,592.50/yr", () => {
    const r = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 75000, frequency: "biweekly" });
    expect(r.grossPerPeriod).toBe(2884.62);
    expect(r.annualWithholding).toBe(7670);
    expect(r.annualFederalLiability).toBe(7670);
    close(line(r, "Federal income tax").amountPerPeriod, 295);
    close(line(r, "Social Security").amountPerPeriod, 178.85);
    expect(line(r, "Social Security").amountAnnual).toBe(4650);
    close(line(r, "Medicare").amountPerPeriod, 41.83);
    expect(line(r, "Medicare").amountAnnual).toBe(1087.5);
    close(r.netPerPeriod, 2368.94);
    expect(r.netAnnual).toBe(61592.5);
    expect(r.marginalRate).toBe(0.22);
    expect(r.effectiveRate).toBe(0.1); // $7,670 / $75,000 = 10.23%, shown rounded to a whole percent
    expect(r.ssCapPaycheck).toBeNull();
  });
});

describe("#44 biweekly — Vector 2: $52,000 single, biweekly (Pub. 15-T textbook case)", () => {
  it("gross $2,000.00, federal $156.15, SS $124.00, Medicare $29.00, take-home $1,690.85 per check; $43,962.00/yr", () => {
    const r = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 52000, frequency: "biweekly" });
    expect(r.grossPerPeriod).toBe(2000);
    expect(r.annualWithholding).toBe(4060);
    expect(r.annualFederalLiability).toBe(4060);
    close(line(r, "Federal income tax").amountPerPeriod, 156.15);
    close(line(r, "Social Security").amountPerPeriod, 124);
    expect(line(r, "Social Security").amountAnnual).toBe(3224);
    close(line(r, "Medicare").amountPerPeriod, 29);
    expect(line(r, "Medicare").amountAnnual).toBe(754);
    close(r.netPerPeriod, 1690.85);
    expect(r.netAnnual).toBe(43962);
  });
});

describe("#44 biweekly — Vector 3: $52,000 semimonthly comparison (same salary, 24 checks)", () => {
  it("gross $2,166.67, federal $169.17, SS $134.33, Medicare $31.42, take-home $1,831.75 per check; annual take-home identical at $43,962.00", () => {
    const r = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 52000, frequency: "semimonthly" });
    expect(r.grossPerPeriod).toBe(2166.67);
    expect(r.annualWithholding).toBe(4060);
    expect(line(r, "Social Security").amountAnnual).toBe(3224);
    expect(line(r, "Medicare").amountAnnual).toBe(754);
    close(line(r, "Federal income tax").amountPerPeriod, 169.17);
    close(line(r, "Social Security").amountPerPeriod, 134.33);
    close(line(r, "Medicare").amountPerPeriod, 31.42);
    close(r.netPerPeriod, 1831.75);
    expect(r.netAnnual).toBe(43962);
    // The annual tax is identical under both frequencies — only the divisor changes.
    const biweekly = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 52000, frequency: "biweekly" });
    expect(r.netAnnual).toBe(biweekly.netAnnual);
    expect(r.annualWithholding).toBe(biweekly.annualWithholding);
  });
});

describe("#46 paycheck-tax — Vector 1: $75,000 single, biweekly (tax-line breakdown)", () => {
  it("total tax $515.68 per check / $13,407.50 annual; take-home $2,368.94 / $61,592.50; liability $7,670.00", () => {
    const r = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 75000, frequency: "biweekly" });
    expect(r.grossPerPeriod).toBe(2884.62);
    close(line(r, "Federal income tax").amountPerPeriod, 295);
    expect(line(r, "Federal income tax").amountAnnual).toBe(7670);
    close(line(r, "Social Security").amountPerPeriod, 178.85);
    expect(line(r, "Social Security").amountAnnual).toBe(4650);
    close(line(r, "Medicare").amountPerPeriod, 41.83);
    expect(line(r, "Medicare").amountAnnual).toBe(1087.5);
    expect(r.lines.some((l) => l.label.startsWith("Additional Medicare"))).toBe(false); // $0 — considered, none due
    close(r.netPerPeriod, 2368.94);
    expect(r.netAnnual).toBe(61592.5);
    expect(r.annualFederalLiability).toBe(7670);
    expect(r.annualWithholding).toBe(r.annualFederalLiability); // equal only in this clean case
  });
});

describe("#46 paycheck-tax — Vector 2: hourly $28.00/hr x 40 hrs/week, single, biweekly", () => {
  it("annual gross $58,240; federal $184.95, SS $138.88, Medicare $32.48, total tax $356.31, take-home $1,883.69 per check; $48,975.84/yr", () => {
    const annualGross = 28 * 40 * 52; // $58,240
    const r = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross, frequency: "biweekly" });
    expect(r.grossPerPeriod).toBe(2240);
    expect(r.annualWithholding).toBe(4808.8);
    expect(r.annualFederalLiability).toBe(4808.8);
    close(line(r, "Federal income tax").amountPerPeriod, 184.95);
    expect(line(r, "Social Security").amountAnnual).toBe(3610.88);
    close(line(r, "Social Security").amountPerPeriod, 138.88);
    expect(line(r, "Medicare").amountAnnual).toBe(844.48);
    close(line(r, "Medicare").amountPerPeriod, 32.48);
    close(r.netPerPeriod, 1883.69);
    expect(r.netAnnual).toBe(48975.84);
    expect(r.marginalRate).toBe(0.12);
  });
});

describe("#46 paycheck-tax — Vector 3: $250,000 single, biweekly (SS cap + Additional Medicare)", () => {
  it("federal $51,304/yr; SS capped $11,439/yr; Medicare $3,625; Additional Medicare $450; total tax $66,818; take-home $183,182/yr; cap in paycheck 20", () => {
    const r = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 250000, frequency: "biweekly" });
    expect(r.grossPerPeriod).toBe(9615.38);
    expect(r.annualWithholding).toBe(51304);
    expect(r.annualFederalLiability).toBe(51304);
    close(line(r, "Federal income tax").amountPerPeriod, 1973.23);
    expect(line(r, "Social Security").amountAnnual).toBe(11439);
    expect(line(r, "Medicare").amountAnnual).toBe(3625);
    close(line(r, "Medicare").amountPerPeriod, 139.42);
    expect(line(r, "Additional Medicare").amountAnnual).toBe(450);
    expect(r.netAnnual).toBe(183182);
    expect(r.ssCapPaycheck).toBe(20);
    // Paycheck 1 (YTD-correct split): SS 6.2% x $9,615.38 = $596.15, no Additional Medicare yet.
    close(line(r, "Social Security").amountPerPeriod, 596.15);
    close(line(r, "Additional Medicare").amountPerPeriod, 0);
    close(r.netPerPeriod, 6906.58);
  });
});

describe("#46 paycheck-tax — Vector 4: $75,000 single, biweekly, Texas (no-income-tax state)", () => {
  it("state line $0.00 (verified no-tax state); every federal/FICA line identical to Vector 1", () => {
    const r = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 75000, frequency: "biweekly", stateCode: "TX" });
    expect(r.state.status).toBe("no-income-tax");
    expect(r.state.stateTaxAnnual).toBe(0);
    expect(r.state.stateTaxPerPeriod).toBe(0);
    expect(r.annualWithholding).toBe(7670);
    expect(r.netAnnual).toBe(61592.5);
    close(r.netPerPeriod, 2368.94);
  });
  it("an unimplemented taxed state is flagged, never shown as $0 state tax", () => {
    const r = calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: "single", annualGross: 75000, frequency: "biweekly", stateCode: "CA" });
    expect(r.state.status).toBe("not-implemented");
    expect(r.warnings.some((w) => w.includes("California"))).toBe(true);
  });
});
