'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SafeImage } from '@/components/SafeImage';

interface ApplicationsSectionProps {
  onSelectApplication?: (applicationTitle: string) => void;
}

interface ApplicationSector {
  id: string;
  number: string;
  title: string;
  systems: string;
  description: string;
  imageUrl: string;
}

const SECTORS: ApplicationSector[] = [
  {
    id: 'modern-homes',
    number: '01.',
    title: 'Modern Homes',
    systems: 'Titanium Flooring · Wooden Flooring · Waterproofing',
    description:
      'Seamless hand-troweled titanium living areas, warm engineered wood bedrooms, and moisture-sealed bathrooms and terraces designed for contemporary Sri Lankan residences and private villas.',
    imageUrl: '/images/hero-titanium-flooring.jpg',
  },
  {
    id: 'hotels-hospitality',
    number: '02.',
    title: 'Hotels & Hospitality',
    systems: 'Titanium Cement · Timber Suites · Acoustic Carpeting',
    description:
      'Inviting lobby surfaces, tropical-stable timber pavilions, and quiet corridor carpeting engineered for boutique resorts, coastal villas, and luxury hospitality properties.',
    imageUrl: '/images/wooden-flooring.jpg',
  },
  {
    id: 'commercial-buildings',
    number: '03.',
    title: 'Commercial Buildings',
    systems: 'Concrete Cut & Polish · Floor Sealing · Interior Works',
    description:
      'High-durability diamond-polished concrete concourses and sealed architectural slabs built to handle heavy daily foot traffic with minimal lifecycle upkeep.',
    imageUrl: '/images/concrete-cut-polish.jpg',
  },
  {
    id: 'retail-showrooms',
    number: '04.',
    title: 'Retail & Showrooms',
    systems: 'Metallic Epoxy · Polished Concrete · Floor Designing',
    description:
      'Visually striking pearlescent metallic epoxy and mirror-finished concrete floors that elevate lighting reflections and product presentation in flagship retail spaces.',
    imageUrl: '/images/epoxy-metallic-flooring.jpg',
  },
  {
    id: 'industrial-facilities',
    number: '05.',
    title: 'Industrial Facilities',
    systems: 'High-Build Epoxy · Concrete Cutting · Slab Sealing',
    description:
      'Abrasion-resistant, dust-proof, and chemical-tolerant industrial epoxy coatings and saw-cut densified slabs for warehouses, production plants, and service workshops.',
    imageUrl: '/images/waterproofing-sealing.jpg',
  },
  {
    id: 'offices-workspaces',
    number: '06.',
    title: 'Offices & Workspaces',
    systems: 'Carpeting Works · Titanium Finishes · Interior Partitions',
    description:
      'Acoustic commercial carpeting, modern boardroom finishes, and turnkey interior construction tailored for productive corporate offices and studios.',
    imageUrl: '/images/carpeting-works.jpg',
  },
];

export function ApplicationsSection({
  onSelectApplication,
}: ApplicationsSectionProps) {
  const [activeId, setActiveId] = useState<string>(SECTORS[0].id);
  const activeSector = SECTORS.find((s) => s.id === activeId) ?? SECTORS[0];

  return (
    <section
      id="applications"
      aria-labelledby="applications-heading"
      className="py-20 md:py-28 bg-[#F7F6F2] text-[#20211F] border-b border-[#20211F]/10"
    >
      <div className="w-[min(1280px,calc(100%-32px))] md:w-[min(1280px,calc(100%-56px))] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B58B5B] mb-3">
              APPLICATIONS &amp; INDUSTRIES
            </p>
            <h2
              id="applications-heading"
              className="bc-display text-[clamp(2rem,3.6vw,3.1rem)] text-[#20211F] text-balance"
            >
              Engineered for Every Environment.
            </h2>
          </div>
          <p className="max-w-[420px] text-sm md:text-[15px] leading-[1.65] text-[#77766F]">
            From private residential sanctuaries to high-load commercial and industrial environments, our flooring systems are specified to match the demands of each space.
          </p>
        </div>

        {/* Asymmetric Interactive Showcase: 5-col Sector Selector + 7-col Architectural Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Interactive Sector List */}
          <div
            role="tablist"
            aria-label="Flooring applications and industries"
            className="lg:col-span-5 border-t border-[#20211F]/12 flex flex-col justify-between"
          >
            {SECTORS.map((sector) => {
              const isSelected = sector.id === activeSector.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(sector.id)}
                  className={`w-full text-left py-4 sm:py-5 px-4 border-b border-[#20211F]/12 transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                    isSelected
                      ? 'bg-[#20211F] text-[#F7F6F2]'
                      : 'hover:bg-[#D8D0C3]/35 text-[#20211F]'
                  }`}
                >
                  <div className="flex items-baseline gap-3.5">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isSelected ? 'text-[#B58B5B]' : 'text-[#77766F]'
                      }`}
                    >
                      {sector.number}
                    </span>
                    <div>
                      <span className="font-display text-base sm:text-lg font-bold tracking-tight block">
                        {sector.title}
                      </span>
                      <span
                        className={`text-xs block mt-0.5 ${
                          isSelected ? 'text-[#D8D0C3]/80' : 'text-[#77766F]'
                        }`}
                      >
                        {sector.systems}
                      </span>
                    </div>
                  </div>

                  <ArrowUpRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected ? 'text-[#B58B5B] translate-x-0.5 -translate-y-0.5' : 'text-[#77766F]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Active Architectural Viewport */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-[#20211F]/12">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#D8D0C3]">
              <SafeImage
                src={activeSector.imageUrl}
                alt={`${activeSector.title} flooring application`}
                fallbackTitle={activeSector.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div>
                <p className="text-xs font-bold tracking-[0.1em] uppercase text-[#B58B5B]">
                  {activeSector.systems}
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-bold text-[#20211F]">
                  {activeSector.title}
                </h3>
                <p className="mt-2.5 max-w-[56ch] text-sm md:text-[15px] leading-[1.65] text-[#77766F]">
                  {activeSector.description}
                </p>
              </div>

              {onSelectApplication && (
                <button
                  type="button"
                  onClick={() => onSelectApplication(activeSector.title)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 px-5 py-2.5 bg-[#20211F] hover:bg-[#292A27] text-[#F7F6F2] text-xs font-bold tracking-[0.06em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Discuss Space</span>
                  <ArrowUpRight className="w-4 h-4 text-[#B58B5B]" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
