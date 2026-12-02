'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type { SiteSettings } from '@/lib/types';
import { buildWhatsAppUrl } from '@/lib/validation';
import { SafeImage } from '@/components/SafeImage';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  settings: SiteSettings;
  onOpenInquiry: () => void;
}

const FALLBACK_HERO_SLIDES = [
  '/images/hero-architectural-floor.jpg',
  '/images/hero-titanium-flooring.jpg',
  '/images/concrete-cut-polish.jpg',
  '/images/epoxy-metallic-flooring.jpg',
];

export function HeroSection({ settings, onOpenInquiry }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgWrapperRef = useRef<HTMLDivElement>(null);
  const contentWrapperRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const slides = useMemo(() => {
    if (Array.isArray(settings.heroImageUrls) && settings.heroImageUrls.length > 0) {
      const valid = settings.heroImageUrls.map((u) => u.trim()).filter(Boolean);
      if (valid.length > 0) return valid;
    }
    if (settings.heroImageUrl?.trim()) {
      return [settings.heroImageUrl.trim()];
    }
    return FALLBACK_HERO_SLIDES;
  }, [settings.heroImageUrl, settings.heroImageUrls]);

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const safeIndex = currentSlideIndex < slides.length ? currentSlideIndex : 0;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      // 1. Surreal 3D Helix Word Unfold Entrance
      gsap.fromTo(
        '.gsap-weird-word',
        {
          y: 130,
          rotationX: -135,
          rotationY: 55,
          rotationZ: (i: number) => (i % 2 === 0 ? -24 : 24),
          skewX: 28,
          scale: 0.35,
          opacity: 0,
          transformPerspective: 1000,
        },
        {
          y: 0,
          rotationX: 0,
          rotationY: 0,
          rotationZ: 0,
          skewX: 0,
          scale: 1,
          opacity: 1,
          duration: 1.55,
          stagger: 0.11,
          ease: 'elastic.out(1.15, 0.5)',
        }
      );

      // 2. Elastic Warp Entrance for Subelements
      gsap.fromTo(
        '.gsap-editorial-hero',
        {
          y: 75,
          rotationX: 65,
          skewY: 8,
          scale: 0.72,
          opacity: 0,
          transformPerspective: 900,
        },
        {
          y: 0,
          rotationX: 0,
          skewY: 0,
          scale: 1,
          opacity: 1,
          duration: 1.35,
          stagger: 0.12,
          delay: 0.18,
          ease: 'elastic.out(1.05, 0.58)',
        }
      );

      // 3. Scroll-Scrubbed Vortex Portal Morph on Scroll Down
      if (sectionRef.current && bgWrapperRef.current && contentWrapperRef.current) {
        gsap.to(bgWrapperRef.current, {
          scale: 1.36,
          rotationZ: 4.5,
          skewX: -3,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });

        gsap.to(contentWrapperRef.current, {
          y: -170,
          rotationX: 55,
          rotationZ: -3,
          scale: 0.76,
          autoAlpha: 0.1,
          transformPerspective: 1000,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }
    },
    { scope: sectionRef }
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    if (titleRef.current) {
      gsap.to(titleRef.current, {
        rotationY: nx * 24,
        rotationX: -ny * 22,
        skewX: nx * 10,
        x: nx * 26,
        y: ny * 18,
        transformPerspective: 1000,
        duration: 0.75,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }

    if (bgWrapperRef.current) {
      gsap.to(bgWrapperRef.current, {
        x: -nx * 36,
        y: -ny * 28,
        rotationZ: nx * 2.5,
        duration: 1.1,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const handleMouseLeave = () => {
    if (titleRef.current) {
      gsap.to(titleRef.current, {
        rotationY: 0,
        rotationX: 0,
        skewX: 0,
        x: 0,
        y: 0,
        duration: 1.2,
        ease: 'elastic.out(1.1, 0.45)',
        overwrite: 'auto',
      });
    }
    if (bgWrapperRef.current) {
      gsap.to(bgWrapperRef.current, {
        x: 0,
        y: 0,
        rotationZ: 0,
        duration: 1.2,
        ease: 'elastic.out(1, 0.5)',
        overwrite: 'auto',
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Floor Master Architectural Flooring Portfolio"
      className="relative w-full h-screen min-h-[640px] max-h-screen overflow-hidden bg-[#0B1D33] text-white flex items-center justify-center"
    >
      {/* Full-Size Background Hero Slideshow with Surreal Warp Wrapper */}
      <div
        ref={bgWrapperRef}
        className="absolute inset-0 w-full h-full scale-[1.06] will-change-transform"
      >
        {slides.map((imageUrl, idx) => {
          const isActive = idx === safeIndex;
          return (
            <SafeImage
              key={`${idx}-${imageUrl}`}
              src={imageUrl}
              alt={`Floor Master Architectural Flooring Slide ${idx + 1}`}
              fallbackTitle="Floor Master Sri Lanka"
              className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-1000 ease-out ${
                isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
              }`}
            />
          );
        })}
        {/* Deep Architectural Blue & Subtle Leaf-Tinted Atmospheric Overlay for Legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0B1D33]/75 via-[#0B1D33]/55 to-[#0B1D33]/90"
        />
      </div>

      {/* Centered Editorial Content with Oversized 3D Kinetic Display Title */}
      <div
        ref={contentWrapperRef}
        className="relative z-10 w-[min(1240px,calc(100%-32px))] md:w-[min(1240px,calc(100%-64px))] mx-auto flex flex-col items-center text-center pt-14 will-change-transform"
      >
        <p className="gsap-editorial-hero text-xs sm:text-sm tracking-[0.2em] uppercase text-[#68D391] font-normal">
          {settings.heroEyebrow}
        </p>

        <h1
          ref={titleRef}
          className="mt-5 bc-display text-[clamp(3.1rem,6.6vw,6.4rem)] text-white font-normal max-w-[16ch] text-balance will-change-transform"
        >
          {(settings.heroHeadline || 'Exceptional Floors. Endless Possibilities.')
            .trim()
            .split(/\s+/)
            .map((word, idx, arr) => {
              const isHighlighted = idx === Math.max(0, arr.length - 2) && arr.length > 2;
              return (
                <span
                  key={`${idx}-${word}`}
                  className={`gsap-weird-word inline-block ${
                    idx < arr.length - 1 ? 'mr-[0.25em]' : ''
                  } ${isHighlighted ? 'italic text-[#68D391]' : ''}`}
                >
                  {word}
                </span>
              );
            })}
        </h1>

        <p className="gsap-editorial-hero mt-6 max-w-[56ch] text-base sm:text-lg md:text-xl font-normal leading-[1.7] text-white/90">
          {settings.heroSubheadline}
        </p>

        {/* Centered Soft Curved Editorial CTA Pair */}
        <div className="gsap-editorial-hero mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onOpenInquiry}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#38A169] hover:bg-[#2F855A] text-white text-base font-normal transition-colors cursor-pointer shadow-xl shadow-black/25"
          >
            <span>Get a Free Quote</span>
            <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
          </button>

          <Link
            href="/collections"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#102845]/80 hover:bg-[#163458] backdrop-blur-md text-white text-base font-normal transition-colors"
          >
            <span>Explore Our Services</span>
          </Link>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-base font-normal transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#68D391]" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>

        {/* Minimal Slide Switcher Dots (Only rendered when > 1 slide exists) */}
        {slides.length > 1 && (
          <div
            role="tablist"
            aria-label="Hero background slideshow"
            className="mt-8 flex items-center justify-center gap-2"
          >
            {slides.map((_, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show hero slide ${idx + 1}`}
                  onClick={() => setCurrentSlideIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                    isActive
                      ? 'w-7 bg-[#68D391]'
                      : 'w-2 bg-white/35 hover:bg-white/65'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
