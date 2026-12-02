'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, MessageCircle, Phone, Search, X } from 'lucide-react';
import type { Project, SiteSettings } from '@/lib/types';
import { buildTelUrl, buildWhatsAppUrl, searchProjects } from '@/lib/validation';
import { SafeImage } from '@/components/SafeImage';

interface GallerySectionProps {
  projects: Project[];
  settings: SiteSettings;
  isLoading: boolean;
  onOpenInquiry?: (topic?: string) => void;
}

const SHOWCASE_CATEGORIES = [
  'All',
  'Residential',
  'Commercial',
  'Industrial',
  'Decorative Flooring',
  'Concrete Polishing',
];

export function GallerySection({
  projects,
  settings,
  isLoading,
  onOpenInquiry,
}: GallerySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAll, setShowAll] = useState<boolean>(false);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const categories = useMemo(() => {
    const dynamic = Array.from(new Set(projects.map((p) => p.category)));
    const combined = Array.from(new Set([...SHOWCASE_CATEGORIES, ...dynamic]));
    return combined;
  }, [projects]);

  const activeCategory = categories.includes(selectedCategory) ? selectedCategory : 'All';
  const filteredProjects = useMemo(
    () => searchProjects(projects, activeCategory, searchQuery),
    [projects, activeCategory, searchQuery]
  );

  const visibleProjects = showAll ? filteredProjects : filteredProjects.slice(0, 6);

  useEffect(() => {
    if (!activeProject) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProject]);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-20 md:py-28 bg-[#F7F6F2] text-[#20211F] border-b border-[#20211F]/10"
    >
      <div className="w-[min(1280px,calc(100%-32px))] md:w-[min(1280px,calc(100%-56px))] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B58B5B] mb-3">
              PORTFOLIO &amp; MATERIAL FINISHES
            </p>
            <h2
              id="projects-heading"
              className="bc-display text-[clamp(2rem,3.6vw,3.1rem)] text-[#20211F] text-balance"
            >
              Craftsmanship You Can See.
            </h2>
          </div>
          <p className="max-w-[380px] text-sm md:text-[15px] text-[#77766F] leading-[1.65]">
            Explore flooring transformations and completed work across residential villas, commercial spaces, and industrial facilities.
          </p>
        </div>

        {/* Interactive Filter Tabs & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10 pb-6 border-b border-[#20211F]/10">
          <div
            role="tablist"
            aria-label="Filter flooring showcase by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {categories.map((category) => {
              const isSelected = activeCategory === category;
              const label = category === 'All' ? 'All Finishes' : category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 text-xs font-semibold tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#20211F] text-[#F7F6F2]'
                      : 'bg-[#D8D0C3]/45 text-[#20211F] hover:bg-[#D8D0C3]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-[270px] shrink-0">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#77766F]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search flooring finishes by title or category"
              placeholder="Search finish or category..."
              className="w-full border border-[#20211F]/15 bg-white pl-9 pr-8 py-2 text-xs text-[#20211F] placeholder:text-[#77766F] focus:border-[#B58B5B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear project search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#77766F] hover:text-[#20211F] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-8 aspect-[16/10] bg-[#D8D0C3]/50 animate-pulse" />
            <div className="md:col-span-4 aspect-[3/4] bg-[#D8D0C3]/50 animate-pulse" />
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="border border-[#20211F]/12 bg-white p-12 text-center">
            <p className="text-sm text-[#77766F]">
              {searchQuery.trim()
                ? `No flooring showcases match "${searchQuery.trim()}".`
                : 'No showcases listed in this category yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {visibleProjects.map((project, index) => {
              // Alternate landscape (8 cols) and vertical architectural crops (4 cols)
              const rowPairIndex = Math.floor(index / 2);
              const isFirstInPair = index % 2 === 0;
              const isWide =
                visibleProjects.length === 1
                  ? true
                  : rowPairIndex % 2 === 0
                    ? isFirstInPair
                    : !isFirstInPair;

              return (
                <article
                  key={project.id}
                  className={`${
                    visibleProjects.length === 1
                      ? 'lg:col-span-12'
                      : isWide
                        ? 'lg:col-span-8'
                        : 'lg:col-span-4'
                  } group relative min-h-[380px] md:min-h-[460px] overflow-hidden bg-[#20211F]`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    aria-label={`Inspect ${project.title}`}
                    className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B58B5B] cursor-pointer"
                  >
                    <SafeImage
                      src={project.imageUrl}
                      alt={`${project.title} — ${project.category}`}
                      fallbackTitle={project.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />

                    {/* Measured bottom scrim for legibility */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#20211F]/90 via-[#20211F]/35 to-transparent"
                    />

                    <div className="absolute z-10 inset-x-0 bottom-0 p-6 sm:p-8 flex items-end justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#D8D0C3]">
                          <span className="text-[#B58B5B] font-semibold uppercase tracking-[0.08em]">
                            {project.category}
                          </span>
                          {project.location && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{project.location}</span>
                            </>
                          )}
                        </div>
                        <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F7F6F2]">
                          {project.title}
                        </h3>
                      </div>

                      <span className="grid w-10 h-10 shrink-0 place-items-center bg-[#20211F]/80 border border-white/20 text-[#F7F6F2] group-hover:bg-[#B58B5B] group-hover:border-[#B58B5B] group-hover:text-[#20211F] transition-colors">
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        )}

        {/* VIEW ALL PROJECTS / REQUEST SPECIFICATION BAR */}
        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-6 border-t border-[#20211F]/10">
          <p className="text-xs text-[#77766F]">
            Showing {visibleProjects.length} of {filteredProjects.length} architectural flooring showcases
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {filteredProjects.length > 6 && !showAll ? (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2.5 px-6 py-3 bg-[#20211F] hover:bg-[#292A27] text-[#F7F6F2] text-xs font-bold tracking-[0.08em] uppercase transition-colors cursor-pointer"
              >
                <span>VIEW ALL PROJECTS</span>
                <ArrowRight className="w-4 h-4 text-[#B58B5B]" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (selectedCategory !== 'All' || searchQuery) {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  } else if (onOpenInquiry) {
                    onOpenInquiry('Custom Flooring Project');
                  }
                }}
                className="inline-flex min-h-[46px] items-center justify-center gap-2.5 px-6 py-3 bg-[#20211F] hover:bg-[#292A27] text-[#F7F6F2] text-xs font-bold tracking-[0.08em] uppercase transition-colors cursor-pointer"
              >
                <span>VIEW ALL PROJECTS</span>
                <ArrowRight className="w-4 h-4 text-[#B58B5B]" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox Detail Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-project-title"
          className="fixed inset-0 z-50 bg-[#20211F]/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="relative bg-[#F7F6F2] text-[#20211F] max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#20211F]/20 p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              aria-label="Close project details"
              className="absolute top-5 right-5 grid w-9 h-9 place-items-center border border-[#20211F]/20 text-[#20211F] hover:bg-[#20211F] hover:text-[#F7F6F2] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#77766F] pr-12">
              <span className="font-bold uppercase tracking-[0.08em] text-[#B58B5B]">
                {activeProject.category}
              </span>
              {activeProject.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{activeProject.location}</span>
                </>
              )}
            </div>

            <h3
              id="lightbox-project-title"
              className="mt-1.5 bc-display text-2xl sm:text-3xl text-[#20211F] pr-12"
            >
              {activeProject.title}
            </h3>

            <div className="mt-5 aspect-[16/10] w-full overflow-hidden border border-[#20211F]/12 bg-[#D8D0C3]">
              <SafeImage
                src={activeProject.imageUrl}
                alt={activeProject.title}
                fallbackTitle={activeProject.title}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-[#20211F]">
              {activeProject.description}
            </p>

            <div className="mt-6 pt-5 border-t border-[#20211F]/12 flex flex-wrap items-center gap-3">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Hello ${settings.businessName}, I reviewed "${activeProject.title}" on your website and would like to request a quote for a similar floor finish.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 bg-[#B58B5B] hover:bg-[#a1784a] text-[#20211F] text-xs font-bold tracking-[0.06em] uppercase transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Inquire on WhatsApp</span>
              </a>

              <a
                href={buildTelUrl(settings.phoneNumber)}
                className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 border border-[#20211F]/25 hover:border-[#20211F] bg-white text-[#20211F] text-xs font-bold tracking-[0.06em] uppercase transition-colors tabular-nums whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#B58B5B]" aria-hidden="true" />
                <span>Call {settings.phoneNumber}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
