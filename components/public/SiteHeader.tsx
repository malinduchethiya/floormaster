'use client';

import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import type { SiteSettings } from '@/lib/types';
import { buildTelUrl, buildWhatsAppUrl } from '@/lib/validation';
import { RollingText } from './RollingText';

interface SiteHeaderProps {
  settings: SiteSettings;
  onOpenInquiry: () => void;
}

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About Us' },
  { href: '#services', label: 'Services' },
  { href: '#projects', label: 'Our Projects' },
  { href: '#contact', label: 'Contact' },
];

export function SiteHeader({ settings, onOpenInquiry }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  const normalizedName = settings.businessName?.trim();
  const brandLabel =
    normalizedName &&
    normalizedName.toLowerCase() !== 'master flooring & constructions'
      ? normalizedName
      : 'Floormaster';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 border-b border-white/10 text-[#F7F6F2] ${
        scrolled
          ? 'bg-[#20211F]/98 backdrop-blur-md'
          : 'bg-[#20211F]/95 backdrop-blur-sm'
      }`}
    >
      <div className="w-[min(1440px,calc(100%-32px))] md:w-[min(1440px,calc(100%-64px))] mx-auto h-[72px] md:h-[76px] flex items-center justify-between gap-8">
        {/* Zone 1: Clean Typographic Wordmark */}
        <a
          href="#home"
          aria-label={`${brandLabel} home`}
          className="font-display text-[15px] md:text-[17px] font-bold tracking-[0.04em] uppercase text-[#F7F6F2] whitespace-nowrap shrink-0"
        >
          <RollingText label={brandLabel} />
        </a>

        {/* Zone 2: 5 concise single-line text nav links with GSAP RollingText */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-8 text-[13px] font-medium text-[#F7F6F2]/85"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#B58B5B] transition-colors whitespace-nowrap shrink-0"
            >
              <RollingText label={link.label} />
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA button with RollingText */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenInquiry}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#B58B5B] hover:bg-[#a1784a] text-[#20211F] text-xs font-bold tracking-[0.06em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RollingText label="GET A FREE QUOTE" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="lg:hidden relative z-50 inline-flex items-center justify-center w-10 h-10 border border-white/25 text-[#F7F6F2] hover:border-[#B58B5B] transition-colors cursor-pointer"
          >
            {menuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="lg:hidden fixed inset-0 z-40 bg-[#20211F] text-[#F7F6F2] flex flex-col justify-between px-6 pt-24 pb-10"
        >
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="font-display text-2xl font-bold tracking-tight text-[#F7F6F2] hover:text-[#B58B5B] border-b border-white/10 pb-3.5 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenInquiry();
              }}
              className="w-full py-3.5 px-5 bg-[#B58B5B] text-[#20211F] text-xs font-bold tracking-[0.06em] uppercase text-center cursor-pointer"
            >
              GET A FREE QUOTE
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="w-full py-3.5 px-5 border border-white/20 text-[#F7F6F2] text-xs font-semibold tracking-[0.04em] uppercase text-center"
            >
              WhatsApp Direct
            </a>
            <a
              href={telHref}
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 py-2 text-sm text-[#D8D0C3] tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#B58B5B]" aria-hidden="true" />
              <span>{settings.phoneNumber}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
