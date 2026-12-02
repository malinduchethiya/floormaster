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
      className="py-20 md:py-28 bg-[#F7F6F2] text-[#20211F] border-b border-[#20211F]/10"
    >
      <div className="w-[min(1280px,calc(100%-32px))] md:w-[min(1280px,calc(100%-56px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Direct Contact Details */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B58B5B] mb-3">
                CONTACT FLOORMASTER
              </p>
              <h2
                id="contact-heading"
                className="bc-display text-[clamp(2rem,3.6vw,3.1rem)] text-[#20211F] text-balance"
              >
                Let’s Build Something Beautiful.
              </h2>
              <p className="mt-4 text-sm md:text-[15px] leading-[1.7] text-[#77766F]">
                Whether you are planning a new residential build, upgrading a commercial showroom, or specifying industrial flooring, our team is ready to advise on materials, site preparation, and pricing.
              </p>
            </div>

            <div className="space-y-5 pt-6 border-t border-[#20211F]/12">
              <div className="flex items-start gap-4">
                <div className="grid w-10 h-10 shrink-0 place-items-center bg-[#20211F] text-[#B58B5B]">
                  <Phone className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#77766F]">
                    Phone &amp; Consultation Line
                  </p>
                  <a
                    href={telHref}
                    className="mt-1 inline-block font-display text-lg font-bold text-[#20211F] hover:text-[#B58B5B] transition-colors tabular-nums"
                  >
                    {settings.phoneNumber}
                  </a>
                  <p className="text-xs text-[#77766F] mt-0.5">
                    {settings.workingHours}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="grid w-10 h-10 shrink-0 place-items-center bg-[#20211F] text-[#B58B5B]">
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#77766F]">
                    WhatsApp Direct
                  </p>
                  <a
                    href={directWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block font-display text-base font-bold text-[#20211F] hover:text-[#B58B5B] transition-colors"
                  >
                    Message Our Estimating Team →
                  </a>
                  <p className="text-xs text-[#77766F] mt-0.5">
                    Share site photos, floor plans, or square footage directly.
                  </p>
                </div>
              </div>

              {settings.email && (
                <div className="flex items-start gap-4">
                  <div className="grid w-10 h-10 shrink-0 place-items-center bg-[#20211F] text-[#B58B5B]">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#77766F]">
                      Email Address
                    </p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-1 inline-block font-display text-base font-bold text-[#20211F] hover:text-[#B58B5B] transition-colors break-all"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-4">
                <div className="grid w-10 h-10 shrink-0 place-items-center bg-[#20211F] text-[#B58B5B]">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#77766F]">
                    Service Location
                  </p>
                  <p className="mt-1 font-display text-base font-bold text-[#20211F]">
                    {settings.address}
                  </p>
                  <p className="text-xs text-[#77766F] mt-0.5">
                    {settings.serviceArea}
                  </p>
                </div>
              </div>
            </div>

            {/* Direct Messaging Channels */}
            <div className="pt-6 border-t border-[#20211F]/12">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#77766F] mb-3">
                Direct Connect
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={directWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#20211F] hover:bg-[#292A27] text-[#F7F6F2] text-xs font-semibold tracking-[0.04em] transition-colors"
                >
                  WhatsApp
                </a>
                <a
                  href={telHref}
                  className="px-4 py-2 border border-[#20211F]/20 hover:border-[#B58B5B] text-[#20211F] text-xs font-semibold tracking-[0.04em] transition-colors"
                >
                  Direct Call
                </a>
                {settings.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    className="px-4 py-2 border border-[#20211F]/20 hover:border-[#B58B5B] text-[#20211F] text-xs font-semibold tracking-[0.04em] transition-colors"
                  >
                    Email Desk
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Project Inquiry Form */}
          <div className="lg:col-span-7 bg-white border border-[#20211F]/12 p-6 sm:p-10">
            {submitted ? (
              <div className="py-8 space-y-6">
                <div className="inline-flex items-center gap-3 px-4 py-2 bg-[#20211F] text-[#F7F6F2] text-xs font-bold uppercase tracking-[0.08em]">
                  <Check className="w-4 h-4 text-[#B58B5B]" aria-hidden="true" />
                  <span>Project Brief Prepared</span>
                </div>

                <h3 className="bc-display text-2xl sm:text-3xl text-[#20211F]">
                  Dispatch Your Inquiry Directly.
                </h3>

                <p className="text-sm md:text-[15px] leading-[1.65] text-[#77766F]">
                  Your inquiry for <strong className="text-[#20211F]">{serviceRequired}</strong> has been formatted with your contact and location details. Choose your preferred channel below to send it directly to our team:
                </p>

                <div className="p-4 bg-[#F7F6F2] border border-[#20211F]/10 text-xs text-[#20211F] leading-relaxed font-mono">
                  {composedMessage}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={inquiryWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2.5 px-6 py-3 bg-[#B58B5B] hover:bg-[#a1784a] text-[#20211F] text-xs font-bold tracking-[0.08em] uppercase transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Send via WhatsApp</span>
                  </a>

                  {settings.email && (
                    <a
                      href={inquiryMailtoHref}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 px-6 py-3 bg-[#20211F] hover:bg-[#292A27] text-[#F7F6F2] text-xs font-bold tracking-[0.08em] uppercase transition-colors"
                    >
                      <Mail className="w-4 h-4 text-[#B58B5B]" aria-hidden="true" />
                      <span>Send via Email</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-4 py-3 text-xs font-semibold text-[#77766F] hover:text-[#20211F] underline underline-offset-4 cursor-pointer"
                  >
                    Edit Details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="border-b border-[#20211F]/10 pb-4">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#20211F]">
                    Request a Project Quotation
                  </h3>
                  <p className="mt-1 text-xs text-[#77766F]">
                    Complete your project specifications below to send an inquiry to our flooring and construction specialists.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-full-name"
                      className="block text-xs font-bold uppercase tracking-[0.06em] text-[#20211F] mb-2"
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
                      className="w-full border border-[#20211F]/20 bg-[#F7F6F2] px-4 py-3 text-sm text-[#20211F] placeholder:text-[#77766F] focus:border-[#B58B5B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-bold uppercase tracking-[0.06em] text-[#20211F] mb-2"
                    >
                      Phone Number *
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
                      placeholder="Phone or WhatsApp number"
                      className="w-full border border-[#20211F]/20 bg-[#F7F6F2] px-4 py-3 text-sm text-[#20211F] placeholder:text-[#77766F] tabular-nums focus:border-[#B58B5B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold uppercase tracking-[0.06em] text-[#20211F] mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full border border-[#20211F]/20 bg-[#F7F6F2] px-4 py-3 text-sm text-[#20211F] placeholder:text-[#77766F] focus:border-[#B58B5B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-xs font-bold uppercase tracking-[0.06em] text-[#20211F] mb-2"
                    >
                      Service Required *
                    </label>
                    <select
                      id="contact-service"
                      value={serviceRequired}
                      onChange={(e) => setServiceRequired(e.target.value)}
                      className="w-full border border-[#20211F]/20 bg-[#F7F6F2] px-4 py-3 text-sm text-[#20211F] focus:border-[#B58B5B] focus:bg-white focus:outline-none"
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
                      className="block text-xs font-bold uppercase tracking-[0.06em] text-[#20211F] mb-2"
                    >
                      Project Location
                    </label>
                    <input
                      id="contact-location"
                      type="text"
                      maxLength={120}
                      value={projectLocation}
                      onChange={(e) => setProjectLocation(e.target.value)}
                      placeholder="City, town, or site location in Sri Lanka"
                      className="w-full border border-[#20211F]/20 bg-[#F7F6F2] px-4 py-3 text-sm text-[#20211F] placeholder:text-[#77766F] focus:border-[#B58B5B] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="contact-description"
                      className="block text-xs font-bold uppercase tracking-[0.06em] text-[#20211F] mb-2"
                    >
                      Project Description *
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
                      placeholder="Approximate floor area (sq ft), current floor condition, timeline, or specific requirements..."
                      className="w-full border border-[#20211F]/20 bg-[#F7F6F2] px-4 py-3 text-sm text-[#20211F] placeholder:text-[#77766F] focus:border-[#B58B5B] focus:bg-white focus:outline-none resize-y"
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
                  className="w-full sm:w-auto inline-flex min-h-[50px] items-center justify-center gap-3 px-8 py-3.5 bg-[#B58B5B] hover:bg-[#a1784a] text-[#20211F] text-xs font-bold tracking-[0.08em] uppercase transition-colors cursor-pointer"
                >
                  <span>SEND PROJECT INQUIRY</span>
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
