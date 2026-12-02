'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Check, MessageCircle, Phone } from 'lucide-react';
import { usePublicSiteData } from '@/hooks/use-public-site-data';
import { PROJECT_CATEGORIES } from '@/lib/types';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  composeInquiryMessage,
} from '@/lib/validation';
import { SiteHeader } from './SiteHeader';
import { PageHeroBanner } from './PageHeroBanner';
import { SiteFooter } from './SiteFooter';
import { SmoothScrollProvider } from './SmoothScrollProvider';

const SURFACE_OPTIONS = [
  'Titanium Flooring',
  'Concrete Cut & Polish',
  'Epoxy & Metallic Flooring',
  'Wooden Flooring',
  'Waterproofing & Floor Sealing',
  'Carpeting Works',
  'Interior & Construction Works',
  ...PROJECT_CATEGORIES,
];

const AREA_RANGES = [
  'Under 1,000 sq ft',
  '1,000 – 3,000 sq ft',
  '3,000 – 10,000 sq ft',
  '10,000+ sq ft',
  'Need site measurement',
];

const SUBFLOOR_STATUS = [
  'New concrete / screed slab',
  'Existing tile / terrazzo / floor to renovate',
  'Need full screed + waterproofing',
];

const VISIT_WINDOWS = [
  'Morning (8:00 AM – 11:30 AM)',
  'Midday (11:30 AM – 2:30 PM)',
  'Afternoon (2:30 PM – 5:30 PM)',
];

function RequestConsultationFormSection() {
  const searchParams = useSearchParams();
  const { settings, services } = usePublicSiteData();
  const initialTopic =
    searchParams.get('topic')?.trim() ||
    services[0]?.title ||
    'Titanium Flooring';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState(initialTopic);
  const [areaRange, setAreaRange] = useState(AREA_RANGES[1]);
  const [subfloorStatus, setSubfloorStatus] = useState(SUBFLOOR_STATUS[0]);
  const [visitWindow, setVisitWindow] = useState(VISIT_WINDOWS[0]);
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const liveServiceTitles = services.map((s) => s.title).filter(Boolean);
  const uniqueSurfaceOptions = Array.from(
    new Set([initialTopic, ...liveServiceTitles, ...SURFACE_OPTIONS].filter(Boolean))
  );

  const telHref = buildTelUrl(settings.phoneNumber);
  const composedDetails = [
    details.trim(),
    `Subfloor: ${subfloorStatus}.`,
    `Preferred callback/site visit: ${visitWindow}.`,
  ]
    .filter(Boolean)
    .join(' ');
  const composedText = composeInquiryMessage(
    settings.whatsappDefaultMessage,
    name,
    phone,
    `${projectType} (${areaRange})`,
    composedDetails
  );
  const composedWhatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    composedText
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !details.trim()) {
      setError('Please enter your name and brief site location / project notes.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-white text-[#0F2C59]">
      <SmoothScrollProvider />
      <SiteHeader settings={settings} />
      <main>
        <PageHeroBanner
          eyebrow="Request Project Consultation"
          title="Request a site assessment or flooring proposal."
          subtitle="Provide your project specifications below to prepare an itemized consultation request or connect immediately with our Sri Lankan engineering team."
        />

        <section className="py-16 md:py-24 bg-white text-[#0F2C59]">
          <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left 8-Column Consultation Request Form */}
            <div className="lg:col-span-8 rounded-3xl bg-white p-6 sm:p-10 shadow-[0_24px_60px_rgba(11,29,51,0.09)]">
              {submitted ? (
                <div className="py-10 text-center space-y-5">
                  <div className="grid w-16 h-16 rounded-full mx-auto place-items-center bg-[#1E6F43] text-white">
                    <Check className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h2 className="bc-display text-3xl sm:text-4xl text-[#0F2C59] font-normal">
                    Consultation Request Prepared
                  </h2>
                  <p className="text-base text-[#475569] max-w-lg mx-auto leading-relaxed font-normal">
                    Your project brief for <span className="text-[#0F2C59]">{projectType}</span> ({areaRange}) is ready. Send it directly to our concierge via WhatsApp or call us to confirm your site inspection.
                  </p>
                  <div className="pt-3 flex flex-wrap items-center justify-center gap-3.5">
                    <a
                      href={composedWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-white" aria-hidden="true" />
                      <span>Send Request on WhatsApp</span>
                    </a>
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#0F2C59] hover:bg-[#163D7A] text-white text-sm font-normal tabular-nums transition-colors"
                    >
                      <Phone className="w-4 h-4 text-[#68D391]" aria-hidden="true" />
                      <span>Call {settings.phoneNumber}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-[#EFF6FF] hover:bg-[#E0EEFF] text-[#0F2C59] text-sm font-normal transition-colors cursor-pointer"
                    >
                      <span>Edit Project Details</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="grid grid-cols-1 sm:grid-cols-2 gap-5"
                >
                  <div className="sm:col-span-2 pb-2">
                    <h2 className="bc-display text-3xl sm:text-4xl text-[#0F2C59] font-normal">
                      Project Specifications
                    </h2>
                    <p className="mt-1 text-sm sm:text-base text-[#475569] font-normal">
                      Complete the fields below to arrange an on-site moisture test, sample viewing, and square-foot quotation.
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="req-name" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                      Full Name *
                    </label>
                    <input
                      id="req-name"
                      type="text"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Your full name"
                      className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3.5 text-sm text-[#0F2C59] placeholder:text-[#475569] focus:bg-[#E0EEFF] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="req-phone" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="req-phone"
                      type="tel"
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 077 123 4567"
                      className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3.5 text-sm text-[#0F2C59] placeholder:text-[#475569] focus:bg-[#E0EEFF] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="req-type" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                      Surface Collection
                    </label>
                    <select
                      id="req-type"
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3.5 text-sm text-[#0F2C59] focus:bg-[#E0EEFF] focus:outline-none"
                    >
                      {uniqueSurfaceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="req-area" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                      Approximate Floor Area
                    </label>
                    <select
                      id="req-area"
                      value={areaRange}
                      onChange={(e) => setAreaRange(e.target.value)}
                      className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3.5 text-sm text-[#0F2C59] focus:bg-[#E0EEFF] focus:outline-none"
                    >
                      {AREA_RANGES.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="req-subfloor" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                      Current Subfloor Condition
                    </label>
                    <select
                      id="req-subfloor"
                      value={subfloorStatus}
                      onChange={(e) => setSubfloorStatus(e.target.value)}
                      className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3.5 text-sm text-[#0F2C59] focus:bg-[#E0EEFF] focus:outline-none"
                    >
                      {SUBFLOOR_STATUS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="req-visit" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                      Preferred Call / Site Visit Window
                    </label>
                    <select
                      id="req-visit"
                      value={visitWindow}
                      onChange={(e) => setVisitWindow(e.target.value)}
                      className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3.5 text-sm text-[#0F2C59] focus:bg-[#E0EEFF] focus:outline-none"
                    >
                      {VISIT_WINDOWS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label htmlFor="req-details" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                      Site Location &amp; Project Notes *
                    </label>
                    <textarea
                      id="req-details"
                      required
                      maxLength={400}
                      value={details}
                      onChange={(e) => {
                        setDetails(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Site location in Sri Lanka, approximate square footage, desired timeline..."
                      className="w-full min-h-[120px] resize-y rounded-2xl bg-[#EFF6FF] px-4 py-3.5 text-sm text-[#0F2C59] placeholder:text-[#475569] focus:bg-[#E0EEFF] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="sm:col-span-2 text-xs text-red-600">
                      {error}
                    </p>
                  )}

                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal tracking-[0.03em] transition-colors cursor-pointer"
                    >
                      <span>Prepare Consultation Request</span>
                      <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right 4-Column Direct Concierge Panel */}
            <div className="lg:col-span-4 rounded-3xl bg-[#0F2C59] text-white p-7 sm:p-9 space-y-6">
              <div>
                <span className="text-xs tracking-[0.15em] uppercase text-[#68D391]">
                  Direct Concierge
                </span>
                <h3 className="mt-2 bc-display text-3xl text-white font-normal">
                  Immediate studio assistance.
                </h3>
                <p className="mt-2.5 text-sm text-white/80 leading-relaxed font-normal">
                  Prefer to speak directly with our flooring engineers? Reach us via WhatsApp or voice call for immediate guidance.
                </p>
              </div>

              <div className="space-y-4 pt-2 text-sm">
                <div>
                  <span className="block text-xs uppercase tracking-[0.1em] text-[#68D391]">
                    Telephone &amp; WhatsApp
                  </span>
                  <a
                    href={telHref}
                    className="mt-1 inline-block text-lg text-white hover:text-[#68D391] transition-colors tabular-nums"
                  >
                    {settings.phoneNumber}
                  </a>
                </div>

                {settings.email && (
                  <div>
                    <span className="block text-xs uppercase tracking-[0.1em] text-[#68D391]">
                      Electronic Mail
                    </span>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-1 inline-block text-white hover:text-[#68D391] transition-colors break-all"
                    >
                      {settings.email}
                    </a>
                  </div>
                )}

                <div>
                  <span className="block text-xs uppercase tracking-[0.1em] text-[#68D391]">
                    Coverage &amp; Hours
                  </span>
                  <span className="mt-1 block text-white">{settings.address}</span>
                  <span className="mt-0.5 block text-white/75">{settings.workingHours}</span>
                </div>
              </div>

              <div className="pt-3 flex flex-col gap-3">
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    settings.whatsappDefaultMessage
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-white" aria-hidden="true" />
                  <span>Message on WhatsApp</span>
                </a>
                <a
                  href={telHref}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-normal tabular-nums transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#68D391]" aria-hidden="true" />
                  <span>Call {settings.phoneNumber}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}

export function RequestConsultationClient() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <RequestConsultationFormSection />
    </Suspense>
  );
}
