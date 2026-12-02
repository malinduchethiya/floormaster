'use client';

import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type { ServiceItem, SiteSettings } from '@/lib/types';
import { SafeImage } from '@/components/SafeImage';
import { RollingText } from './RollingText';

gsap.registerPlugin(ScrollTrigger);

interface ServicesSectionProps {
  services: ServiceItem[];
  settings?: SiteSettings;
  onSelectService: (serviceTitle: string) => void;
}

interface FlooringSystemSpec {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  spanClass: string;
  aspectClass: string;
  parallaxSpeed: number;
}

const FLOORING_SYSTEMS: FlooringSystemSpec[] = [
  {
    id: 'titanium-flooring',
    number: '01.',
    title: 'Titanium Flooring',
    subtitle: 'Seamless Architectural Cement · Residential & Boutique Hospitality',
    description:
      'Hand-troweled decorative titanium cement surfaces offering a smooth, organic mineral depth. Ideal for modern living spaces, villas, galleries, and seamless indoor-outdoor floors.',
    imageUrl: '/images/hero-titanium-flooring.jpg',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
    parallaxSpeed: -16,
  },
  {
    id: 'concrete-cut-polish',
    number: '02.',
    title: 'Concrete Cut & Polish',
    subtitle: 'Diamond-Ground & Densified Slabs · Commercial & Industrial',
    description:
      'Precision mechanical grinding, saw-cut expansion joints, and chemical densification that transform structural concrete into a high-clarity, dust-free architectural floor.',
    imageUrl: '/images/concrete-cut-polish.jpg',
    spanClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3]',
    parallaxSpeed: 18,
  },
  {
    id: 'epoxy-metallic-flooring',
    number: '03.',
    title: 'Epoxy & Metallic Flooring',
    subtitle: 'High-Build Industrial Resin & Bespoke Metallic Finishes',
    description:
      'Heavy-duty industrial epoxy coatings alongside sculptural pearlescent metallic epoxy systems engineered for showrooms, retail spaces, studios, and production facilities.',
    imageUrl: '/images/epoxy-metallic-flooring.jpg',
    spanClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3]',
    parallaxSpeed: -14,
  },
  {
    id: 'wooden-flooring',
    number: '04.',
    title: 'Wooden Flooring',
    subtitle: 'Engineered Hardwood, Timber Planks & Floor Designing',
    description:
      'Warm timber flooring and custom parquetry installed over moisture-protected subfloors, finished with durable satin oils for bedrooms, lounges, and hospitality suites.',
    imageUrl: '/images/wooden-flooring.jpg',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
    parallaxSpeed: 16,
  },
  {
    id: 'waterproofing-floor-sealing',
    number: '05.',
    title: 'Waterproofing & Floor Sealing',
    subtitle: 'Moisture Barriers, Rooftop Decks & Protective Surface Sealers',
    description:
      'Comprehensive damp-proofing membranes, bathroom and terrace waterproofing, and stain-resistant penetrating sealers that safeguard concrete, titanium, and stone floors.',
    imageUrl: '/images/waterproofing-sealing.jpg',
    spanClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
    parallaxSpeed: -12,
  },
  {
    id: 'carpeting-works',
    number: '06.',
    title: 'Carpeting Works',
    subtitle: 'Acoustic Commercial Broadloom & Modular Carpet Systems',
    description:
      'Tailored carpet installations for corporate offices, boardrooms, hotel corridors, and event spaces requiring acoustic comfort and refined underfoot texture.',
    imageUrl: '/images/carpeting-works.jpg',
    spanClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
    parallaxSpeed: 14,
  },
  {
    id: 'interior-construction-works',
    number: '07.',
    title: 'Interior & Construction Works',
    subtitle: 'Screed Engineering, Floor Designing & General Construction',
    description:
      'Complete structural floor screeding, custom floor designing, masonry, interior renovations, and general civil construction works managed by one accountable team.',
    imageUrl: '/images/project-renovation.jpg',
    spanClass: 'lg:col-span-4',
    aspectClass: 'aspect-[4/3]',
    parallaxSpeed: -14,
  },
];

export function ServicesSection({
  services,
  onSelectService,
}: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const mergedSystems = FLOORING_SYSTEMS.map((spec) => {
    const match = services.find(
      (s) => s.title.toLowerCase().trim() === spec.title.toLowerCase().trim()
    );
    return match ? { ...spec, description: match.description } : spec;
  });

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const cards = gsap.utils.toArray<HTMLElement>('.gsap-bento-service-card');

      cards.forEach((card) => {
        const speed = Number(card.dataset.speed ?? 0);
        const imgInner = card.querySelector<HTMLElement>('.gsap-bento-img');

        // Scrubbed Bento Gallery card entrance & differential vertical depth
        gsap.fromTo(
          card,
          { y: 40, opacity: 0.85 },
          {
            y: speed,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              end: 'bottom 15%',
              scrub: 0.6,
            },
          }
        );

        // Internal image counter-parallax scrub inside the bento frame
        if (imgInner) {
          gsap.fromTo(
            imgInner,
            { scale: 1.12, yPercent: -6 },
            {
              scale: 1.0,
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            }
          );
        }
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      className="py-20 md:py-28 border-b border-[#20211F]/10"
    >
      <div className="w-[min(1280px,calc(100%-32px))] md:w-[min(1280px,calc(100%-56px))] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B58B5B] mb-3">
              ARCHITECTURAL FLOORING &amp; CONSTRUCTION SYSTEMS
            </p>
            <h2
              id="services-heading"
              className="bc-display text-[clamp(2rem,3.6vw,3.1rem)] text-balance"
            >
              Complete Flooring Solutions.
            </h2>
          </div>
          <p className="max-w-[420px] text-sm md:text-[15px] leading-[1.65] opacity-75">
            Discover flooring systems and finishing solutions designed to transform residential, commercial, and industrial spaces.
          </p>
        </div>

        {/* Scrubbed Asymmetric 12-Column Architectural Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {mergedSystems.map((item) => (
            <article
              key={item.id}
              data-speed={item.parallaxSpeed}
              className={`gsap-bento-service-card ${item.spanClass} group flex flex-col justify-between bg-white text-[#20211F] border border-[#20211F]/10 transition-colors duration-200 hover:border-[#B58B5B] will-change-transform`}
            >
              <div>
                <div className={`relative w-full ${item.aspectClass} overflow-hidden bg-[#D8D0C3]`}>
                  <div className="gsap-bento-img w-full h-full will-change-transform">
                    <SafeImage
                      src={item.imageUrl}
                      alt={`${item.title} — Floormaster`}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>

                <div className="p-6 sm:p-7">
                  <div className="flex items-center gap-2 text-xs text-[#77766F] mb-2">
                    <span className="font-mono font-semibold text-[#B58B5B] tabular-nums">
                      {item.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.subtitle}</span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#20211F]">
                    {item.title}
                  </h3>

                  <p className="mt-2.5 text-sm md:text-[15px] leading-[1.65] text-[#77766F]">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-[#20211F]/8 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onSelectService(item.title)}
                  className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.08em] uppercase text-[#20211F] group-hover:text-[#B58B5B] transition-colors cursor-pointer"
                >
                  <RollingText label="Explore Service" />
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
