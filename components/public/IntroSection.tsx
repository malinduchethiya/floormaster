'use client';

import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type { SiteSettings } from '@/lib/types';
import { SafeImage } from '@/components/SafeImage';
import { RollingText } from './RollingText';

gsap.registerPlugin(ScrollTrigger);

interface IntroSectionProps {
  settings?: SiteSettings;
}

const CORE_PILLARS = [
  {
    title: 'Surface Preparation & Integrity',
    detail: 'Moisture testing, subfloor leveling, and crack remediation before any finish is laid.',
  },
  {
    title: 'Architectural Material Systems',
    detail: 'Titanium cement, diamond-polished concrete, metallic epoxy, timber, and structural waterproofing.',
  },
  {
    title: 'End-to-End Execution',
    detail: 'Dedicated on-site supervision from initial consultation through final protective sealing.',
  },
];

export function IntroSection({ settings }: IntroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const clipContainerRef = useRef<HTMLDivElement>(null);
  const innerImageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      // Clip-Path Wipe reveal on the architectural image + internal parallax
      gsap.fromTo(
        clipContainerRef.current,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'power2.out',
          scrollTrigger: {
            trigger: clipContainerRef.current,
            start: 'top 85%',
            end: 'top 30%',
            scrub: 0.7,
          },
        }
      );

      gsap.fromTo(
        innerImageRef.current,
        { scale: 1.14, yPercent: -6 },
        {
          scale: 1,
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="py-20 md:py-28 border-b border-[#20211F]/10"
    >
      <div className="w-[min(1280px,calc(100%-32px))] md:w-[min(1280px,calc(100%-56px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Asymmetric Left Image Column (7 cols) with GSAP Clip-Path Wipe */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div
              ref={clipContainerRef}
              className="relative aspect-[16/11] w-full overflow-hidden bg-[#D8D0C3] border border-[#20211F]/10 will-change-[clip-path]"
            >
              <div ref={innerImageRef} className="w-full h-full will-change-transform">
                <SafeImage
                  src="/images/concrete-cut-polish.jpg"
                  alt="Precision concrete cutting and diamond floor polishing installation"
                  fallbackTitle="Floormaster Installation"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#20211F]/12">
              {CORE_PILLARS.map((pillar) => (
                <div key={pillar.title}>
                  <h3 className="font-display text-sm font-bold">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-75">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Narrative Column (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B58B5B] mb-4">
                WHO WE ARE
              </p>

              <h2
                id="about-heading"
                className="bc-display text-[clamp(1.85rem,3.2vw,2.75rem)] text-balance"
              >
                More Than Just Flooring. It’s the Foundation of Every Beautiful Space.
              </h2>

              <p className="mt-6 text-[15px] md:text-base leading-[1.7] opacity-80">
                At Floormaster, we believe every space deserves a floor that combines beauty, functionality, and lasting quality. We deliver flooring and construction solutions tailored to the needs of each project.
              </p>

              <p className="mt-4 text-[15px] leading-[1.7] opacity-80">
                Working closely with homeowners, architects, interior designers, hospitality operators, and industrial facility managers across Sri Lanka, our team executes seamless floor finishes and general construction works built to endure tropical climates and daily use.
              </p>
            </div>

            <div className="mt-10 pt-6 border-t border-[#20211F]/12">
              <a
                href="#services"
                className="inline-flex min-h-[48px] items-center justify-center gap-3 px-6 py-3 bg-[#20211F] hover:bg-[#292A27] text-[#F7F6F2] text-xs font-bold tracking-[0.08em] uppercase transition-colors whitespace-nowrap"
              >
                <RollingText label="DISCOVER OUR COMPANY" />
                <ArrowRight className="w-4 h-4 text-[#B58B5B]" aria-hidden="true" />
              </a>

              {settings?.serviceArea && (
                <p className="mt-4 text-xs opacity-70">
                  {settings.serviceArea}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
