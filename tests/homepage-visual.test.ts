/**
 * Homepage visual-fidelity tests — the state selector is a geographic
 * tile-grid US map: every state + DC has exactly one tile, in range, with
 * no two states sharing a cell.
 */
import { describe, expect, it } from "vitest";
import { TILE_POS } from "../src/lib/tax/state-tile-map";
import { US_STATE_NAMES } from "../src/lib/tax/engine";

describe("state tile-grid map", () => {
  it("covers every state code exactly once", () => {
    const codes = Object.keys(US_STATE_NAMES);
    expect(codes).toHaveLength(51); // 50 states + DC
    expect(Object.keys(TILE_POS).sort()).toEqual(codes.sort());
  });

  it("places every tile inside the 11 x 8 grid with no collisions", () => {
    const seen = new Set<string>();
    for (const [col, row] of Object.values(TILE_POS)) {
      expect(col).toBeGreaterThanOrEqual(1);
      expect(col).toBeLessThanOrEqual(11);
      expect(row).toBeGreaterThanOrEqual(1);
      expect(row).toBeLessThanOrEqual(8);
      const key = `${col},${row}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
    expect(seen.size).toBe(51);
  });
});
