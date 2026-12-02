'use client';

import { useState } from 'react';
import { ArrowRight, Check, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { ServiceItem, SiteSettings } from '@/lib/types';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  composeInquiryMessage,
} from '@/lib/validation';

interface ContactSectionProps {
  settings: SiteSettings;
  services: ServiceItem[];
}

const DEFAULT_SERVICE_OPTIONS = [
  'Titanium Flooring',
  'Concrete Cutting & Polishing',
  'Epoxy Flooring',
  'Metallic Epoxy Flooring',
  'Wooden Flooring',
  'Floor Designing',
  'Waterproofing & Floor Sealing',
  'Carpeting Works',
  'Interior and General Construction Works',
];

export function ContactSection({ settings, services }: ContactSectionProps) {
  const serviceOptions =
    services.length > 0
      ? Array.from(
          new Set([
            ...DEFAULT_SERVICE_OPTIONS,
            ...services.map((s) => s.title),
          ])
        )
      : DEFAULT_SERVICE_OPTIONS;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceRequired, setServiceRequired] = useState(serviceOptions[0]);
  const [projectLocation, setProjectLocation] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const telHref = buildTelUrl(settings.phoneNumber);
  const directWhatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );

  const composedNotes = [
    projectLocation.trim() ? `Location: ${projectLocation.trim()}.` : '',
    email.trim() ? `Email: ${email.trim()}.` : '',
    projectDescription.trim(),
  ]
    .filter(Boolean)
    .join(' ');

  const composedMessage = composeInquiryMessage(
    settings.whatsappDefaultMessage,
    fullName,
    phone,
    serviceRequired,
    composedNotes
  );

  const inquiryWhatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    composedMessage
  );

  const inquiryMailtoHref = settings.email
    ? `mailto:${settings.email}?subject=${encodeURIComponent(
        `Project Inquiry: ${serviceRequired} — ${fullName.trim() || 'Website Visitor'}`
      )}&body=${encodeURIComponent(composedMessage)}`
    : telHref;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.trim().replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone or WhatsApp contact number.');
      return;
    }
    if (!projectDescription.trim()) {
      setError('Please enter a brief description of your flooring or construction project.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-20 md:py-28 bg-[#F4F5F6] text-[#111315] border-b border-[#111315]/15"
    >
      <div className="w-[min(1440px,calc(100%-32px))] md:w-[min(1440px,calc(100%-56px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#111315]/15 bg-white">
          {/* Left 5-Col Direct Engineering & WhatsApp Dispatch Panel */}
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 bg-[#111315] text-[#F4F5F6] border-b lg:border-b-0 lg:border-r border-[#111315]/15 flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#E05A2B]">
                12 · DIRECT CONTACT &amp; PROJECT INTAKE
              </p>
              <h2
                id="contact-heading"
                className="mt-2 bc-display text-[clamp(1.85rem,3vw,2.65rem)] text-[#F4F5F6] text-balance"
              >
                Dispatch Your Project Brief or Chat on WhatsApp.
              </h2>
              <p className="mt-3 text-sm leading-[1.65] text-[#E2E5E9]/80">
                Send your site location, floor plan, or slab photos directly on WhatsApp for rapid technical guidance, or complete the specification intake form.
              </p>

              {/* High-Contrast WhatsApp Fast-Channel Block */}
              <div className="mt-6 p-5 bg-[#191C20] border border-white/15">
                <p className="font-mono text-xs font-bold uppercase text-[#E05A2B]">
                  FASTEST RESPONSE · SRI LANKA
                </p>
                <p className="mt-1 font-display text-base font-bold text-[#F4F5F6]">
                  Direct WhatsApp Engineering &amp; Quotation Line
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <a
                    href={directWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 px-4 py-2 bg-[#E05A2B] hover:bg-[#c94c20] text-white font-display text-xs font-bold uppercase tracking-[0.05em] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Open WhatsApp</span>
                  </a>
                  <a
                    href={telHref}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 px-4 py-2 border border-white/25 hover:border-white/50 text-[#F4F5F6] font-mono text-xs font-bold transition-colors tabular-nums whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#E05A2B]" aria-hidden="true" />
                    <span>{settings.phoneNumber}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Structured Contact Telemetry */}
            <div className="mt-8 pt-6 border-t border-white/15 space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#E05A2B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block font-mono text-[11px] uppercase text-[#E2E5E9]/60">
                    TELEPHONE &amp; HOURS
                  </span>
                  <a
                    href={telHref}
                    className="mt-0.5 inline-block font-mono text-sm font-bold text-[#F4F5F6] hover:text-[#E05A2B] tabular-nums"
                  >
                    {settings.phoneNumber}
                  </a>
                  <span className="block text-[#E2E5E9]/70 mt-0.5">
                    {settings.workingHours}
                  </span>
                </div>
              </div>

              {settings.email && (
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#E05A2B] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="block font-mono text-[11px] uppercase text-[#E2E5E9]/60">
                      EMAIL DESK
                    </span>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-0.5 inline-block font-mono text-sm font-bold text-[#F4F5F6] hover:text-[#E05A2B] break-all"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#E05A2B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="block font-mono text-[11px] uppercase text-[#E2E5E9]/60">
                    OPERATIONAL COVERAGE
                  </span>
                  <span className="mt-0.5 block font-display text-sm font-bold text-[#F4F5F6]">
                    {settings.address}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right 7-Col Technical Specification & Quotation Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 bg-white">
            {submitted ? (
              <div className="py-6 space-y-5">
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-[#111315] text-[#F4F5F6] font-mono text-xs font-bold uppercase">
                  <Check className="w-4 h-4 text-[#E05A2B]" aria-hidden="true" />
                  <span>SPECIFICATION BRIEF READY</span>
                </div>

                <h3 className="bc-display text-2xl sm:text-3xl text-[#111315]">
                  Dispatch Your Project Specification
                </h3>

                <p className="text-sm md:text-[15px] leading-[1.6] text-[#5A626E]">
                  Your inquiry for <strong className="text-[#111315]">{serviceRequired}</strong> has been structured. Choose your dispatch channel below:
                </p>

                <div className="p-4 bg-[#F4F5F6] border border-[#111315]/15 text-xs text-[#111315] leading-relaxed font-mono">
                  {composedMessage}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={inquiryWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 px-6 py-3 bg-[#E05A2B] hover:bg-[#c94c20] text-white font-display text-xs font-bold uppercase tracking-[0.06em] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Send via WhatsApp</span>
                  </a>

                  {settings.email && (
                    <a
                      href={inquiryMailtoHref}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 px-6 py-3 bg-[#111315] hover:bg-[#191C20] text-[#F4F5F6] font-display text-xs font-bold uppercase tracking-[0.06em] transition-colors"
                    >
                      <Mail className="w-4 h-4 text-[#E05A2B]" aria-hidden="true" />
                      <span>Send via Email</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-4 py-2.5 font-mono text-xs font-bold text-[#5A626E] hover:text-[#111315] underline underline-offset-4 cursor-pointer"
                  >
                    EDIT BRIEF
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="border-b border-[#111315]/15 pb-4">
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#111315]">
                    Request an Itemized Project Quotation
                  </h3>
                  <p className="mt-1 text-xs text-[#5A626E]">
                    Enter your project parameters below to prepare a direct quotation request.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-full-name"
                      className="block font-mono text-xs font-bold uppercase text-[#111315] mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-full-name"
                      type="text"
                      required
                      maxLength={80}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Your full name"
                      className="w-full border border-[#111315]/25 bg-[#F4F5F6] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#5A626E] focus:border-[#E05A2B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block font-mono text-xs font-bold uppercase text-[#111315] mb-1.5"
                    >
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="e.g. 077 123 4567"
                      className="w-full border border-[#111315]/25 bg-[#F4F5F6] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#5A626E] tabular-nums focus:border-[#E05A2B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-xs font-bold uppercase text-[#111315] mb-1.5"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full border border-[#111315]/25 bg-[#F4F5F6] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#5A626E] focus:border-[#E05A2B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block font-mono text-xs font-bold uppercase text-[#111315] mb-1.5"
                    >
                      Surface / Service System *
                    </label>
                    <select
                      id="contact-service"
                      value={serviceRequired}
                      onChange={(e) => setServiceRequired(e.target.value)}
                      className="w-full border border-[#111315]/25 bg-[#F4F5F6] px-3.5 py-2.5 text-sm text-[#111315] focus:border-[#E05A2B] focus:bg-white focus:outline-none"
                    >
                      {serviceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="contact-location"
                      className="block font-mono text-xs font-bold uppercase text-[#111315] mb-1.5"
                    >
                      Site Location (City / District in Sri Lanka)
                    </label>
                    <input
                      id="contact-location"
                      type="text"
                      maxLength={120}
                      value={projectLocation}
                      onChange={(e) => setProjectLocation(e.target.value)}
                      placeholder="e.g. Colombo, Kandy, Galle, Negombo, Kurunegala..."
                      className="w-full border border-[#111315]/25 bg-[#F4F5F6] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#5A626E] focus:border-[#E05A2B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="contact-description"
                      className="block font-mono text-xs font-bold uppercase text-[#111315] mb-1.5"
                    >
                      Project Scope &amp; Approximate Area (sq ft) *
                    </label>
                    <textarea
                      id="contact-description"
                      rows={4}
                      required
                      maxLength={500}
                      value={projectDescription}
                      onChange={(e) => {
                        setProjectDescription(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Approximate floor area (sq ft), current slab condition, and target completion schedule..."
                      className="w-full border border-[#111315]/25 bg-[#F4F5F6] px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#5A626E] focus:border-[#E05A2B] focus:bg-white focus:outline-none resize-y"
                    />
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex min-h-[48px] items-center justify-center gap-2.5 px-7 py-3 bg-[#E05A2B] hover:bg-[#c94c20] text-white font-display text-xs font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                >
                  <span>Generate Project Quotation Brief</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
