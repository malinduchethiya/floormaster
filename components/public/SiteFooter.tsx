'use client';

import Link from 'next/link';
import type { SiteSettings } from '@/lib/types';
import { buildTelUrl, buildWhatsAppUrl } from '@/lib/validation';

interface SiteFooterProps {
  settings: SiteSettings;
}

const FOOTER_SERVICES = [
  'Titanium Flooring',
  'Concrete Cutting & Polishing',
  'Epoxy & Metallic Flooring',
  'Wooden Flooring',
  'Waterproofing & Floor Sealing',
  'Carpeting Works',
  'Interior & Construction Works',
];

export function SiteFooter({ settings }: SiteFooterProps) {
  const year = new Date().getFullYear();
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
    <footer className="bg-[#20211F] text-[#F7F6F2] pt-20 pb-12 border-t-2 border-[#B58B5B]">
      <div className="w-[min(1280px,calc(100%-32px))] md:w-[min(1280px,calc(100%-56px))] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-16 border-b border-white/10">
          {/* Column 1: Wordmark & Description */}
          <div className="lg:col-span-4">
            <a
              href="#home"
              className="font-display text-base sm:text-lg font-bold tracking-[0.04em] uppercase text-[#F7F6F2]"
            >
              {brandLabel}
            </a>

            <p className="max-w-[340px] mt-4 text-sm leading-[1.7] text-[#D8D0C3]/75">
              Specialist residential, commercial, and industrial flooring installations, surface polishing, waterproofing, and general construction works across Sri Lanka.
            </p>

            <p className="mt-4 text-xs font-medium uppercase tracking-[0.1em] text-[#B58B5B]">
              Residential · Commercial · Industrial
            </p>
          </div>

          {/* Column 2: Navigation Links */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-[#B58B5B]">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D8D0C3]/80">
              <li>
                <a href="#home" className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-white transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#projects" className="hover:text-white transition-colors">
                  Our Projects
                </a>
              </li>
              <li>
                <a href="#process" className="hover:text-white transition-colors">
                  How We Work
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Flooring & Construction Services */}
          <div className="lg:col-span-3">
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-[#B58B5B]">
              Flooring Systems
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D8D0C3]/80">
              {FOOTER_SERVICES.map((service) => (
                <li key={service}>
                  <a
                    href="#services"
                    className="hover:text-white transition-colors"
                  >
                    {service}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Direct Channels */}
          <div className="lg:col-span-3">
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.12em] text-[#B58B5B]">
              Contact Details
            </h4>
            <ul className="space-y-3 text-sm text-[#D8D0C3]/80">
              <li>
                <span className="block text-xs text-[#77766F]">Phone</span>
                <a
                  href={telHref}
                  className="font-semibold text-[#F7F6F2] hover:text-[#B58B5B] transition-colors tabular-nums"
                >
                  {settings.phoneNumber}
                </a>
              </li>
              {settings.email && (
                <li>
                  <span className="block text-xs text-[#77766F]">Email</span>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-[#F7F6F2] hover:text-[#B58B5B] transition-colors break-all"
                  >
                    {settings.email}
                  </a>
                </li>
              )}
              <li>
                <span className="block text-xs text-[#77766F]">Location &amp; Hours</span>
                <span className="block text-[#D8D0C3]/80">{settings.address}</span>
                <span className="block text-xs text-[#77766F] mt-0.5">
                  {settings.workingHours}
                </span>
              </li>
            </ul>

            <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-4 text-xs font-semibold uppercase tracking-[0.06em] text-[#D8D0C3]">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#B58B5B] transition-colors"
              >
                WhatsApp
              </a>
              <span aria-hidden="true" className="text-white/25">·</span>
              <a
                href={telHref}
                className="hover:text-[#B58B5B] transition-colors"
              >
                Call Direct
              </a>
              <span aria-hidden="true" className="text-white/25">·</span>
              <Link
                href="/admin"
                className="hover:text-[#B58B5B] transition-colors"
              >
                Admin Portal
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#77766F]">
          <span>
            © {year} {brandLabel}. All rights reserved.
          </span>
          <span>Flooring &amp; Construction Specialists — Sri Lanka</span>
        </div>
      </div>
    </footer>
  );
}
