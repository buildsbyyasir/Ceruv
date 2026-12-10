export function AssumptionsPanel(props: {
  datasetVersion: string;
  verifiedAt: string;
  taxYear: number;
  sources: { label: string; url: string }[];
  assumptions: string[];
  exclusions: string[];
  warnings: string[];
  /** Override the US-default footer note (e.g. point at CRA's PDOC for Canada). */
  footerNote?: string;
}) {
  return (
    <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm md:p-8" aria-label="Assumptions, sources and limitations">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-[var(--ink)] px-3 py-1.5 text-[11px] font-black tracking-wide text-white">
          {props.taxYear} RULES · VERIFIED {props.verifiedAt}
        </span>
        <span className="rounded-full bg-[var(--mint)] px-3 py-1.5 text-[11px] font-bold text-[var(--green-deep)]">Dataset {props.datasetVersion}</span>
      </div>

      {props.warnings.length > 0 && (
        <div role="alert" className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6">
          <p className="font-bold">Please read before relying on this result</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {props.warnings.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-bold">Assumptions</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            {props.assumptions.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold">Not included</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
            {props.exclusions.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      </div>

      <div className="mt-6 border-t border-[var(--line)] pt-5">
        <h3 className="text-sm font-bold">Official sources</h3>
        <ul className="mt-2 space-y-1 text-sm leading-6">
          {props.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--green-deep)] underline underline-offset-2">{s.label} ↗</a>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
          {props.footerNote ?? (
            <>
              This is an estimate based on the rules above, not tax advice and not a guarantee of your
              actual paycheck. Your employer&apos;s payroll system, benefits, state and local taxes, and
              your W-4 may change the result. For an authoritative withholding check, use the IRS Tax
              Withholding Estimator.
            </>
          )}
        </p>
      </div>
    </section>
  );
}
