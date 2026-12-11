"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { searchCalculators } from "@/lib/directory-search";

/** Working search: filters the 44 calculators by name, description or tag. */
export function CalculatorSearch({ id, className }: { id: string; className?: string }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const results = searchCalculators(query);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={boxRef} className={`relative ${className ?? ""}`}>
      <label htmlFor={id} className="sr-only">
        Search calculators
      </label>
      <input
        id={id}
        type="search"
        value={query}
        placeholder="Search calculators…"
        autoComplete="off"
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
        className="w-full rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--brand-blue)] focus:outline-none"
      />
      {open && query.trim() !== "" && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[320px] overflow-auto rounded-2xl border border-[var(--line)] bg-white shadow-[0_18px_45px_rgba(23,35,31,.14)]">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-[var(--muted)]">
              No calculator matches &ldquo;{query.trim()}&rdquo;. Try &ldquo;paycheck&rdquo;, &ldquo;overtime&rdquo; or a state name.
            </p>
          ) : (
            <ul>
              {results.slice(0, 8).map((r) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                    }}
                    className="block px-4 py-3 text-sm hover:bg-[var(--mint)]"
                  >
                    <span className="block font-semibold text-[var(--ink)]">{r.name}</span>
                    <span className="block text-xs leading-5 text-[var(--muted)]">{r.desc}</span>
                  </Link>
                </li>
              ))}
              {results.length > 8 && (
                <li className="border-t border-[var(--line)] px-4 py-2 text-xs text-[var(--muted)]">
                  {results.length - 8} more —{" "}
                  <Link href="/calculators" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                    see all 44 calculators
                  </Link>
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
