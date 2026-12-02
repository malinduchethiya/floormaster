'use client';

import type { Testimonial } from '@/lib/types';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  if (testimonials.length === 0) return null;

  return (
    <section
      id="reviews"
      aria-labelledby="testimonials-heading"
      className="py-20 md:py-28 bg-[#1B5E3A] text-white"
    >
      <div className="w-[min(1400px,calc(100%-32px))] md:w-[min(1400px,calc(100%-64px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm tracking-[0.16em] uppercase text-[#A7F3D0] font-normal">
              06 · Client Reflections
            </p>
            <h2
              id="testimonials-heading"
              className="mt-3 bc-display text-[clamp(2.5rem,4.5vw,4.25rem)] text-white font-normal text-balance"
            >
              Words from architects, homeowners, and principals.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base md:text-lg text-white/90 leading-[1.75] font-normal">
              Reflections from residential villa commissions, commercial spaces, and hospitality properties across Sri Lanka.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((review, idx) => (
            <figure
              key={review.id}
              className="flex flex-col justify-between rounded-3xl bg-white text-[#0F2C59] p-8 sm:p-9 shadow-xl"
            >
              <div>
                <div className="pb-4 mb-5 flex items-center justify-between gap-2 text-xs sm:text-sm text-[#475569]">
                  <span className="font-display italic text-lg text-[#1E6F43]">
                    0{idx + 1}
                  </span>
                  <span className="truncate">{review.projectRef}</span>
                </div>

                <blockquote className="font-display text-2xl sm:text-[26px] font-normal leading-[1.55] text-[#0F2C59]">
                  “{review.quote}”
                </blockquote>
              </div>

              <figcaption className="mt-8 pt-4">
                <p className="text-base font-normal text-[#1E6F43]">
                  {review.clientName}
                </p>
                <p className="mt-0.5 text-sm text-[#475569]">
                  {review.clientRole}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
