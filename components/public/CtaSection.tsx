'use client';

import { useRef } from 'react';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type { SiteSettings } from '@/lib/types';
import { buildTelUrl, buildWhatsAppUrl } from '@/lib/validation';
import { SafeImage } from '@/components/SafeImage';

gsap.registerPlugin(ScrollTrigger);

interface CtaSectionProps {
  settings: SiteSettings;
  onOpenInquiry: () => void;
}

export function CtaSection({ settings, onOpenInquiry }: CtaSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pavilionRef = useRef<HTMLDivElement>(null);
  const imageCardRef = useRef<HTMLDivElement>(null);

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );
  const telHref = buildTelUrl(settings.phoneNumber);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      if (pavilionRef.current) {
        gsap.fromTo(
          pavilionRef.current,
          {
            scale: 0.68,
            rotationX: -55,
            rotationZ: -5,
            skewX: 12,
            y: 120,
            opacity: 0,
            transformPerspective: 1100,
          },
          {
            scale: 1,
            rotationX: 0,
            rotationZ: 0,
            skewX: 0,
            y: 0,
            opacity: 1,
            duration: 1.5,
            ease: 'elastic.out(1.1, 0.55)',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      if (imageCardRef.current) {
        gsap.to(imageCardRef.current, {
          rotationZ: 2.2,
          y: -10,
          duration: 3.1,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        });
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="consultation"
      aria-labelledby="cta-transform-heading"
      className="py-16 md:py-24 bg-white text-[#0F2C59] overflow-hidden"
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto">
        <div
          ref={pavilionRef}
          className="rounded-3xl bg-white text-[#0F2C59] p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center overflow-hidden will-change-transform"
        >
          <div className="lg:col-span-7 flex flex-col justify-center">
            <h2
              id="cta-transform-heading"
              className="bc-display text-[clamp(2.5rem,4.5vw,4.25rem)] text-[#0F2C59] font-normal text-balance"
            >
              {settings.consultationHeadline}
            </h2>

            <p className="mt-4 max-w-[52ch] text-base md:text-lg leading-[1.75] text-[#475569] font-normal">
              {settings.consultationDescription}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onOpenInquiry}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal tracking-[0.03em] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Request a Private Quote</span>
                <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#0F2C59] hover:bg-[#163D7A] text-white text-sm font-normal transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#68D391]" aria-hidden="true" />
                <span>WhatsApp Concierge</span>
              </a>

              <a
                href={telHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-full bg-[#EFF6FF] hover:bg-[#E0EEFF] text-[#0F2C59] text-sm font-normal transition-colors tabular-nums whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#1E6F43]" aria-hidden="true" />
                <span>{settings.phoneNumber}</span>
              </a>
            </div>
          </div>

          <div
            ref={imageCardRef}
            className="lg:col-span-5 relative aspect-[16/11] w-full rounded-2xl overflow-hidden bg-white will-change-transform"
          >
            <SafeImage
              src={settings.consultationImageUrl || '/images/epoxy-metallic-flooring.jpg'}
              alt={`${settings.businessName} consultation`}
              fallbackTitle={settings.businessName}
              className="absolute inset-0 w-full h-full object-cover rounded-2xl"
            />
            {settings.consultationBadge && (
              <div className="absolute bottom-4 right-4 rounded-full bg-white/95 text-[#0F2C59] px-4 py-1.5 text-xs sm:text-sm font-normal shadow-md">
                <span className="text-[#1E6F43]">{settings.consultationBadge}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
