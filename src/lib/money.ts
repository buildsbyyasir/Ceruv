/**
 * Decimal-safe money helpers.
 *
 * All money is carried in dollars as a number, but every component amount is
 * rounded to the cent (0.01) at the point it is produced, so per-paycheck
 * figures sum to the annual figure within a documented rounding drift
 * (see tax/us-2026.ts test vectors — Ex. 1 drifts $0.18 over 26 paychecks).
 * Never rely on raw binary floating-point for a displayed money amount.
 */

export type Frequency = "weekly" | "biweekly" | "semimonthly" | "monthly" | "fortnightly" | "four-weekly";

export const PERIODS_PER_YEAR: Record<Frequency, number> = {
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
  fortnightly: 26,
  "four-weekly": 13,
};

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  weekly: "Weekly",
  biweekly: "Every 2 weeks",
  semimonthly: "Twice a month",
  monthly: "Monthly",
  fortnightly: "Every 2 weeks",
  "four-weekly": "Every 4 weeks",
};

/**
 * Round a dollar amount to the nearest cent (half up).
 * The 1e-9 nudge only moves values that are exactly on a half-cent
 * boundary in exact decimal arithmetic but land a hair below it in binary
 * floating-point (e.g. 5338.285 stored as 5338.284999…). All engine inputs
 * have at most 6 decimal places, so no genuine value sits within 1e-9 of
 * a boundary without being exactly on it.
 */
export function roundToCents(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + 1e-9) * 100) / 100;
}

/** Convert dollars to integer cents. */
export function toCents(dollars: number): number {
  return Math.round(dollars * 100);
}

/** Convert integer cents back to dollars. */
export function fromCents(cents: number): number {
  return cents / 100;
}

/** Multiply a dollar amount by a rate and round the result to the cent. */
export function mulRate(amount: number, rate: number): number {
  return roundToCents(amount * rate);
}

/** Divide an annual amount into per-period amounts, rounded to the cent. */
export function perPeriod(annual: number, frequency: Frequency): number {
  return roundToCents(annual / PERIODS_PER_YEAR[frequency]);
}

export function formatUSD(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatGBP(value: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatEUR(value: number): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatCAD(value: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatAUD(value: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** Indian digit grouping (lakh / crore), e.g. ₹13,64,100 — never Western grouping for INR. */
export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** Yen has no cents — ¥3,932,376, never ¥3,932,376.00. */
/** Format a Mexican peso amount (es-MX, $10,000.00). The $ sign is ambiguous — always label the amount MXN in the surrounding UI. */
export function formatMXN(value: number): string {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(value);
}

export function formatJPY(value: number): string {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/** Brazilian real, pt-BR grouping: R$ 3.631,40 — never US grouping for BRL. */
export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatSGD(value: number): string {
  return new Intl.NumberFormat("en-SG", {
    style: "currency",
    currency: "SGD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatUSD0(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/** 0.12 -> "12%", 0.1234 -> "12.34%" */
export function formatPct(rate: number, digits = 2): string {
  return `${(rate * 100).toFixed(digits).replace(/\.00$/, "")}%`;
}

/** Clamp a number into [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Validate a money input: finite, >= 0, and below a sane ceiling. */
export function isValidMoney(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100_000_000;
}

export function parseMoney(raw: string): number | null {
  if (raw.trim() === "") return null;
  const n = Number(raw.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 && n <= 100_000_000 ? n : null;
}
