"use client";

import { useState } from "react";

export interface FaqItem {
  q: string;
  a: string;
}

/** Accessible FAQ accordion — one open at a time, keyboard-friendly buttons. */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto mt-10 max-w-[860px] space-y-3">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="rounded-[20px] border border-[var(--line)] bg-white">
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
                <span aria-hidden="true" className="shrink-0 text-xl font-bold text-[var(--brand-blue)]">
                  {isOpen ? "−" : "+"}
                </span>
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
