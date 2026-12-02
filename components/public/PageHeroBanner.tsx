'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

interface PageHeroBannerProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
}

export function PageHeroBanner({ eyebrow, title, subtitle }: PageHeroBannerProps) {
  const bannerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.fromTo(
        '.gsap-page-banner-item',
        {
          y: 48,
          rotationX: -30,
          opacity: 0,
          transformPerspective: 900,
        },
        {
          y: 0,
          rotationX: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.1,
          ease: 'power3.out',
        }
      );
    },
    { scope: bannerRef }
  );

  return (
    <section
      ref={bannerRef}
      id="home"
      className="relative bg-[#0B1D33] text-white pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden"
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto">
        <p className="gsap-page-banner-item text-xs sm:text-sm tracking-[0.18em] uppercase text-[#68D391] font-normal">
          {eyebrow}
        </p>
        <h1 className="gsap-page-banner-item mt-3 bc-display text-[clamp(2.6rem,5vw,4.75rem)] text-white font-normal max-w-[20ch] text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="gsap-page-banner-item mt-4 max-w-[58ch] text-base sm:text-lg text-white/85 leading-[1.7] font-normal">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
