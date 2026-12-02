'use client';

import { useRouter } from 'next/navigation';
import { usePublicSiteData } from '@/hooks/use-public-site-data';
import { SiteHeader } from './SiteHeader';
import { PageHeroBanner } from './PageHeroBanner';
import { GallerySection } from './GallerySection';
import { CtaSection } from './CtaSection';
import { SiteFooter } from './SiteFooter';
import { SmoothScrollProvider } from './SmoothScrollProvider';

export function PortfolioPageClient() {
  const router = useRouter();
  const { settings, projects, hasLoadedProjects } = usePublicSiteData();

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
          title={settings.portfolioHeadline}
          subtitle={settings.portfolioSubtitle}
        />
        <GallerySection
          projects={projects}
          settings={settings}
          isLoading={!hasLoadedProjects}
          onOpenInquiry={(topic) => openInquiry(topic)}
        />
        <CtaSection settings={settings} onOpenInquiry={() => openInquiry()} />
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
