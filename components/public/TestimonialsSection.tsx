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
      className="py-16 md:py-24 bg-[#f8f7f4] text-[#111310] border-b border-[#111310]/12"
    >
      <div className="w-[min(1240px,calc(100%-32px))] md:w-[min(1240px,calc(100%-48px))] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#52564e] mb-2">
              Client Verification · Project References
            </p>
            <h2
              id="testimonials-heading"
              className="bc-display text-[clamp(1.75rem,3vw,2.5rem)] text-[#111310] text-balance"
            >
              Verified outcomes from project owners and architects.
            </h2>
          </div>
          <p className="max-w-[360px] text-sm md:text-[15px] text-[#52564e] leading-[1.6]">
            Direct record of schedule adherence, cost control, and architectural execution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((review) => (
            <figure
              key={review.id}
              className="flex flex-col justify-between rounded-xl border border-[#111310]/12 bg-white p-6"
            >
              <blockquote className="text-sm md:text-[15px] leading-[1.65] text-[#111310]">
                “{review.quote}”
              </blockquote>

              <figcaption className="mt-6 pt-4 border-t border-[#111310]/10">
                <p className="font-display text-sm font-bold text-[#111310]">
                  {review.clientName}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#52564e]">
                  <span>{review.clientRole}</span>
                  <span aria-hidden="true">·</span>
                  <span>{review.projectRef}</span>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
