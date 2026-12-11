/**
 * Homepage v2 tests — the two live homepage widgets and the header search.
 * Widget defaults are exact engine vectors (not hard-coded mock numbers):
 * hero $75,000 biweekly Single → $2,368.94/paycheck;
 * breakdown $85,000 biweekly Single + 6% 401(k) → $2,486.53/paycheck.
 */
import { describe, expect, it } from "vitest";
import { calculatePaycheck } from "../src/lib/tax/engine";
import { searchCalculators } from "../src/lib/directory-search";
import { DIRECTORY_TOTAL } from "../src/lib/directory-data";

describe("hero widget defaults", () => {
  it("$75,000 biweekly Single takes home $2,368.94 per paycheck", () => {
    const r = calculatePaycheck({
      countryCode: "US",
      taxYear: 2026,
      filingStatus: "single",
      annualGross: 75000,
      frequency: "biweekly",
    });
    expect(r.netPerPeriod).toBe(2368.94);
    expect(r.netAnnual).toBe(61592.5);
    expect(r.grossPerPeriod).toBe(2884.62);
  });
});

describe("breakdown widget defaults", () => {
  it("$85,000 biweekly Single + 6% 401(k) takes home $2,486.53 per paycheck", () => {
    const r = calculatePaycheck({
      countryCode: "US",
      taxYear: 2026,
      filingStatus: "single",
      annualGross: 85000,
      frequency: "biweekly",
      preTax401kAnnual: 5100,
    });
    expect(r.netPerPeriod).toBe(2486.53);
    expect(r.netAnnual).toBe(64649.5);
    const federal = r.lines.find((l) => l.label.startsWith("Federal income tax"))?.amountAnnual ?? 0;
    const ss = r.lines.find((l) => l.label.startsWith("Social Security"))?.amountAnnual ?? 0;
    const medicare = r.lines.find((l) => l.label.startsWith("Medicare"))?.amountAnnual ?? 0;
    const k401 = r.lines.find((l) => l.label.startsWith("Pre-tax 401(k)"))?.amountAnnual ?? 0;
    expect(federal + ss + medicare).toBe(15250.5);
    expect(k401).toBe(5100);
    expect(r.grossAnnual - (federal + ss + medicare) - k401).toBe(r.netAnnual);
  });
});

describe("header search", () => {
  it("the directory still lists 45 calculators", () => {
    expect(DIRECTORY_TOTAL).toBe(45);
  });

  it("finds the overtime calculators by keyword", () => {
    const hrefs = searchCalculators("overtime").map((e) => e.href);
    expect(hrefs).toContain("/calculators/overtime");
    expect(hrefs).toContain("/calculators/weighted-average-overtime");
    expect(hrefs).toContain("/calculators/california-overtime");
  });

  it("finds California pages by state name", () => {
    const hrefs = searchCalculators("california").map((e) => e.href);
    expect(hrefs).toContain("/calculators/california-paycheck");
    expect(hrefs).toContain("/calculators/california-overtime");
  });

  it("returns nothing for a calculator that does not exist — no fake results", () => {
    expect(searchCalculators("new york")).toEqual([]);
    expect(searchCalculators("")).toEqual([]);
  });
});
