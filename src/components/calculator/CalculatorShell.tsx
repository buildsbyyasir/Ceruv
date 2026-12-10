import Link from "next/link";
import type { ReactNode } from "react";

export function CalculatorShell(props: {
  title?: string;
  intro?: string;
  breadcrumb?: string;
  children: ReactNode;
  related?: { href: string; name: string }[];
  /** Render only the children — used when a calculator is embedded in another page (e.g. the homepage hero). */
  embedded?: boolean;
}) {
  if (props.embedded) {
    return <>{props.children}</>;
  }
  return (
    <main className="mx-auto min-h-[70vh] max-w-5xl px-5 py-12">
      <nav aria-label="Breadcrumb" className="text-xs font-bold uppercase tracking-widest text-[var(--clay)]">
        <Link href="/calculators" className="hover:underline">
          Ceruv calculators
        </Link>
        {props.breadcrumb ? <span> · {props.breadcrumb}</span> : null}
      </nav>
      <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">{props.title}</h1>
      {props.intro && <p className="mt-3 max-w-2xl text-lg leading-7 text-[var(--muted)]">{props.intro}</p>}
      {props.children}
      {props.related && props.related.length > 0 && (
        <section className="mt-12" aria-label="Related calculators">
          <h2 className="text-sm font-bold uppercase tracking-widest text-[var(--muted)]">Related calculators</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {props.related.map((r) => (
              <Link
                key={r.href}
                href={r.href}
                className="rounded-full border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors hover:border-[var(--ink)] hover:shadow"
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
      <label htmlFor={props.htmlFor} className="mb-2 block text-sm font-semibold">
        {props.label}
      </label>
      {props.children}
      {props.hint && <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">{props.hint}</p>}
    </div>
  );
}

export const inputClass =
  "w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 shadow-sm outline-none transition-shadow placeholder:text-[var(--muted)] focus:border-[var(--ink)] focus:ring-2 focus:ring-[var(--green)]";
export const selectClass =
  "w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 shadow-sm outline-none transition-shadow focus:border-[var(--ink)] focus:ring-2 focus:ring-[var(--green)]";
