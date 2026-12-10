/**
 * Display rows for the 2026 federal income-tax brackets, transcribed from
 * IRS Rev. Proc. 2025-32 §4.01 (Tables 1–3). The bracket rows in us-2026.ts
 * carry only the threshold (upTo) and rate; the "Estimated Tax Owed"
 * formula for each row is computed here from those same rows — the base tax
 * at the start of a bracket is the cumulative tax on all income below it,
 * so the figures match the Rev. Proc. tables exactly (Single: $1,240 /
 * $5,800 / $17,966 / $41,024 / $58,448 / $192,979.25; MFJ: $2,480 /
 * $11,600 / $35,932 / $82,048 / $116,896 / $206,583.50; HoH: $1,770 /
 * $7,740 / $16,155 / $39,207 / $56,631 / $191,171).
 */
import { formatUSD, formatUSD0 } from "../money";
import { LIABILITY_BRACKETS_2026, type FilingStatus } from "./us-2026";

export interface BracketDisplayRow {
  rate: number;
  rangeLabel: string;
  formula: string;
}

/** Whole dollars print without cents ($16,155); the .50/.25 top rows keep them ($206,583.50). */
const formatBase = (value: number): string => (value % 1 === 0 ? formatUSD0(value) : formatUSD(value));

export function bracketRows(status: FilingStatus): BracketDisplayRow[] {
  const rows = LIABILITY_BRACKETS_2026[status];
  let lower = 0;
  let base = 0;
  return rows.map((row, i) => {
    const rate = row.rate;
    const upTo = row.upTo;
    const rangeLabel =
      i === 0
        ? `Up to ${formatUSD0(upTo)}`
        : upTo === Infinity
          ? `Over ${formatUSD0(lower)}`
          : `${formatUSD0(lower + 1)} to ${formatUSD0(upTo)}`;
    const formula =
      i === 0
        ? `${Math.round(rate * 100)}% of taxable income`
        : base === 0
          ? `${Math.round(rate * 100)}% of the excess over ${formatUSD0(lower)}`
          : `${formatBase(base)} plus ${Math.round(rate * 100)}% of the excess over ${formatUSD0(lower)}`;
    if (upTo !== Infinity) {
      base = Math.round((base + (upTo - lower) * rate) * 100) / 100;
      lower = upTo;
    }
    return { rate, rangeLabel, formula };
  });
}
