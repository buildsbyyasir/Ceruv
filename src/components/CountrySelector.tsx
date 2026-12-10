"use client";

import { usePathname } from "next/navigation";
import { COUNTRY_LIST, type CountryCode } from "@/lib/geo";

/**
 * Visible country picker. Choosing a country reloads the current page
 * with `?country=XX`; the middleware stores it in a cookie and the
 * whole site re-scopes to that country.
 */
export function CountrySelector({ countryCode, compact = false, isFallback = false }: { countryCode: CountryCode; compact?: boolean; isFallback?: boolean }) {
  const pathname = usePathname();
  return (
    <label className={compact ? "block" : "hidden items-center gap-2 md:flex"}>
      <span className={compact ? "mb-1 block text-xs font-bold uppercase tracking-widest text-[var(--muted)]" : "sr-only"}>
        Your country
      </span>
      {isFallback && !compact && (
        <span className="rounded-full bg-[var(--mint)] px-2 py-1 text-[10px] font-black uppercase tracking-wider text-[var(--green-deep)]">
          Default
        </span>
      )}
      <select
        value={countryCode}
        aria-label="Choose your country"
        onChange={(e) => {
          window.location.href = `${pathname}?country=${e.target.value}`;
        }}
        className={
          compact
            ? "w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm font-semibold text-[var(--ink)] shadow-sm outline-none focus:border-[var(--ink)]"
            : "cursor-pointer rounded-full border border-[var(--line)] bg-white px-3 py-2 text-sm font-semibold text-[var(--ink)] shadow-sm outline-none transition-colors hover:border-[var(--ink)] focus:border-[var(--ink)]"
        }
      >
        {COUNTRY_LIST.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
            {isFallback && c.code === countryCode ? " (default)" : ""}
          </option>
        ))}
      </select>
      {isFallback && compact && (
        <span className="mt-1.5 block text-xs leading-5 text-[var(--muted)]">
          We couldn&apos;t detect your location — showing the United States as the default. Pick your country to switch.
        </span>
      )}
    </label>
  );
}
