'use client';

import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SafeImage } from '@/components/SafeImage';

interface ApplicationsSectionProps {
  onSelectApplication?: (applicationTitle: string) => void;
}

interface ApplicationSector {
  id: string;
  number: string;
  title: string;
  systems: string;
  trafficLoad: string;
  moistureProtection: string;
  description: string;
  imageUrl: string;
}

const SECTORS: ApplicationSector[] = [
  {
    id: 'modern-homes',
    number: '01',
    title: 'Residences & Private Villas',
    systems: 'Titanium Flooring · Wooden Flooring · Waterproofing',
    trafficLoad: 'Residential & Indoor-Outdoor Courtyard Transitions',
    moistureProtection: 'Ground-Slab Vapor Barrier & Penetrating Satin Sealer',
    description:
      'Seamless hand-troweled titanium living areas, warm engineered wood bedrooms, and moisture-sealed terraces tailored for contemporary Sri Lankan homes.',
    imageUrl: '/images/hero-architectural-floor.jpg',
  },
  {
    id: 'hotels-hospitality',
    number: '02',
    title: 'Boutique Hotels & Resorts',
    systems: 'Titanium Cement · Timber Suites · Acoustic Carpeting',
    trafficLoad: 'Hospitality Foot Traffic & Coastal Humidity',
    moistureProtection: 'Tropical-Acclimatized Timber Oils & Elastomeric Decks',
    description:
      'Serene lobby surfaces, tropical-stable timber pavilions, and quiet corridor carpeting crafted for boutique resorts, coastal villas, and hospitality spaces.',
    imageUrl: '/images/wooden-flooring.jpg',
  },
  {
    id: 'commercial-buildings',
    number: '03',
    title: 'Commercial Concourses',
    systems: 'Concrete Cut & Polish · Floor Sealing · Interior Works',
    trafficLoad: 'Continuous Daily Commercial & Retail Traffic',
    moistureProtection: 'Lithium Silicate Densifier & Stain-Guard Sealer',
    description:
      'High-clarity diamond-polished concrete concourses and sealed architectural slabs designed to welcome daily visitors with effortless upkeep.',
    imageUrl: '/images/concrete-cut-polish.jpg',
  },
  {
    id: 'retail-showrooms',
    number: '04',
    title: 'Flagship Retail & Showrooms',
    systems: 'Metallic Epoxy · Polished Concrete · Floor Designing',
    trafficLoad: 'Display Loads & Soft Ambient Light Reflection',
    moistureProtection: '100% Solids Self-Leveling Epoxy & Polyurethane Topcoat',
    description:
      'Luminous metallic epoxy and mirror-finished concrete floors that elevate natural light and product presentation in flagship galleries and showrooms.',
    imageUrl: '/images/epoxy-metallic-flooring.jpg',
  },
  {
    id: 'industrial-facilities',
    number: '05',
    title: 'Production & Logistics Spaces',
    systems: 'High-Build Epoxy · Concrete Cutting · Slab Sealing',
    trafficLoad: 'Heavy Equipment, Logistics & Chemical Resistance',
    moistureProtection: 'Chemical-Resistant Industrial Epoxy & Saw-Cut Joints',
    description:
      'Abrasion-resistant, dust-free epoxy coatings and saw-cut densified slabs crafted for modern facilities, clean production bays, and warehouses.',
    imageUrl: '/images/waterproofing-sealing.jpg',
  },
  {
    id: 'offices-workspaces',
    number: '06',
    title: 'Studios & Workspaces',
    systems: 'Carpeting Works · Titanium Finishes · Interior Partitions',
    trafficLoad: 'Acoustic Open-Plan Zones & Executive Suites',
    moistureProtection: 'Feather-Leveled Subfloor & Acoustic Cushion Backing',
    description:
      'Acoustic commercial carpeting, calm boardroom surfaces, and turnkey interior finishes curated for architectural studios and contemporary offices.',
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
      className="py-20 md:py-28 bg-[#0F2C59] text-white"
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm tracking-[0.16em] uppercase text-[#68D391] font-normal">
              04 · Architectural Contexts
            </p>
            <h2
              id="applications-heading"
              className="mt-3 bc-display text-[clamp(2.5rem,4.5vw,4.25rem)] text-white font-normal text-balance"
            >
              Tailored to the rhythm of each space.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base md:text-lg leading-[1.75] text-white/85 font-normal">
              Select a spatial environment below to explore recommended material pairings, acoustic and traffic characteristics, and moisture protection.
            </p>
          </div>
        </div>

        {/* Soft Curved 6-Sector Selector Strip */}
        <div
          role="tablist"
          aria-label="Flooring applications and architectural contexts"
          className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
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
                className={`p-5 rounded-2xl text-left transition-all flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#1E6F43] text-white shadow-lg'
                    : 'bg-[#163D7A] text-white hover:bg-[#1E4E96]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`font-display italic text-lg tabular-nums ${
                      isSelected ? 'text-white' : 'text-[#68D391]'
                    }`}
                  >
                    {sector.number}
                  </span>
                  <ArrowUpRight
                    className={`w-4 h-4 ${
                      isSelected ? 'text-white' : 'text-[#68D391]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <span className="font-display text-xl font-normal leading-snug">
                  {sector.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Environment Curved White Editorial Spread */}
        <div className="mt-6 rounded-3xl bg-white text-[#0F2C59] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-2xl">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs sm:text-sm tracking-[0.12em] uppercase text-[#1E6F43] font-normal">
                Context {activeSector.number} · {activeSector.systems}
              </p>
              <h3 className="mt-2 bc-display text-3xl sm:text-4xl lg:text-5xl text-[#0F2C59] font-normal">
                {activeSector.title}
              </h3>
              <p className="mt-4 text-base md:text-lg leading-[1.75] text-[#334155] font-normal">
                {activeSector.description}
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-2xl bg-[#EFF6FF] p-5">
                  <span className="block text-xs tracking-[0.08em] uppercase text-[#1E6F43]">
                    Spatial &amp; Traffic Profile
                  </span>
                  <span className="mt-1.5 block text-base font-normal text-[#0F2C59]">
                    {activeSector.trafficLoad}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#F0FDF4] p-5">
                  <span className="block text-xs tracking-[0.08em] uppercase text-[#1E6F43]">
                    Moisture &amp; Subfloor Care
                  </span>
                  <span className="mt-1.5 block text-base font-normal text-[#0F2C59]">
                    {activeSector.moistureProtection}
                  </span>
                </div>
              </div>
            </div>

            {onSelectApplication && (
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onSelectApplication(activeSector.title)}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal tracking-[0.03em] transition-colors cursor-pointer"
                >
                  <span>Consult on {activeSector.title}</span>
                  <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#0F2C59]">
            <SafeImage
              src={activeSector.imageUrl}
              alt={`${activeSector.title} flooring application`}
              fallbackTitle={activeSector.title}
              className="w-full h-full object-cover transition-all duration-700"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
