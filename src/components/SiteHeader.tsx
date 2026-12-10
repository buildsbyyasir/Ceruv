"use client";

import Link from "next/link";
import { useState } from "react";
import type { CountryCode } from "@/lib/geo";
import { CountrySelector } from "@/components/CountrySelector";

const NAV = [
  { href: "/calculators", label: "Calculators" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
  { href: "/methodology", label: "Methodology" },
];

export function SiteHeader({ countryCode, ctaHref, isFallback = false }: { countryCode: CountryCode; ctaHref: string; isFallback?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-white/95 text-[var(--ink)] backdrop-blur">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 py-4 md:px-8">
        <Link href="/" aria-label="Ceruv home" className="text-[25px] font-black leading-none tracking-[-1.8px]">
          ceruv<span className="text-[var(--clay)]">.</span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm font-medium text-[var(--ink-soft)] lg:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-[var(--ink)]">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <CountrySelector countryCode={countryCode} isFallback={isFallback} />
          <Link
            href={ctaHref}
            className="hidden rounded-full bg-[var(--green)] px-5 py-2.5 text-sm font-bold text-[var(--ink)] transition-transform hover:-translate-y-0.5 sm:inline-block"
          >
            Start calculating ↗
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink)] lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="text-xl leading-none">{open ? "×" : "☰"}</span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile navigation" className="border-t border-[var(--line)] bg-white px-5 pb-5 pt-3 lg:hidden">
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-3 text-base font-medium text-[var(--ink-soft)] hover:bg-[var(--mint)] hover:text-[var(--ink)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <CountrySelector countryCode={countryCode} isFallback={isFallback} compact />
          </div>
          <Link
            href={ctaHref}
            onClick={() => setOpen(false)}
            className="mt-4 block rounded-full bg-[var(--green)] px-5 py-3 text-center text-sm font-bold text-[var(--ink)]"
          >
            Start calculating ↗
          </Link>
        </nav>
      )}
    </header>
  );
}
