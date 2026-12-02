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

interface HeroSectionProps {
  settings: SiteSettings;
  onOpenInquiry: () => void;
}

const LEGACY_HERO_IMAGES = new Set([
  '/images/hero-construction.jpg',
  '/images/hero-titanium-flooring.jpg',
]);

const LEGACY_HEADLINES = new Set([
  'floors that define your space.',
  'floors that define your space',
]);

const LEGACY_SUBHEADLINES = new Set([
  'from premium titanium flooring to precision concrete polishing, we create beautiful, durable flooring solutions for residential and commercial spaces.',
]);

const DEFAULT_HEADLINE = 'Exceptional Floors. Endless Possibilities.';
const DEFAULT_DESCRIPTION =
  'Transforming residential and commercial spaces with premium flooring solutions, precision craftsmanship and lasting finishes.';

function splitHeadlineLines(headline: string): [string, string | null] {
  const clean = headline.trim();
  if (!clean || clean.toLowerCase() === DEFAULT_HEADLINE.toLowerCase()) {
    return ['Exceptional Floors.', 'Endless Possibilities.'];
  }
  const periodIndex = clean.indexOf('. ');
  if (periodIndex !== -1 && periodIndex < clean.length - 2) {
    return [clean.slice(0, periodIndex + 1), clean.slice(periodIndex + 2)];
  }
  const words = clean.split(/\s+/);
  if (words.length <= 2) {
    return [clean, null];
  }
  const midpoint = Math.ceil(words.length / 2);
  return [words.slice(0, midpoint).join(' '), words.slice(midpoint).join(' ')];
}

export function HeroSection({ settings, onOpenInquiry }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaParallaxRef = useRef<HTMLDivElement>(null);

  const heroImage =
    settings.heroImageUrl && !LEGACY_HERO_IMAGES.has(settings.heroImageUrl)
      ? settings.heroImageUrl
      : '/images/hero-architectural-floor.jpg';

  const rawHeadline = settings.heroHeadline?.trim() || '';
  const effectiveHeadline =
    !rawHeadline || LEGACY_HEADLINES.has(rawHeadline.toLowerCase())
      ? DEFAULT_HEADLINE
      : rawHeadline;

  const [headlinePrimary, headlineSecondary] = splitHeadlineLines(effectiveHeadline);

  const rawSubheadline = settings.heroSubheadline?.trim() || '';
  const description =
    !rawSubheadline || LEGACY_SUBHEADLINES.has(rawSubheadline.toLowerCase())
      ? DEFAULT_DESCRIPTION
      : rawSubheadline;

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const entrance = gsap.timeline({
        defaults: { ease: 'power3.out' },
      });

      entrance
        .fromTo(
          '.gsap-hero-image',
          { scale: 1.07, opacity: 0.85 },
          { scale: 1, opacity: 1, duration: 1.35 },
          0
        )
        .fromTo(
          '.gsap-hero-reveal',
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.1 },
          0.08
        )
        .fromTo(
          '.gsap-hero-fade',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, stagger: 0.1 },
          0.26
        );

      if (mediaParallaxRef.current) {
        gsap.fromTo(
          mediaParallaxRef.current,
          { yPercent: 0, scale: 1 },
          {
            yPercent: 8,
            scale: 1.05,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label="Architectural flooring showcase"
      className="relative bg-[#20211F] text-[#F7F6F2] pt-[72px] md:pt-[76px] border-b border-white/10 overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[42%_58%] lg:min-h-[calc(100svh-76px)] items-stretch">
        {/* 42% Charcoal Content Panel */}
        <div className="bg-[#20211F] flex flex-col justify-center px-6 sm:px-10 md:px-14 lg:px-12 xl:px-16 py-14 sm:py-16 lg:py-20 lg:border-r lg:border-white/10">
          <div className="max-w-[32rem]">
            <h1 className="font-display font-bold text-[clamp(2.35rem,3.9vw,4rem)] leading-[1.06] tracking-[-0.035em] text-[#F7F6F2] text-balance">
              <span className="block overflow-hidden pb-1">
                <span className="gsap-hero-reveal block will-change-transform">
                  {headlinePrimary}
                </span>
              </span>
              {headlineSecondary && (
                <span className="block overflow-hidden pb-1">
                  <span className="gsap-hero-reveal block text-[#F7F6F2] will-change-transform">
                    {headlineSecondary}
                  </span>
                </span>
              )}
            </h1>

            <p className="gsap-hero-fade font-display font-medium mt-6 max-w-[44ch] text-[15px] md:text-[17px] leading-[1.68] text-[#F7F6F2]/80 will-change-transform">
              {description}
            </p>

            <div className="gsap-hero-fade mt-10 flex flex-wrap items-center gap-4 will-change-transform">
              <a
                href="#services"
                className="group inline-flex min-h-[50px] items-center justify-center gap-3 px-6 py-3.5 bg-[#B58B5B] hover:bg-[#c39a69] text-[#20211F] font-display text-xs font-bold tracking-[0.06em] uppercase transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B58B5B]"
              >
                <RollingText label="EXPLORE OUR SERVICES" />
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>

              <button
                type="button"
                onClick={onOpenInquiry}
                className="inline-flex min-h-[50px] items-center justify-center px-6 py-3.5 border border-[#F7F6F2]/30 hover:border-[#B58B5B] bg-transparent hover:bg-[#F7F6F2]/5 text-[#F7F6F2] font-display text-xs font-bold tracking-[0.06em] uppercase transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B58B5B]"
              >
                <RollingText label="GET A FREE QUOTE" />
              </button>
            </div>
          </div>
        </div>

        {/* 58% Immersive Flooring Photograph */}
        <div className="relative min-h-[52svh] sm:min-h-[60svh] lg:min-h-full bg-[#20211F] overflow-hidden">
          <div
            ref={mediaParallaxRef}
            className="absolute inset-0 w-full h-full will-change-transform"
          >
            <div className="gsap-hero-image w-full h-full will-change-transform">
              <SafeImage
                src={heroImage}
                alt="Seamless honed titanium and diamond-polished architectural concrete floor in a minimalist daylight gallery"
                fallbackTitle="Architectural Honed Concrete & Titanium Flooring"
                className="w-full h-full object-cover object-[center_64%]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
