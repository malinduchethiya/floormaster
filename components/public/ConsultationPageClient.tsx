'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { usePublicSiteData } from '@/hooks/use-public-site-data';
import { buildTelUrl, buildWhatsAppUrl } from '@/lib/validation';
import { SiteHeader } from './SiteHeader';
import { PageHeroBanner } from './PageHeroBanner';
import { CtaSection } from './CtaSection';
import { SiteFooter } from './SiteFooter';
import { SmoothScrollProvider } from './SmoothScrollProvider';

export function ConsultationPageClient() {
  const router = useRouter();
  const { settings } = usePublicSiteData();

  const telHref = buildTelUrl(settings.phoneNumber);
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappDefaultMessage
  );

  const consultationHighlights = [
    {
      number: '01',
      tag: settings.crossSub1Tag,
      title: settings.crossSub1Title,
      description: settings.crossSub1Description,
    },
    {
      number: '02',
      tag: settings.crossSub2Tag,
      title: settings.crossSub2Title,
      description: settings.crossSub2Description,
    },
    {
      number: '03',
      tag: settings.crossSub3Tag,
      title: settings.crossSub3Title,
      description: settings.crossSub3Description,
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0F2C59]">
      <SmoothScrollProvider />
      <SiteHeader
        settings={settings}
        onOpenInquiry={() => router.push('/request-consultation')}
      />
      <main>
        <PageHeroBanner
          eyebrow={settings.serviceArea}
          title={settings.consultationHeadline}
          subtitle={settings.consultationDescription}
        />

        <section className="py-16 md:py-24 bg-white text-[#0F2C59]">
          <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto space-y-12">
            {/* Three-Column Consultation Overview Driven by Firestore Settings */}
            <div className="rounded-3xl bg-white text-[#0F2C59] overflow-hidden grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#0F2C59]/12 shadow-[0_20px_50px_rgba(11,29,51,0.08)]">
              {consultationHighlights.map((step) => (
                <div
                  key={step.number}
                  className="bg-white p-8 sm:p-10 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs tracking-[0.15em] uppercase text-[#1E6F43] font-normal">
                        {step.tag}
                      </span>
                      <span className="font-display italic text-2xl text-[#1E6F43] tabular-nums">
                        {step.number}
                      </span>
                    </div>
                    <h2 className="mt-3 bc-display text-2xl sm:text-3xl text-[#0F2C59] font-normal">
                      {step.title}
                    </h2>
                    <p className="mt-3 text-base leading-[1.7] text-[#475569] font-normal">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Concierge Details Bar Driven by Firestore Settings */}
            <div className="rounded-3xl bg-[#EFF6FF] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-2">
                <h2 className="bc-display text-3xl sm:text-4xl text-[#0F2C59] font-normal">
                  {settings.aboutHeadline}
                </h2>
                <p className="text-base text-[#475569] font-normal">
                  {settings.address} · {settings.workingHours}
                </p>
              </div>
              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">
                <Link
                  href="/request-consultation"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal transition-colors whitespace-nowrap"
                >
                  <span>Open Consultation Form</span>
                  <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
                </Link>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#0F2C59] hover:bg-[#163D7A] text-white text-sm font-normal transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#68D391]" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-full bg-white text-[#0F2C59] text-sm font-normal transition-colors tabular-nums whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#1E6F43]" aria-hidden="true" />
                  <span>{settings.phoneNumber}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <CtaSection
          settings={settings}
          onOpenInquiry={() => router.push('/request-consultation')}
        />
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
