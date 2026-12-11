import { describe, expect, it } from "vitest";
import { compareOffers, offerTakeHome } from "../src/lib/tax/job-compare";
import { calculatePaycheck } from "../src/lib/tax/engine";
import { bracketRows } from "../src/lib/tax/brackets-display";
import {
  STATE_CALCULATOR_PAGES,
  TAXED_STATE_CODES,
} from "../src/lib/tax/state-pages";

describe("job-offer comparison (homepage)", () => {
  it("defaults: $85k Texas beats $75k Texas, diff is exact", () => {
    const c = compareOffers(
      { salaryAnnual: 75000, status: "single", stateCode: "TX" },
      { salaryAnnual: 85000, status: "single", stateCode: "TX" },
    );
    expect(c.b.netMonthly).toBeGreaterThan(c.a.netMonthly);
    expect(c.diffMonthly).toBe(Math.round((c.b.netMonthly - c.a.netMonthly) * 100) / 100);
    expect(c.diffMonthly).toBeGreaterThan(0);
    // Absolute vectors, computed by the real engines (monthly = biweekly
    // net × 26 ÷ 12): $75,000 Single TX → $5,132.70/mo; $85,000 → $5,718.95/mo.
    expect(c.a.netMonthly).toBe(5132.7);
    expect(c.b.netMonthly).toBe(5718.95);
    expect(c.diffMonthly).toBe(586.25);
    expect(c.diffPct).toBe(11.4);
  });

  it("Texas is no-tax: $0 state tax, status no-tax", () => {
    const r = offerTakeHome({ salaryAnnual: 75000, status: "single", stateCode: "TX" });
    expect(r.status).toBe("no-tax");
    expect(r.stateTaxMonthly).toBe(0);
    expect(r.statePage).toBeNull();
  });

  it("North Carolina is modelled with state tax and its own page", () => {
    const r = offerTakeHome({ salaryAnnual: 75000, status: "single", stateCode: "NC" });
    expect(r.status).toBe("modelled");
    expect(r.stateTaxMonthly).toBeGreaterThan(0);
    expect(r.statePage).toBe("north-carolina-paycheck");
    // Modelled net is below the federal-only net for the same salary.
    const federal = calculatePaycheck({
      countryCode: "US",
      taxYear: 2026,
      filingStatus: "single",
      annualGross: 75000,
      frequency: "monthly",
    });
    expect(r.netMonthly).toBeLessThan(federal.netPerPeriod);
  });

  it("New York is not modelled: federal-only net, flagged", () => {
    const r = offerTakeHome({ salaryAnnual: 75000, status: "single", stateCode: "NY" });
    expect(r.status).toBe("not-modelled");
    expect(r.stateTaxMonthly).toBe(0);
    const federal = calculatePaycheck({
      countryCode: "US",
      taxYear: 2026,
      filingStatus: "single",
      annualGross: 75000,
      frequency: "monthly",
    });
    expect(r.netMonthly).toBe(federal.netPerPeriod);
  });

  it("California is modelled", () => {
    const r = offerTakeHome({ salaryAnnual: 80000, status: "single", stateCode: "CA" });
    expect(r.status).toBe("modelled");
    expect(r.statePage).toBe("california-paycheck");
    expect(r.stateTaxMonthly).toBeGreaterThan(0);
  });
});

describe("2026 federal tax brackets (Rev. Proc. 2025-32 §4.01)", () => {
  it("Single rows match the Rev. Proc. cumulative base taxes", () => {
    const rows = bracketRows("single");
    expect(rows).toHaveLength(7);
    expect(rows[1].formula).toBe("$1,240 plus 12% of the excess over $12,400");
    expect(rows[2].formula).toBe("$5,800 plus 22% of the excess over $50,400");
    expect(rows[3].formula).toBe("$17,966 plus 24% of the excess over $105,700");
    expect(rows[4].formula).toBe("$41,024 plus 32% of the excess over $201,775");
    expect(rows[5].formula).toBe("$58,448 plus 35% of the excess over $256,225");
    expect(rows[6].formula).toBe("$192,979.25 plus 37% of the excess over $640,600");
  });

  it("MFJ rows match the Rev. Proc. cumulative base taxes", () => {
    const rows = bracketRows("married-joint");
    expect(rows[1].formula).toBe("$2,480 plus 12% of the excess over $24,800");
    expect(rows[3].formula).toBe("$35,932 plus 24% of the excess over $211,400");
    expect(rows[6].formula).toBe("$206,583.50 plus 37% of the excess over $768,700");
  });

  it("HoH 24% row ends at $201,750 (not the Single $201,775)", () => {
    const rows = bracketRows("head-of-household");
    expect(rows[3].rangeLabel).toBe("$105,701 to $201,750");
    expect(rows[3].formula).toBe("$16,155 plus 24% of the excess over $105,700");
    expect(rows[6].formula).toBe("$191,171 plus 37% of the excess over $640,600");
  });
});

describe("state insights map", () => {
  it("17 taxed states, 20 state calculator pages", () => {
    expect(TAXED_STATE_CODES).toHaveLength(17);
    expect(Object.keys(STATE_CALCULATOR_PAGES)).toHaveLength(20);
    expect(STATE_CALCULATOR_PAGES.TN).toBe("tennessee-paycheck");
    expect(STATE_CALCULATOR_PAGES.TX).toBe("texas-paycheck");
    expect(STATE_CALCULATOR_PAGES.NJ).toBe("new-jersey-paycheck");
  });
});
