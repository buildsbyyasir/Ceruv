import Link from "next/link";
import type { ReactNode } from "react";

export function CalculatorShell(props: {
  title: string;
  intro: string;
  breadcrumb: string;
  children: ReactNode;
  related?: { href: string; name: string }[];
}) {
  return (
    <>
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-2xl font-black">
            ceruv<span className="text-[var(--clay)]">.</span>
          </Link>
          <nav aria-label="Main navigation" className="flex items-center gap-4 text-sm">
            <Link href="/calculators" className="text-[var(--muted)] hover:text-[var(--ink)]">All calculators</Link>
            <Link href="/" className="text-[var(--muted)] hover:text-[var(--ink)]">← Home</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto min-h-[70vh] max-w-5xl px-5 py-12">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--clay)]">Ceruv calculator · {props.breadcrumb}</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">{props.title}</h1>
        <p className="mt-3 max-w-2xl text-lg leading-7 text-[var(--muted)]">{props.intro}</p>
        {props.children}
        {props.related && props.related.length > 0 && (
          <section className="mt-10">
            <h2 className="text-sm font-bold uppercase tracking-widest text-[var(--muted)]">Related calculators</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {props.related.map((r) => (
                <Link key={r.href} href={r.href} className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold hover:border-[var(--ink)]">
                  {r.name} ↗
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <footer className="border-t border-[var(--line)] bg-white px-5 py-8 text-center text-xs leading-5 text-[var(--muted)]">
        © {new Date().getFullYear()} Ceruv · Estimates only — not tax or legal advice. See <Link href="/methodology" className="underline">Methodology &amp; sources</Link>.
      </footer>
    </>
  );
}

export function Field(props: { label: string; htmlFor: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={props.htmlFor} className="mb-2 block text-sm font-semibold">{props.label}</label>
      {props.children}
      {props.hint && <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{props.hint}</p>}
    </div>
  );
}

export const inputClass = "w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3";
export const selectClass = "w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3";
