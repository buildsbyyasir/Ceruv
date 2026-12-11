import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { bracketRows } from "../src/lib/tax/brackets-display";
import { compareOffers, offerTakeHome } from "../src/lib/tax/job-compare";
import { DIRECTORY_GROUPS, DIRECTORY_TOTAL } from "../src/lib/directory-data";
import {
  DIRECTORY_ICON_KEYS,
  FALLBACK_DIRECTORY_ICON_KEY,
  directoryIconKey,
} from "../src/lib/directory-icons";

/**
 * Regression tests for the four issues found in the live-preview check of
 * ceruv/homepage-v2 @ 4e4f8cc2:
 * 1. gradient buttons must have white text,
 * 2. all 44 "See More" calculators need distinct icons,
 * 3. brackets must be the verified 2026 figures (not 2025),
 * 4. job-compare defaults must be the engine values.
 *
 * Note for (3)/(4): the branch source at 4e4f8cc2 already carried the 2026
 * figures and the engine values — the reported 2025 thresholds
 * ($11,925 / $48,475 / $103,350 / $197,300 / $250,525 / $626,350) and
 * compare figures ($5,143.75 / $5,730.00) appear NOWHERE in this branch's
 * source or in the production build output (grep-verified), so the earlier
 * check must have looked at a stale/wrong deployment. These tests pin the
 * correct values so any future regression is caught here, not in the browser.
 */
describe("2026 federal tax brackets — Single 10% upper limit is $12,400", () => {
  it("Single first row is 'Up to $12,400' (2026), never the 2025 $11,925", () => {
    const rows = bracketRows("single");
    expect(rows[0].rangeLabel).toBe("Up to $12,400");
    expect(rows.map((r) => r.rangeLabel).join(" ")).not.toContain("11,925");
    expect(rows.map((r) => r.rangeLabel).join(" ")).not.toContain("48,475");
    expect(rows.map((r) => r.rangeLabel).join(" ")).not.toContain("103,350");
  });

  it("all four filing statuses use verified 2026 thresholds (Rev. Proc. 2025-32)", () => {
    expect(bracketRows("single").map((r) => r.rangeLabel)).toEqual([
      "Up to $12,400",
      "$12,401 to $50,400",
      "$50,401 to $105,700",
      "$105,701 to $201,775",
      "$201,776 to $256,225",
      "$256,226 to $640,600",
      "Over $640,600",
    ]);
    expect(bracketRows("married-joint")[0].rangeLabel).toBe("Up to $24,800");
    expect(bracketRows("married-joint")[6].rangeLabel).toBe("Over $768,700");
    expect(bracketRows("head-of-household")[0].rangeLabel).toBe("Up to $17,700");
    expect(bracketRows("head-of-household")[3].rangeLabel).toBe("$105,701 to $201,750");
    expect(bracketRows("married-separate")[0].rangeLabel).toBe("Up to $12,400");
    expect(bracketRows("married-separate")[6].rangeLabel).toBe("Over $384,350");
  });
});

describe("job-compare defaults are the engine values", () => {
  it("widget defaults $75,000 / $85,000 Single Texas give $5,132.70 / $5,718.95", () => {
    const a = offerTakeHome({ salaryAnnual: 75000, status: "single", stateCode: "TX" });
    const b = offerTakeHome({ salaryAnnual: 85000, status: "single", stateCode: "TX" });
    expect(a.netMonthly).toBe(5132.7);
    expect(b.netMonthly).toBe(5718.95);
    const c = compareOffers(
      { salaryAnnual: 75000, status: "single", stateCode: "TX" },
      { salaryAnnual: 85000, status: "single", stateCode: "TX" },
    );
    expect(c.diffMonthly).toBe(586.25);
    expect(c.diffPct).toBe(11.4);
  });
});

describe("gradient buttons always have white text", () => {
  it("every bg-gradient class in the homepage source carries text-white", () => {
    const files = [
      "src/app/page.tsx",
      "src/components/CalculatorSuite.tsx",
      "src/components/SiteHeader.tsx",
      "src/components/calculator/ExportPanel.tsx",
      "src/components/calculator/HeroPaycheckWidget.tsx",
      "src/components/calculator/StateInsightsSection.tsx",
      "src/components/calculator/ExportReportsSection.tsx",
    ];
    const bad: string[] = [];
    for (const f of files) {
      const src = readFileSync(join(process.cwd(), f), "utf8");
      for (const line of src.split("\n")) {
        if (line.includes("bg-gradient") && !line.includes("text-white")) {
          bad.push(`${f}: ${line.trim()}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});

describe("all 44 directory calculators have distinct icons", () => {
  it("every directory entry has its own icon key — 44 distinct, no fallback", () => {
    const entries = DIRECTORY_GROUPS.flatMap((g) => g.entries);
    expect(entries).toHaveLength(44);
    expect(DIRECTORY_TOTAL).toBe(44);
    const keys = entries.map((e) => directoryIconKey(e.name));
    expect(keys).not.toContain(FALLBACK_DIRECTORY_ICON_KEY);
    expect(new Set(keys).size).toBe(44);
    expect(Object.keys(DIRECTORY_ICON_KEYS)).toHaveLength(44);
  });
});
