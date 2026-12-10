/**
 * Homepage faithful-copy tests — the 8-card suite matches the supplied
 * screenshot exactly (names, descriptions, tags, CTAs, badges), and the
 * "See More" expansion lists all 35 directory calculators.
 */
import { describe, expect, it } from "vitest";
import { SUITE_CARDS } from "../src/lib/suite-cards";
import { DIRECTORY_GROUPS, DIRECTORY_TOTAL } from "../src/lib/directory-data";

const CARDS = SUITE_CARDS;
const ALL_CALCULATORS = DIRECTORY_GROUPS.flatMap((g) => g.entries);

describe("suite cards — exact screenshot copy", () => {
  it("has 8 cards in screenshot order", () => {
    expect(CARDS.map((c) => c.name)).toEqual([
      "Paycheck Calculator",
      "Salary Calculator",
      "Hourly Pay Calculator",
      "Overtime Calculator",
      "Take-Home Pay Calculator",
      "Tax Calculator",
      "Salary-to-Hourly Calculator",
      "Gross-to-Net Calculator",
    ]);
  });

  it("Paycheck card keeps every screenshot tag and its badge", () => {
    const c = CARDS[0];
    expect(c.desc).toBe("Calculate net take-home pay, federal & state tax withholdings, and deductions.");
    expect(c.tags).toEqual(["Gross to Net", "Federal/State Tax", "FICA Deductions"]);
    expect(c.cta).toBe("Start Free Calculation");
    expect(c.badge).toBe("Popular · 2026 Updated");
    expect(c.href).toBe("/calculators/paycheck");
  });

  it("Salary card keeps Annual to Hourly, Period Breakdowns and Net Estimation", () => {
    const c = CARDS[1];
    expect(c.desc).toBe("Convert annual salary into bi-weekly, semi-monthly, or hourly breakdown.");
    expect(c.tags).toEqual(["Annual to Hourly", "Period Breakdowns", "Net Estimation"]);
    expect(c.cta).toBe("Calculate Salary");
  });

  it("Hourly card keeps Net Take-Home", () => {
    const c = CARDS[2];
    expect(c.tags).toEqual(["Hourly Rate", "Multi-rate Wages", "Net Take-Home"]);
    expect(c.cta).toBe("Calculate Hourly");
  });

  it("Overtime card keeps Shift Differential", () => {
    const c = CARDS[3];
    expect(c.desc).toBe("Calculate time-and-a-half, double-time, and bonus overtime earnings easily.");
    expect(c.tags).toEqual(["1.5x / 2.0x Rates", "Shift Differential", "Total Pay"]);
    expect(c.cta).toBe("Calculate Overtime");
  });

  it("Take-Home card keeps its tags and CTA", () => {
    const c = CARDS[4];
    expect(c.desc).toBe("Get an itemized view of what lands in your bank account after all withholdings.");
    expect(c.tags).toEqual(["Net Income", "Itemized Deductions", "Pay Period View"]);
    expect(c.cta).toBe("View Take-Home");
  });

  it("Tax card keeps Federal & State and its 2026 Tax Tables badge", () => {
    const c = CARDS[5];
    expect(c.desc).toBe("Estimate federal income tax, state withholdings, FICA, and deduction brackets.");
    expect(c.tags).toEqual(["Tax Bracket", "Federal & State", "FICA Breakdown"]);
    expect(c.badge).toBe("2026 Tax Tables");
    expect(c.cta).toBe("Estimate Taxes");
  });

  it("Salary-to-Hourly card keeps Custom Schedule", () => {
    const c = CARDS[6];
    expect(c.desc).toBe("Instantly convert your yearly salary into an exact equivalent hourly wage.");
    expect(c.tags).toEqual(["Annual to Hourly", "Standard 2,080 Hours", "Custom Schedule"]);
    expect(c.cta).toBe("Convert Now");
  });

  it("Gross-to-Net card keeps Pre-Tax Deductions", () => {
    const c = CARDS[7];
    expect(c.desc).toBe("Find your exact net paycheck after taxes and voluntary retirement/health deductions.");
    expect(c.tags).toEqual(["Pre-Tax Deductions", "FICA & Taxes", "Net Results"]);
    expect(c.cta).toBe("Calculate Net Pay");
  });

  it("every card links to a real page", () => {
    for (const c of CARDS) {
      expect(c.href).toMatch(/^\/calculators\//);
    }
  });
});

describe("See More expansion — all calculators", () => {
  it("lists all 35 directory calculators", () => {
    expect(DIRECTORY_TOTAL).toBe(35);
    expect(ALL_CALCULATORS).toHaveLength(35);
    const hrefs = ALL_CALCULATORS.map((e) => e.href);
    expect(new Set(hrefs).size).toBe(35);
    expect(hrefs).toContain("/calculators/paycheck");
    expect(hrefs).toContain("/calculators/north-carolina-paycheck");
    expect(hrefs).toContain("/calculators/japan-take-home-pay");
  });
});
