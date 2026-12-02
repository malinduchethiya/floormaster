'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { SiteSettings } from '@/lib/types';
import { SafeImage } from '@/components/SafeImage';

interface HeroCrossSectionProps {
  settings: SiteSettings;
  onSelectTopic?: (topic: string) => void;
}

export function HeroCrossSection({ settings, onSelectTopic }: HeroCrossSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const subsections = [
    {
      number: '01',
      tag: settings.crossSub1Tag,
      title: settings.crossSub1Title,
      description: settings.crossSub1Description,
      imageUrl: settings.crossSub1ImageUrl,
      actionLabel: 'Explore Collections',
      href: '/collections',
    },
    {
      number: '02',
      tag: settings.crossSub2Tag,
      title: settings.crossSub2Title,
      description: settings.crossSub2Description,
      imageUrl: settings.crossSub2ImageUrl,
      actionLabel: 'View Selected Works',
      href: '/portfolio',
    },
    {
      number: '03',
      tag: settings.crossSub3Tag,
      title: settings.crossSub3Title,
      description: settings.crossSub3Description,
      imageUrl: settings.crossSub3ImageUrl,
      actionLabel: 'Request Site Assessment',
      topic: settings.crossSub3Title || 'On-Site Flooring Assessment',
    },
  ];

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.fromTo(
        '.gsap-cross-subsection',
        {
          y: 60,
          rotationX: -35,
          scale: 0.92,
          transformPerspective: 1000,
        },
        {
          y: 0,
          rotationX: 0,
          scale: 1,
          duration: 1.25,
          stagger: 0.12,
          ease: 'elastic.out(1.05, 0.6)',
        }
      );
    },
    { scope: sectionRef }
  );

  const handlePanelMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(e.currentTarget, {
      rotationY: nx * 12,
      rotationX: -ny * 12,
      transformPerspective: 900,
      duration: 0.4,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handlePanelLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(e.currentTarget, {
      rotationY: 0,
      rotationX: 0,
      duration: 1.0,
      ease: 'elastic.out(1.1, 0.5)',
      overwrite: 'auto',
    });
  };

  return (
    <section
      ref={sectionRef}
      id="cross-section"
      aria-label="Cross section bridging hero and collections divided into three subsections"
      className="relative z-30 -mt-8 md:-mt-12 pb-6 md:pb-10 bg-transparent"
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto">
        {/* Unified White Cross-Section Container Divided into Three Subsections Separated by a Thin Line */}
        <div
          ref={barRef}
          className="rounded-3xl bg-white text-[#0F2C59] overflow-hidden grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#0F2C59]/12 shadow-[0_24px_60px_rgba(11,29,51,0.14)]"
        >
          {subsections.map((item) => (
            <div
              key={item.number}
              onMouseMove={handlePanelMove}
              onMouseLeave={handlePanelLeave}
              className="gsap-cross-subsection bg-white text-[#0F2C59] p-7 sm:p-9 lg:p-10 flex flex-col justify-between will-change-transform"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs tracking-[0.15em] uppercase text-[#1E6F43] font-normal">
                    {item.tag}
                  </span>
                  <span className="font-display italic text-2xl text-[#1E6F43] tabular-nums">
                    {item.number}
                  </span>
                </div>

                {item.imageUrl && (
                  <div className="mt-4 aspect-[16/9] w-full rounded-xl overflow-hidden bg-zinc-100">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <h2 className="mt-3.5 bc-display text-2xl sm:text-3xl text-[#0F2C59] font-normal leading-snug">
                  {item.title}
                </h2>

                <p className="mt-3 text-sm sm:text-base leading-[1.7] text-[#475569] font-normal">
                  {item.description}
                </p>
              </div>

              <div className="mt-7 pt-3">
                {item.topic && onSelectTopic ? (
                  <button
                    type="button"
                    onClick={() => onSelectTopic(item.topic!)}
                    className="inline-flex items-center gap-2 text-sm font-normal text-[#1E6F43] hover:text-[#0F2C59] transition-colors cursor-pointer"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : (
                  <Link
                    href={item.href || '/collections'}
                    className="inline-flex items-center gap-2 text-sm font-normal text-[#1E6F43] hover:text-[#0F2C59] transition-colors"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
