'use client';

import Link from 'next/link';
import type { SiteSettings } from '@/lib/types';
import { buildTelUrl, buildWhatsAppUrl } from '@/lib/validation';

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const year = new Date().getFullYear();
  const telHref = buildTelUrl(settings.phoneNumber);
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );

  const brandLabel = settings.businessName?.trim() || 'Floor Master';

  return (
    <footer className="bg-[#1B5E3A] text-white pt-14 pb-12">
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto">
        <div className="rounded-3xl bg-[#1B5E3A] text-white py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Column 1: Brand & Editorial Identity */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              aria-label={`${brandLabel} home`}
              className="inline-flex items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt={brandLabel}
                className="h-14 sm:h-16 w-auto object-contain bg-white px-3.5 py-2 rounded-xl"
              />
            </Link>

            <p className="max-w-[380px] mt-3.5 text-base leading-[1.75] text-white/90 font-normal">
              Architectural titanium cement, diamond concrete cutting &amp; polishing, seamless epoxy finishes, engineered timber, waterproofing, and interior craft across Sri Lanka.
            </p>
          </div>

          {/* Column 2: Index Navigation */}
          <div className="lg:col-span-3">
            <h4 className="mb-4 text-xs sm:text-sm tracking-[0.14em] uppercase text-[#A7F3D0] font-normal">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-base text-white/90 font-normal">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/collections" className="hover:text-white transition-colors">
                  Collections
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-white transition-colors">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link href="/consultation" className="hover:text-white transition-colors">
                  Consultation
                </Link>
              </li>
              <li>
                <Link href="/request-consultation" className="hover:text-white transition-colors">
                  Request Consultation
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Direct Studio Contact */}
          <div className="lg:col-span-4">
            <h4 className="mb-4 text-xs sm:text-sm tracking-[0.14em] uppercase text-[#A7F3D0] font-normal">
              Concierge &amp; Studio
            </h4>
            <ul className="space-y-3.5 text-base text-white/90 font-normal">
              <li>
                <span className="block text-xs uppercase tracking-[0.08em] text-[#A7F3D0]">
                  Telephone &amp; WhatsApp
                </span>
                <a
                  href={telHref}
                  className="mt-0.5 inline-block text-white hover:text-[#A7F3D0] transition-colors tabular-nums"
                >
                  {settings.phoneNumber}
                </a>
              </li>
              {settings.email && (
                <li>
                  <span className="block text-xs uppercase tracking-[0.08em] text-[#A7F3D0]">
                    Electronic Mail
                  </span>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-0.5 inline-block text-white hover:text-[#A7F3D0] transition-colors break-all"
                  >
                    {settings.email}
                  </a>
                </li>
              )}
              <li>
                <span className="block text-xs uppercase tracking-[0.08em] text-[#A7F3D0]">
                  Studio &amp; Hours
                </span>
                <span className="mt-0.5 block text-white">{settings.address}</span>
                <span className="block text-sm text-white/80 mt-0.5">
                  {settings.workingHours}
                </span>
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-white/90">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                WhatsApp
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={telHref}
                className="hover:text-white transition-colors"
              >
                Call
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm text-white/80">
          <span>
            © {year} {brandLabel}. All rights reserved.
          </span>
          <span>Architectural Flooring &amp; Surface Craft — Sri Lanka</span>
        </div>
      </div>
    </footer>
  );
}
