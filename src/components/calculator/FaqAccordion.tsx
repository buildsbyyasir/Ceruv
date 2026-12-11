"use client";

import { useState } from "react";
import type { ReactNode } from "react";

export interface FaqItem {
  q: string;
  /** Plain text or rich content (links preserved). */
  a: ReactNode;
}

/** Accessible FAQ accordion — one open at a time, keyboard-friendly buttons. */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto mt-10 max-w-[860px] space-y-3">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="rounded-[14px] border border-[#e6eaf0] bg-white shadow-[0_1px_2px_rgba(15,21,36,.04)]">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                id={`faq-button-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-base font-bold leading-6"
              >
                {f.q}
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </h3>
            {isOpen && (
              <p id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-button-${i}`} className="px-6 pb-5 text-sm leading-7 text-[var(--muted)]">
                {f.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
