'use client';

import { useRouter } from 'next/navigation';
import { usePublicSiteData } from '@/hooks/use-public-site-data';
import { SiteHeader } from './SiteHeader';
import { HeroSection } from './HeroSection';
import { HeroCrossSection } from './HeroCrossSection';
import { ServicesSection } from './ServicesSection';
import { GallerySection } from './GallerySection';
import { CtaSection } from './CtaSection';
import { SiteFooter } from './SiteFooter';
import { SmoothScrollProvider } from './SmoothScrollProvider';

export function ConstructionSiteClient() {
  const router = useRouter();
  const {
    settings,
    projects,
    services,
    hasLoadedProjects,
    hasLoadedServices,
  } = usePublicSiteData();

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
        {/* 1. Full-Screen Centered Editorial Hero */}
        <HeroSection settings={settings} onOpenInquiry={() => openInquiry()} />

        {/* 2. Three-Subsection Cross Section (From Firestore Settings) */}
        <HeroCrossSection
          settings={settings}
          onSelectTopic={(topic) => openInquiry(topic)}
        />

        {/* 3. Flooring & Construction Systems (From Firestore Services Collection) */}
        <ServicesSection
          services={services}
          settings={settings}
          isLoading={!hasLoadedServices}
          onSelectService={(title) => openInquiry(title)}
        />

        {/* 4. Curated Project Portfolio (From Firestore Projects Collection) */}
        <GallerySection
          projects={projects}
          settings={settings}
          isLoading={!hasLoadedProjects}
          onOpenInquiry={(topic) => openInquiry(topic)}
        />

        {/* 5. Direct Consultation CTA (From Firestore Settings) */}
        <CtaSection settings={settings} onOpenInquiry={() => openInquiry()} />
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
