'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, MessageCircle, Phone, X } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import type { Project, SiteSettings } from '@/lib/types';
import { buildTelUrl, buildWhatsAppUrl } from '@/lib/validation';
import { SafeImage } from '@/components/SafeImage';

gsap.registerPlugin(ScrollTrigger);

interface GallerySectionProps {
  projects: Project[];
  settings: SiteSettings;
  isLoading: boolean;
  onOpenInquiry?: (topic?: string) => void;
}

export function GallerySection({
  projects,
  settings,
  isLoading,
}: GallerySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const visibleProjects = projects;

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const cards = gsap.utils.toArray<HTMLElement>('.gsap-gallery-plate');
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          {
            y: 150,
            rotationX: 60,
            rotationY: i % 2 === 0 ? -24 : 24,
            rotationZ: i % 2 === 0 ? -7 : 7,
            skewX: i % 2 === 0 ? 10 : -10,
            scale: 0.68,
            opacity: 0,
            transformPerspective: 1100,
          },
          {
            y: 0,
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
            skewX: 0,
            scale: 1,
            opacity: 1,
            duration: 1.4,
            ease: 'elastic.out(1.05, 0.58)',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    },
    { scope: sectionRef, dependencies: [visibleProjects.length] }
  );

  const handlePlateMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(e.currentTarget, {
      rotationY: nx * 18,
      rotationX: -ny * 16,
      skewX: nx * 5,
      transformPerspective: 1000,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const handlePlateLeave = (e: React.MouseEvent<HTMLElement>) => {
    gsap.to(e.currentTarget, {
      rotationY: 0,
      rotationX: 0,
      skewX: 0,
      duration: 1.15,
      ease: 'elastic.out(1.15, 0.45)',
      overwrite: 'auto',
    });
  };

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
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-heading"
      className="py-20 md:py-28 bg-[#F2F9F5] text-[#0F2C59] overflow-hidden"
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto">
        {/* Editorial Portfolio Header on Soft Leaf-Tinted White */}
        <div>
          <h2
            id="projects-heading"
            className="bc-display text-[clamp(2.5rem,4.5vw,4.25rem)] text-[#0F2C59] font-normal text-balance"
          >
            {settings.portfolioHeadline || 'Curated installations across Sri Lanka.'}
          </h2>
        </div>

        {/* Borderless Editorial Gallery Grid */}
        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="aspect-[16/10] rounded-3xl bg-[#EFF6FF] animate-pulse" />
            <div className="aspect-[16/10] rounded-3xl bg-[#EFF6FF] animate-pulse" />
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-[#EFF6FF] p-12 text-center">
            <p className="text-base text-[#475569]">
              No works listed in this collection yet.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {visibleProjects.map((project, index) => {
              const isFeaturedWide = index === 0 && visibleProjects.length >= 3;
              const colSpan = isFeaturedWide ? 'lg:col-span-12' : 'lg:col-span-6';
              const plateNumber = `0${index + 1}`;

              return (
                <article
                  key={project.id}
                  onMouseMove={handlePlateMove}
                  onMouseLeave={handlePlateLeave}
                  className={`gsap-gallery-plate ${colSpan} group rounded-3xl ${
                    isFeaturedWide
                      ? 'bg-transparent text-[#0F2C59]'
                      : 'bg-[#EFF6FF] text-[#0F2C59] hover:bg-[#E2EEFF]'
                  } p-5 sm:p-7 flex flex-col justify-between transition-colors will-change-transform`}
                >
                  {isFeaturedWide ? (
                    /* Featured Full-Width Transparent Spread */
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        aria-label={`Inspect ${project.title}`}
                        className="lg:col-span-7 relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#163D7A] text-left cursor-pointer"
                      >
                        <SafeImage
                          src={project.imageUrl}
                          alt={`${project.title} — ${project.category}`}
                          fallbackTitle={project.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                        <span className="absolute top-4 left-4 rounded-full bg-[#1E6F43] text-white px-4 py-1.5 text-xs sm:text-sm font-normal">
                          Plate {plateNumber} · Featured Commission
                        </span>
                      </button>

                      <div className="lg:col-span-5 px-2 py-2 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#475569]">
                            <span className="text-[#1E6F43]">{project.category}</span>
                            {project.location && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{project.location}</span>
                              </>
                            )}
                            {project.year && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{project.year}</span>
                              </>
                            )}
                          </div>

                          <h3 className="mt-3 bc-display text-3xl sm:text-4xl lg:text-5xl text-[#0F2C59] font-normal">
                            <button
                              type="button"
                              onClick={() => setActiveProject(project)}
                              className="text-left hover:text-[#1E6F43] transition-colors cursor-pointer"
                            >
                              {project.title}
                            </button>
                          </h3>

                          <p className="mt-4 text-base md:text-lg leading-[1.75] text-[#334155] font-normal">
                            {project.description}
                          </p>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-3.5">
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal transition-colors cursor-pointer"
                          >
                            <span>Read Project Notes</span>
                            <ArrowUpRight className="w-4 h-4 text-white" aria-hidden="true" />
                          </button>

                          <a
                            href={buildWhatsAppUrl(
                              settings.whatsappNumber,
                              `Hello Floor Master, I admired "${project.title}" and would like a consultation for a similar floor installation.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#0F2C59] hover:bg-[#EFF6FF] text-sm transition-colors"
                          >
                            <MessageCircle className="w-4 h-4 text-[#1E6F43]" aria-hidden="true" />
                            <span>Inquire Similar Finish</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Standard Soft Blue-White Plate Card */
                    <>
                      <div>
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          aria-label={`Inspect ${project.title}`}
                          className="relative block aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#0F2C59] text-left cursor-pointer"
                        >
                          <SafeImage
                            src={project.imageUrl}
                            alt={`${project.title} — ${project.category}`}
                            fallbackTitle={project.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                          <span className="absolute bottom-3 right-3 grid w-10 h-10 rounded-full place-items-center bg-white text-[#0F2C59] group-hover:bg-[#1E6F43] group-hover:text-white transition-colors">
                            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                          </span>
                        </button>

                        <div className="pt-6 px-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#475569]">
                            <span className="text-[#1E6F43]">{project.category}</span>
                            {project.location && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{project.location}</span>
                              </>
                            )}
                            {project.year && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{project.year}</span>
                              </>
                            )}
                          </div>

                          <h3 className="mt-2 font-display text-2xl sm:text-3xl font-normal text-[#0F2C59]">
                            <button
                              type="button"
                              onClick={() => setActiveProject(project)}
                              className="text-left hover:text-[#1E6F43] transition-colors cursor-pointer"
                            >
                              {project.title}
                            </button>
                          </h3>
                          <p className="mt-2.5 text-base leading-[1.7] text-[#334155] font-normal">
                            {project.description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 px-1 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="inline-flex items-center gap-1.5 text-sm font-normal text-[#1E6F43] hover:text-[#0F2C59] transition-colors cursor-pointer"
                        >
                          <span>View Plate Details</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>

                        <a
                          href={buildWhatsAppUrl(
                            settings.whatsappNumber,
                            `Hello Floor Master, I saw "${project.title}" and would like a quotation for a similar floor finish.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-normal text-[#0F2C59] hover:text-[#1E6F43] transition-colors"
                        >
                          <MessageCircle className="w-4 h-4 text-[#1E6F43]" aria-hidden="true" />
                          <span>Inquire</span>
                        </a>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}

      </div>

      {/* Curved Borderless Editorial Lightbox Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-project-title"
          className="fixed inset-0 z-50 bg-[#0F2C59]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="relative rounded-3xl bg-white text-[#0F2C59] max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-9 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveProject(null)}
              aria-label="Close project details"
              className="absolute top-6 right-6 grid w-10 h-10 rounded-full place-items-center bg-[#EFF6FF] text-[#0F2C59] hover:bg-[#1E6F43] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#475569] pr-12">
              <span className="text-[#1E6F43]">{activeProject.category}</span>
              {activeProject.location && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{activeProject.location}</span>
                </>
              )}
              {activeProject.year && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeProject.year}</span>
                </>
              )}
            </div>

            <h3
              id="lightbox-project-title"
              className="mt-2 bc-display text-3xl sm:text-4xl lg:text-5xl text-[#0F2C59] font-normal pr-12"
            >
              {activeProject.title}
            </h3>

            <div className="mt-5 aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#0F2C59]">
              <SafeImage
                src={activeProject.imageUrl}
                alt={activeProject.title}
                fallbackTitle={activeProject.title}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="mt-5 text-base md:text-lg leading-[1.75] text-[#334155] font-normal">
              {activeProject.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  `Hello Floor Master, I reviewed "${activeProject.title}" on your website and would like to request a quote for a similar floor finish.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-white" aria-hidden="true" />
                <span>Inquire on WhatsApp</span>
              </a>

              <a
                href={buildTelUrl(settings.phoneNumber)}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0F2C59] hover:bg-[#163D7A] text-white text-sm font-normal transition-colors tabular-nums whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#68D391]" aria-hidden="true" />
                <span>Call {settings.phoneNumber}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
