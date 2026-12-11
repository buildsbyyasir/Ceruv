"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect } from "react";

import { trackCalculatorEvent } from "@/lib/analytics";

/** Premium design tokens (match the merged homepage / screenshot 4). */
export const INK = "#0f1524";
export const MUTED = "#4b5563";
export const LINE = "#e6eaf0";
export const BADGE_BG = "#e4e9fd";
export const BADGE_TEXT = "#4f46e5";
export const TAB_BG = "#f4f6fa";
export const GREEN = "#16a34a";

/** White card: soft border/shadow, ~14px radius. */
export const cardClass =
  "rounded-[14px] border border-[#e6eaf0] bg-white shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)]";

/** Gradient primary button — white text. */
export const primaryButtonClass =
  "rounded-lg bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] px-5 py-2.5 text-sm font-bold text-white shadow-[0_6px_16px_rgba(79,70,229,.35)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]";

/** Secondary button — white with border. */
export const secondaryButtonClass =
  "rounded-lg border border-[#e6eaf0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0f1524] shadow-sm transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]";

/** Heading above each of the two columns. */
export const columnTitleClass = "text-lg font-bold text-[#0f1524]";

/** Heading inside a card. */
export const cardTitleClass = "text-base font-bold text-[#0f1524]";

/** Badge pill used in the page header. */
export const badgeClass =
  "inline-flex items-center gap-1.5 rounded-full bg-[#e4e9fd] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4f46e5]";

/** Scroll the results column into view — the live "Calculate" action. */
export function scrollToResults(): void {
  document.getElementById("calculator-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function CalculatorShell(props: {
  title?: string;
  /** Title-case H1. Defaults to `title` when omitted. */
  heading?: string;
  intro?: string;
  breadcrumb?: string;
  /** Badge pill text. Defaults to the standard free/verified pill. */
  badge?: string;
  children: ReactNode;
  related?: { href: string; name: string }[];
  /** Render only the children — used when a calculator is embedded in another page (e.g. the homepage hero). */
  embedded?: boolean;
}) {
  // Analytics only: calculator_view on mount (slug from title/breadcrumb).
  // calculator_complete is NOT wired here — the shell has no result-presence
  // signal; results live inside each calculator's own children.
  const slug =
    (props.title ?? props.breadcrumb ?? "unknown")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "unknown";
  useEffect(() => {
    if (props.embedded) return;
    trackCalculatorEvent("calculator_view", { calculator: slug });
  }, [props.embedded, slug]);
  if (props.embedded) {
    return <>{props.children}</>;
  }
  const badge = props.badge ?? "100% Free • No Account Required • Verified 2026 Rules";
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1200px] px-5 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-[#4b5563]">
        <Link href="/" className="hover:text-[#4f46e5] hover:underline">
          Home
        </Link>
        <span aria-hidden="true" className="mx-2 text-[#9ca3af]">
          /
        </span>
        <Link href="/calculators" className="hover:text-[#4f46e5] hover:underline">
          Calculators
        </Link>
        {props.breadcrumb ? (
          <>
            <span aria-hidden="true" className="mx-2 text-[#9ca3af]">
              /
            </span>
            <span className="font-semibold text-[#0f1524]">{props.breadcrumb}</span>
          </>
        ) : null}
      </nav>
      <div className="mt-8 text-center">
        <span className={badgeClass}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          {badge}
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#0f1524] md:text-[2.75rem] md:leading-[1.1]">
          {props.heading ?? props.title}
        </h1>
        {props.intro && <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[#4b5563]">{props.intro}</p>}
      </div>
      {props.children}
      {props.related && props.related.length > 0 && (
        <section className="mt-12" aria-label="Related calculators">
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#4b5563]">Related calculators</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {props.related.map((r) => (
              <Link
                key={r.href}
                href={r.href}
                className="rounded-full border border-[#e6eaf0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0f1524] shadow-sm transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5] hover:shadow"
              >
                {r.name} ↗
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export function Field(props: { label: string; htmlFor: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={props.htmlFor} className="mb-1.5 block text-sm font-semibold text-[#0f1524]">
        {props.label}
      </label>
      {props.children}
      {props.hint && <p className="mt-1.5 text-xs leading-5 text-[#4b5563]">{props.hint}</p>}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-[#e6eaf0] bg-white px-3.5 py-2.5 text-sm text-[#0f1524] shadow-sm outline-none transition placeholder:text-[#9ca3af] focus:border-[#4f46e5] focus:ring-2 focus:ring-[rgba(79,70,229,0.15)]";
export const selectClass =
  "w-full rounded-lg border border-[#e6eaf0] bg-white px-3.5 py-2.5 text-sm text-[#0f1524] shadow-sm outline-none transition focus:border-[#4f46e5] focus:ring-2 focus:ring-[rgba(79,70,229,0.15)]";

/** Gradient total banner (screenshot 4): big total on the left, a secondary figure on the right, optional stat grid + footnote. */
export function GradientBanner(props: {
  label: ReactNode;
  value: ReactNode;
  secondary?: { label: ReactNode; value: ReactNode; note?: ReactNode };
  stats?: { label: ReactNode; value: ReactNode }[];
  footnote?: ReactNode;
}) {
  return (
    <div className="rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] p-5 text-white md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/70">{props.label}</p>
          <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight md:text-4xl">{props.value}</p>
        </div>
        {props.secondary && (
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/70">{props.secondary.label}</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{props.secondary.value}</p>
            {props.secondary.note && <p className="mt-0.5 text-xs text-white/70">{props.secondary.note}</p>}
          </div>
        )}
      </div>
      {props.stats && props.stats.length > 0 && (
        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-sm md:grid-cols-4">
          {props.stats.map((s, i) => (
            <div key={i}>
              <p className="text-xs text-white/60">{s.label}</p>
              <p className="mt-1 font-bold tabular-nums">{s.value}</p>
            </div>
          ))}
        </div>
      )}
      {props.footnote && <p className="mt-4 text-xs leading-5 text-white/60">{props.footnote}</p>}
    </div>
  );
}

export type BreakdownSegment = { label: string; value: number; color: string; display: string };

/** Stacked visual breakdown bar with a legend (screenshot 4). Values come from the live calculation. */
export function VisualBreakdownBar(props: { title?: string; rightLabel?: string; rightValue?: string; segments: BreakdownSegment[] }) {
  const shown = props.segments.filter((s) => s.value > 0);
  const total = shown.reduce((n, s) => n + s.value, 0);
  if (shown.length === 0 || total <= 0) return null;
  return (
    <div className="mt-6">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-bold text-[#0f1524]">{props.title ?? "Visual Breakdown"}</p>
        {props.rightLabel && (
          <p className="text-right text-xs text-[#4b5563]">
            <span className="block font-semibold text-[#0f1524]">{props.rightValue}</span>
            {props.rightLabel}
          </p>
        )}
      </div>
      <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[#f4f6fa]" role="img" aria-label={`Breakdown: ${shown.map((s) => `${s.label} ${s.display}`).join(", ")}`}>
        {shown.map((s) => (
          <span key={s.label} className="h-full" style={{ width: `${(s.value / total) * 100}%`, backgroundColor: s.color }} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {shown.map((s) => (
          <p key={s.label} className="text-xs text-[#4b5563]">
            <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ backgroundColor: s.color }} aria-hidden="true" />
            {s.label}
            <span className="ml-2 font-bold tabular-nums text-[#0f1524]">{s.display}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

/** Segment colours for the visual breakdown bar. */
export const SEGMENT_COLORS = {
  indigo: "#4f46e5",
  violet: "#8b5cf6",
  sky: "#0ea5e9",
  green: "#16a34a",
  amber: "#f59e0b",
  rose: "#f43f5e",
  slate: "#64748b",
} as const;
