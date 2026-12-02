'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { FaqItem } from '@/lib/types';

interface FaqSectionProps {
  faqs: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) return null;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-16 md:py-24 bg-[#f8f7f4] text-[#111310] border-b border-[#111310]/12"
    >
      <div className="w-[min(1240px,calc(100%-32px))] md:w-[min(1240px,calc(100%-48px))] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium text-[#52564e] mb-2">
            Contracting Standards · FAQ
          </p>
          <h2
            id="faq-heading"
            className="bc-display text-[clamp(1.75rem,3vw,2.5rem)] text-[#111310] text-balance"
          >
            Permits, contracts, milestone billing, and warranties.
          </h2>
          <p className="mt-4 max-w-[42ch] text-sm md:text-[15px] text-[#52564e] leading-[1.6]">
            Direct answers on how we structure general contracting agreements, municipal inspections, and post-handover support.
          </p>
        </div>

        <div className="lg:col-span-7 border-t border-[#111310]/12">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            const panelId = `faq-panel-${faq.id}`;
            return (
              <div key={faq.id} className="border-b border-[#111310]/12">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full py-5 md:py-6 flex items-center justify-between gap-6 text-left cursor-pointer group"
                >
                  <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#111310] group-hover:underline underline-offset-4">
                    {faq.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid w-8 h-8 shrink-0 place-items-center rounded-lg border border-[#111310]/15 text-[#111310]"
                  >
                    {isOpen ? (
                      <Minus className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div id={panelId} className="pb-6 pr-10">
                    <p className="text-sm md:text-[15px] leading-[1.65] text-[#52564e]">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
