import { formatUSD } from "@/lib/money";
import type { PaycheckLineItem } from "@/lib/tax/engine";

type MoneyFormatter = (value: number) => string;

export function Breakdown(props: { lines: PaycheckLineItem[]; netAnnual: number; netPerPeriod: number; periodLabel: string; format?: MoneyFormatter; plain?: boolean }) {
  const fmt = props.format ?? formatUSD;
  const table = (
    <table className="w-full min-w-[520px] text-left text-sm">
      <thead>
        <tr className="border-b border-[#e6eaf0] bg-[#f4f6fa] text-xs uppercase tracking-wider text-[#4b5563]">
          <th scope="col" className="px-5 py-3 font-semibold">Breakdown</th>
          <th scope="col" className="px-5 py-3 text-right font-semibold">Per {props.periodLabel}</th>
          <th scope="col" className="px-5 py-3 text-right font-semibold">Annual</th>
        </tr>
      </thead>
      <tbody>
        {props.lines.map((l) => (
          <tr key={l.label} className="border-b border-[#e6eaf0] align-top transition-colors last:border-0 hover:bg-[#f4f6fa]">
            <td className="px-5 py-3">
              <span className="font-semibold text-[#0f1524]">{l.label}</span>
              {l.note && <span className="mt-0.5 block text-xs leading-5 text-[#4b5563]">{l.note}</span>}
            </td>
            <td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{l.kind === "info" && l.amountPerPeriod === 0 ? "—" : fmt(l.amountPerPeriod)}</td>
            <td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{l.kind === "info" && l.amountAnnual === 0 ? "—" : fmt(l.amountAnnual)}</td>
          </tr>
        ))}
        <tr className="bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] text-base font-bold text-white">
          <td className="px-5 py-4">Take-home pay (net)</td>
          <td className="px-5 py-4 text-right tabular-nums">{fmt(props.netPerPeriod)}</td>
          <td className="px-5 py-4 text-right tabular-nums">{fmt(props.netAnnual)}</td>
        </tr>
      </tbody>
    </table>
  );
  if (props.plain) {
    return <div className="mt-6 overflow-x-auto">{table}</div>;
  }
  return (
    <div className="mt-6 overflow-x-auto rounded-[14px] border border-[#e6eaf0] bg-white shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)]">
      {table}
    </div>
  );
}

export function FrequencyTable(props: { rows: { label: string; gross: number; net?: number }[]; format?: MoneyFormatter; plain?: boolean }) {
  const fmt = props.format ?? formatUSD;
  const table = (
    <table className="w-full min-w-[420px] text-left text-sm">
      <thead>
        <tr className="border-b border-[#e6eaf0] bg-[#f4f6fa] text-xs uppercase tracking-wider text-[#4b5563]">
          <th scope="col" className="px-5 py-3 font-semibold">Pay frequency</th>
          <th scope="col" className="px-5 py-3 text-right font-semibold">Gross</th>
          {props.rows.some((r) => r.net !== undefined) && <th scope="col" className="px-5 py-3 text-right font-semibold">Net (est.)</th>}
        </tr>
      </thead>
      <tbody>
        {props.rows.map((r) => (
          <tr key={r.label} className="border-b border-[#e6eaf0] transition-colors last:border-0 hover:bg-[#f4f6fa]">
            <td className="px-5 py-3 font-semibold text-[#0f1524]">{r.label}</td>
            <td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{fmt(r.gross)}</td>
            {props.rows.some((x) => x.net !== undefined) && <td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{r.net === undefined ? "—" : fmt(r.net)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
  if (props.plain) {
    return <div className="mt-6 overflow-x-auto">{table}</div>;
  }
  return (
    <div className="mt-6 overflow-x-auto rounded-[14px] border border-[#e6eaf0] bg-white shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)]">
      {table}
    </div>
  );
}
