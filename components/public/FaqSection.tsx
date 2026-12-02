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
      className="py-20 md:py-28 bg-white text-[#0F2C59]"
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5 rounded-3xl bg-[#0F2C59] text-white p-8 sm:p-10 flex flex-col justify-between shadow-xl">
          <div>
            <p className="text-xs sm:text-sm tracking-[0.16em] uppercase text-[#68D391] font-normal">
              07 · Common Questions &amp; Notes
            </p>
            <h2
              id="faq-heading"
              className="mt-3 bc-display text-[clamp(2.4rem,4vw,3.8rem)] text-white font-normal text-balance"
            >
              Materials, preparation, and consultations.
            </h2>
            <p className="mt-4 text-base md:text-lg text-white/85 leading-[1.75] font-normal">
              Guidance on titanium cement versus diamond-polished concrete, seamless epoxy finishes, moisture testing, and private project quotations across Sri Lanka.
            </p>
          </div>

          <div className="mt-8 pt-5 text-sm text-[#68D391] leading-relaxed">
            Have a specific architectural drawing or bill of quantities? Reach our concierge directly on WhatsApp below.
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openId === faq.id;
            const panelId = `faq-panel-${faq.id}`;
            return (
              <div
                key={faq.id}
                className={`rounded-2xl transition-colors ${
                  isOpen
                    ? 'bg-[#1E6F43] text-white shadow-lg'
                    : 'bg-[#EFF6FF] text-[#0F2C59] hover:bg-[#E0EEFF]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full p-6 sm:p-7 flex items-start justify-between gap-6 text-left cursor-pointer"
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-display italic text-lg tabular-nums shrink-0 ${
                        isOpen ? 'text-[#A7F3D0]' : 'text-[#1E6F43]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="font-display text-2xl sm:text-[26px] font-normal">
                      {faq.question}
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`grid w-9 h-9 rounded-full shrink-0 place-items-center transition-colors ${
                      isOpen
                        ? 'bg-white text-[#1E6F43]'
                        : 'bg-[#0F2C59] text-white'
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    className="px-6 sm:px-7 pb-7 pt-1"
                  >
                    <p className="text-base md:text-lg leading-[1.75] text-white/90 font-normal pl-8">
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
