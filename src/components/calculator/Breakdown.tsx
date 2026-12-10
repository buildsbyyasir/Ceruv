import { formatUSD } from "@/lib/money";
import type { PaycheckLineItem } from "@/lib/tax/engine";

type MoneyFormatter = (value: number) => string;

export function Breakdown(props: { lines: PaycheckLineItem[]; netAnnual: number; netPerPeriod: number; periodLabel: string; format?: MoneyFormatter }) {
  const fmt = props.format ?? formatUSD;
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--line)] bg-white shadow-sm">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--line)] bg-[var(--surface)] text-xs uppercase tracking-wider text-[var(--muted)]">
            <th scope="col" className="px-5 py-3 font-semibold">Breakdown</th>
            <th scope="col" className="px-5 py-3 text-right font-semibold">Per {props.periodLabel}</th>
            <th scope="col" className="px-5 py-3 text-right font-semibold">Annual</th>
          </tr>
        </thead>
        <tbody>
          {props.lines.map((l) => (
            <tr key={l.label} className="border-b border-[var(--line)] align-top transition-colors last:border-0 hover:bg-[var(--surface)]">
              <td className="px-5 py-3">
                <span className="font-semibold">{l.label}</span>
                {l.note && <span className="mt-0.5 block text-xs leading-5 text-[var(--muted)]">{l.note}</span>}
              </td>
              <td className="px-5 py-3 text-right tabular-nums">{l.kind === "info" && l.amountPerPeriod === 0 ? "—" : fmt(l.amountPerPeriod)}</td>
              <td className="px-5 py-3 text-right tabular-nums">{l.kind === "info" && l.amountAnnual === 0 ? "—" : fmt(l.amountAnnual)}</td>
            </tr>
          ))}
          <tr className="border-t-2 border-[var(--ink)] bg-[var(--mint)] text-base font-bold">
            <td className="px-5 py-4">Take-home pay (net)</td>
            <td className="px-5 py-4 text-right tabular-nums">{fmt(props.netPerPeriod)}</td>
            <td className="px-5 py-4 text-right tabular-nums">{fmt(props.netAnnual)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function FrequencyTable(props: { rows: { label: string; gross: number; net?: number }[]; format?: MoneyFormatter }) {
  const fmt = props.format ?? formatUSD;
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--line)] bg-white shadow-sm">
      <table className="w-full min-w-[420px] text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--line)] bg-[var(--surface)] text-xs uppercase tracking-wider text-[var(--muted)]">
            <th scope="col" className="px-5 py-3 font-semibold">Pay frequency</th>
            <th scope="col" className="px-5 py-3 text-right font-semibold">Gross</th>
            {props.rows.some((r) => r.net !== undefined) && <th scope="col" className="px-5 py-3 text-right font-semibold">Net (est.)</th>}
          </tr>
        </thead>
        <tbody>
          {props.rows.map((r) => (
            <tr key={r.label} className="border-b border-[var(--line)] transition-colors last:border-0 hover:bg-[var(--surface)]">
              <td className="px-5 py-3 font-semibold">{r.label}</td>
              <td className="px-5 py-3 text-right tabular-nums">{fmt(r.gross)}</td>
              {props.rows.some((x) => x.net !== undefined) && <td className="px-5 py-3 text-right tabular-nums">{r.net === undefined ? "—" : fmt(r.net)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
