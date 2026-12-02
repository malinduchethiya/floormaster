'use client';

import { ArrowRight } from 'lucide-react';
import type { SiteSettings } from '@/lib/types';
import { SafeImage } from '@/components/SafeImage';

interface CtaSectionProps {
  settings: SiteSettings;
  onOpenInquiry: () => void;
}

export function CtaSection({ onOpenInquiry }: CtaSectionProps) {
  return (
    <section
      aria-labelledby="cta-transform-heading"
      className="relative py-24 md:py-32 overflow-hidden bg-[#20211F] text-[#F7F6F2] border-b border-white/10"
    >
      {/* Architectural Flooring Background */}
      <div className="absolute inset-0 w-full h-full">
        <SafeImage
          src="/images/epoxy-metallic-flooring.jpg"
          alt="Seamless architectural metallic epoxy and polished flooring"
          fallbackTitle="Floormaster"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* High-contrast dark charcoal scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#20211F]/85"
      />

      <div className="relative z-10 w-[min(1280px,calc(100%-32px))] md:w-[min(1280px,calc(100%-56px))] mx-auto">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B58B5B] mb-4">
            START YOUR PROJECT
          </p>

          <h2
            id="cta-transform-heading"
            className="bc-display text-[clamp(2.25rem,4.5vw,3.75rem)] text-[#F7F6F2] text-balance"
          >
            Ready to Transform Your Space?
          </h2>

          <p className="mt-5 max-w-[54ch] text-base md:text-lg leading-[1.65] text-[#D8D0C3]">
            Let’s discuss your flooring project and find the right solution for your property.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenInquiry}
              className="inline-flex min-h-[50px] items-center justify-center gap-3 px-6 py-3.5 bg-[#B58B5B] hover:bg-[#a1784a] text-[#20211F] text-xs font-bold tracking-[0.08em] uppercase transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>REQUEST A FREE QUOTE</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <a
              href="#contact"
              className="inline-flex min-h-[50px] items-center justify-center gap-3 px-6 py-3.5 border border-[#F7F6F2]/35 hover:border-[#B58B5B] bg-[#20211F]/70 hover:bg-[#20211F] text-[#F7F6F2] text-xs font-bold tracking-[0.08em] uppercase transition-colors whitespace-nowrap"
            >
              <span>CONTACT OUR TEAM</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
