'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, MessageCircle, Phone, X } from 'lucide-react';
import gsap from 'gsap';
import type { SiteSettings } from '@/lib/types';
import { buildTelUrl, buildWhatsAppUrl } from '@/lib/validation';

interface SiteHeaderProps {
  settings: SiteSettings;
  onOpenInquiry?: () => void;
}

const NAV_LINKS = [
  { href: '/', label: 'Overview' },
  { href: '/collections', label: 'Collections' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/consultation', label: 'Consultation' },
];

export function SiteHeader({ settings }: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const checkScroll = () => {
      const heroEl = document.getElementById('home');
      const threshold = heroEl
        ? heroEl.offsetTop + heroEl.offsetHeight - 80
        : 220;
      const isPast = window.scrollY > threshold;
      setPastHero(isPast);
    };

    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [pathname]);

  useEffect(() => {
    if (!headerRef.current) return;
    if (pastHero && !menuOpen) {
      gsap.to(headerRef.current, {
        yPercent: -120,
        rotationX: 35,
        scale: 0.94,
        autoAlpha: 0,
        duration: 0.55,
        ease: 'back.in(1.7)',
        overwrite: 'auto',
      });
    } else {
      gsap.to(headerRef.current, {
        yPercent: 0,
        rotationX: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 0.65,
        ease: 'elastic.out(1, 0.75)',
        overwrite: 'auto',
      });
    }
  }, [pastHero, menuOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const telHref = buildTelUrl(settings.phoneNumber);
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );

  const brandLabel = settings.businessName?.trim() || 'Floor Master';

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-40 bg-transparent origin-top ${
        pastHero && !menuOpen ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto h-20 md:h-24 flex items-center justify-between gap-8">
        {/* Zone 1: Floor Master Brand Logo */}
        <Link
          href="/"
          aria-label={`${brandLabel} home`}
          className="inline-flex items-center shrink-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt={brandLabel}
            className="h-12 md:h-14 w-auto object-contain bg-white/95 px-3 py-1.5 rounded-xl"
          />
        </Link>

        {/* Zone 2: Single-Line Editorial Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-8 bg-transparent text-[15px] font-normal text-white"
        >
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`py-0.5 transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#68D391]' : 'text-white hover:text-[#68D391]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action Button with Curved Border -> Dedicated Request Consultation Page */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/request-consultation"
            className="hidden sm:inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal tracking-[0.03em] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-black/15"
          >
            <span>Request Consultation</span>
            <ArrowUpRight className="w-4 h-4 text-white" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="lg:hidden relative z-50 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0F2C59]/85 backdrop-blur-md text-white hover:bg-[#1E6F43] transition-colors cursor-pointer"
          >
            {menuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Borderless Editorial Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="lg:hidden fixed inset-0 z-40 bg-[#0F2C59] text-white flex flex-col justify-between px-6 pt-28 pb-8"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link, idx) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between py-4 px-5 rounded-2xl hover:bg-[#163D7A] font-display text-3xl font-normal transition-colors ${
                    isActive ? 'bg-[#163D7A] text-[#68D391]' : 'text-white'
                  }`}
                >
                  <span>{link.label}</span>
                  <span className="font-sans text-sm text-[#68D391] tabular-nums">
                    0{idx + 1}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="flex flex-col gap-3">
            <Link
              href="/request-consultation"
              onClick={() => setMenuOpen(false)}
              className="w-full py-4 px-6 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-base font-normal text-center cursor-pointer"
            >
              Request Project Consultation
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-4 px-6 rounded-full bg-white text-[#0F2C59] text-base font-normal text-center"
            >
              <MessageCircle className="w-4 h-4 text-[#1E6F43]" aria-hidden="true" />
              <span>WhatsApp Concierge</span>
            </a>
            <a
              href={telHref}
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 py-2 text-base text-white/85 tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#68D391]" aria-hidden="true" />
              <span>{settings.phoneNumber}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
