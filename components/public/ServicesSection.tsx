'use client';

import { useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type { ServiceItem, SiteSettings } from '@/lib/types';
import { buildWhatsAppUrl } from '@/lib/validation';
import { SafeImage } from '@/components/SafeImage';

gsap.registerPlugin(ScrollTrigger);

interface ServicesSectionProps {
  services: ServiceItem[];
  settings?: SiteSettings;
  isLoading?: boolean;
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesSection({
  services,
  settings,
  isLoading = false,
  onSelectService,
}: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const featureCardRef = useRef<HTMLDivElement>(null);
  const imageFrameRef = useRef<HTMLDivElement>(null);

  const [selectedId, setSelectedId] = useState<string>('');
  const activeSystem =
    services.find((item) => item.id === selectedId) ?? services[0] ?? null;

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (services.length === 0) return;

      gsap.fromTo(
        '.gsap-service-tab',
        {
          x: -160,
          rotationY: 75,
          rotationZ: -14,
          skewY: 12,
          scale: 0.55,
          opacity: 0,
          transformPerspective: 1000,
        },
        {
          x: 0,
          rotationY: 0,
          rotationZ: 0,
          skewY: 0,
          scale: 1,
          opacity: 1,
          duration: 1.25,
          stagger: 0.08,
          ease: 'elastic.out(1.05, 0.6)',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      if (featureCardRef.current) {
        gsap.fromTo(
          featureCardRef.current,
          {
            y: 120,
            rotationX: -45,
            rotationY: -35,
            scale: 0.72,
            opacity: 0,
            transformPerspective: 1100,
          },
          {
            y: 0,
            rotationX: 0,
            rotationY: 0,
            scale: 1,
            opacity: 1,
            duration: 1.45,
            ease: 'elastic.out(1.08, 0.58)',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 74%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    },
    { scope: sectionRef, dependencies: [services.length] }
  );

  const handleSelectTab = (id: string) => {
    setSelectedId(id);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    if (featureCardRef.current) {
      gsap.fromTo(
        featureCardRef.current,
        {
          rotationY: -28,
          rotationX: 16,
          skewY: 5,
          scale: 0.9,
          transformPerspective: 1000,
        },
        {
          rotationY: 0,
          rotationX: 0,
          skewY: 0,
          scale: 1,
          duration: 1.15,
          ease: 'elastic.out(1.15, 0.5)',
          overwrite: 'auto',
        }
      );
    }

    if (imageFrameRef.current) {
      gsap.fromTo(
        imageFrameRef.current,
        {
          scale: 0.78,
          rotationZ: -6,
          skewX: 14,
        },
        {
          scale: 1,
          rotationZ: 0,
          skewX: 0,
          duration: 1.2,
          ease: 'elastic.out(1.2, 0.48)',
          overwrite: 'auto',
        }
      );
    }
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      className="py-20 md:py-28 bg-white text-[#0F2C59] overflow-hidden"
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto">
        {/* Editorial Section Heading on Clean White Background (From Firestore) */}
        <div>
          <h2
            id="services-heading"
            className="bc-display text-[clamp(2.5rem,4.5vw,4.25rem)] text-[#0F2C59] font-normal text-balance"
          >
            {(settings?.collectionsHeadline || 'Architectural flooring disciplines.')
              .replace(/^seven\s+/i, '')
              .replace(/^([a-z])/, (_, c: string) => c.toUpperCase())}
          </h2>
        </div>

        {isLoading ? (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            <div className="lg:col-span-5 h-96 rounded-3xl bg-[#EFF6FF] animate-pulse" />
            <div className="lg:col-span-7 h-96 rounded-3xl bg-[#EFF6FF] animate-pulse" />
          </div>
        ) : !activeSystem ? (
          <div className="mt-12 rounded-3xl bg-[#EFF6FF] p-12 text-center">
            <p className="text-base text-[#475569]">
              No surface collections published in Firestore yet.
            </p>
          </div>
        ) : (
          /* Borderless Soft-Curved Interactive Monograph: Left Blue Index + Right Soft Blue/White Feature */
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left 5-Column Architectural Blue Index with Leaf Green Active Tab */}
            <div
              role="tablist"
              aria-label="Flooring and Construction Systems"
              className="lg:col-span-5 rounded-3xl bg-[#0F2C59] text-white p-4 flex flex-col gap-2 shadow-xl"
            >
              {services.map((item, idx) => {
                const isSelected = item.id === activeSystem.id;
                const displayNumber = String(idx + 1).padStart(2, '0');
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectTab(item.id)}
                    className={`gsap-service-tab w-full text-left px-5 py-4.5 rounded-2xl transition-colors flex items-center justify-between gap-4 cursor-pointer will-change-transform ${
                      isSelected
                        ? 'bg-[#1E6F43] text-white shadow-lg'
                        : 'bg-transparent text-white/85 hover:bg-[#163D7A] hover:text-white'
                    }`}
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className={`font-display italic text-lg tabular-nums shrink-0 ${
                          isSelected ? 'text-white' : 'text-[#68D391]'
                        }`}
                      >
                        {displayNumber}
                      </span>
                      <div className="min-w-0">
                        <span className="font-display text-2xl sm:text-[26px] font-normal block truncate">
                          {item.title}
                        </span>
                        <span
                          className={`text-sm block truncate mt-0.5 font-normal ${
                            isSelected ? 'text-white/90' : 'text-white/70'
                          }`}
                        >
                          {item.categoryTag}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`grid w-9 h-9 rounded-full shrink-0 place-items-center transition-colors ${
                        isSelected
                          ? 'bg-white text-[#1E6F43]'
                          : 'bg-[#163D7A] text-[#68D391]'
                      }`}
                    >
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right 7-Column Soft Blue-White Feature Card */}
            <div
              ref={featureCardRef}
              className="lg:col-span-7 rounded-3xl bg-[#EFF6FF] text-[#0F2C59] p-5 sm:p-7 lg:p-9 flex flex-col justify-between will-change-transform"
            >
              {/* Curved Image Frame */}
              <div
                ref={imageFrameRef}
                className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#0F2C59] will-change-transform"
              >
                <SafeImage
                  src={activeSystem.imageUrl}
                  alt={`${activeSystem.title} — ${settings?.businessName || 'Floor Master'}`}
                  fallbackTitle={activeSystem.title}
                  className="w-full h-full object-cover transition-all duration-700"
                />
              </div>

              {/* Editorial Readout Body */}
              <div className="pt-7 sm:pt-8 px-1 sm:px-2">
                <p className="text-xs sm:text-sm tracking-[0.12em] uppercase text-[#1E6F43] font-normal">
                  {activeSystem.idealSpaces}
                </p>

                <h3 className="mt-2 bc-display text-3xl sm:text-4xl lg:text-5xl text-[#0F2C59] font-normal">
                  {activeSystem.title}
                </h3>

                <p className="mt-4 text-base md:text-lg leading-[1.75] text-[#334155] font-normal">
                  {activeSystem.description}
                </p>

                {/* Curved Action Buttons */}
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectService(activeSystem.title)}
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal tracking-[0.03em] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Request Quote for {activeSystem.title}</span>
                    <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
                  </button>

                  {settings?.whatsappNumber && (
                    <a
                      href={buildWhatsAppUrl(
                        settings.whatsappNumber,
                        `Hello ${settings.businessName || 'Floor Master'}, I would like details and a quotation for ${activeSystem.title}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#0F2C59] hover:bg-[#163D7A] text-white text-sm font-normal transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 text-[#68D391]" aria-hidden="true" />
                      <span>Inquire via WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4 text-white/75" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
