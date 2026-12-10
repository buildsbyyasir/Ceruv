import Link from "next/link";
import { DIRECTORY_GROUPS } from "@/lib/directory-data";

function CalculatorCard({ entry }: { entry: import("@/lib/directory-data").DirectoryEntry }) {
  return (
    <Link
      href={entry.href}
      className="group flex min-h-[190px] flex-col justify-between rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--ink)] hover:shadow-[0_18px_45px_rgba(23,35,31,.08)] md:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold tracking-[.16em] text-[var(--clay)]">CERUV</span>
        <span className="rounded-full bg-[var(--mint)] px-3 py-1.5 text-[9px] font-black tracking-[.14em] text-[var(--green-deep)]">
          {entry.tag}
        </span>
      </div>
      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold tracking-[-.03em] md:text-2xl">{entry.name}</h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--muted)]">{entry.desc}</p>
        </div>
        <span aria-hidden="true" className="shrink-0 text-2xl transition-transform group-hover:-translate-y-1 group-hover:translate-x-1">
          ↗
        </span>
      </div>
    </Link>
  );
}

export function CalculatorDirectory() {
  return (
    <div>
      {DIRECTORY_GROUPS.map((group) => (
        <section key={group.id} id={group.id} aria-labelledby={`${group.id}-heading`} className="mt-12 first:mt-10">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--clay)]">
                {group.entries.length} calculator{group.entries.length === 1 ? "" : "s"}
              </p>
              <h2 id={`${group.id}-heading`} className="mt-2 text-2xl font-semibold tracking-[-.04em] md:text-3xl">
                {group.title}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[var(--muted)]">{group.blurb}</p>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {group.entries.map((entry) => (
              <CalculatorCard key={entry.href} entry={entry} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
