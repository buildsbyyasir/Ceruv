"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { CalculatorSearch } from "./CalculatorSearch";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/calculators", label: "Calculators" },
  { href: "/calculators/paycheck", label: "Paycheck Calculator" },
  { href: "/calculators/salary-to-hourly", label: "Salary Calculator" },
  { href: "/calculators/overtime", label: "Overtime Calculator" },
  { href: "/calculators/paycheck-tax", label: "Tax Calculator" },
  { href: "/guides", label: "Guides" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-white text-[var(--ink)]">
      <div className="mx-auto flex max-w-[1240px] items-center gap-4 px-5 py-3 md:px-8">
        <Link href="/" aria-label="Ceruv home" className="flex shrink-0 items-center">
          <Image src="/ceruv-logo.png" alt="Ceruv" width={2129} height={739} className="h-8 w-auto" priority />
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-5 text-sm font-medium text-[var(--ink-soft)] lg:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="whitespace-nowrap transition-colors hover:text-[var(--brand-blue)]">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <CalculatorSearch id="site-search" className="hidden w-[210px] md:block" />
          <Link
            href="/calculators/paycheck"
            className="hidden whitespace-nowrap rounded-full bg-[var(--brand-blue)] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1d4ed8] sm:inline-block"
          >
            100% Free · Calculate Now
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
          <CalculatorSearch id="site-search-mobile" className="mb-3" />
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-3 text-base font-medium text-[var(--ink)] hover:bg-[var(--mint)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/calculators/paycheck"
                onClick={() => setOpen(false)}
                className="mt-2 block rounded-full bg-[var(--brand-blue)] px-5 py-3 text-center text-sm font-bold text-white"
              >
                100% Free · Calculate Now
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
