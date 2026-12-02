'use client';

import { useRouter } from 'next/navigation';
import { usePublicSiteData } from '@/hooks/use-public-site-data';
import { SiteHeader } from './SiteHeader';
import { PageHeroBanner } from './PageHeroBanner';
import { ServicesSection } from './ServicesSection';
import { CtaSection } from './CtaSection';
import { SiteFooter } from './SiteFooter';
import { SmoothScrollProvider } from './SmoothScrollProvider';

export function CollectionsPageClient() {
  const router = useRouter();
  const { settings, services, hasLoadedServices } = usePublicSiteData();

  const openInquiry = (topic?: string) => {
    if (topic) {
      router.push(`/request-consultation?topic=${encodeURIComponent(topic)}`);
    } else {
      router.push('/request-consultation');
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#0F2C59]">
      <SmoothScrollProvider />
      <SiteHeader settings={settings} onOpenInquiry={() => openInquiry()} />
      <main>
        <PageHeroBanner
          eyebrow={settings.heroEyebrow}
          title={settings.collectionsHeadline}
          subtitle={settings.collectionsSubtitle}
        />
        <ServicesSection
          services={services}
          settings={settings}
          isLoading={!hasLoadedServices}
          onSelectService={(title) => openInquiry(title)}
        />
        <CtaSection settings={settings} onOpenInquiry={() => openInquiry()} />
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
