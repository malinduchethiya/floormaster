'use client';

const REASONS = [
  {
    number: '01',
    title: 'Attention to Detail',
    description:
      'Careful planning and finishing throughout every project—from subfloor moisture evaluation and control joints to hand-troweled edges and protective sealing.',
  },
  {
    number: '02',
    title: 'Quality Workmanship',
    description:
      'A commitment to professional installation and high-quality results executed by experienced flooring technicians using commercial-grade diamond and resin equipment.',
  },
  {
    number: '03',
    title: 'Solutions for Every Space',
    description:
      'Flooring solutions for residential, commercial, and industrial requirements—spanning titanium cement, polished concrete, metallic epoxy, timber, and carpeting.',
  },
  {
    number: '04',
    title: 'Customer-Focused Service',
    description:
      'Solutions tailored to individual project needs and expectations, with transparent material guidance, on-site sampling, and reliable project coordination.',
  },
];

export function WhyChooseUsSection() {
  return (
    <section
      id="why-choose-us"
      aria-labelledby="why-choose-heading"
      className="py-20 md:py-28 bg-[#20211F] text-[#F7F6F2] border-b border-white/10"
    >
      <div className="w-[min(1280px,calc(100%-32px))] md:w-[min(1280px,calc(100%-56px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Header Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B58B5B] mb-4">
              WHY CHOOSE FLOORMASTER
            </p>
            <h2
              id="why-choose-heading"
              className="bc-display text-[clamp(1.9rem,3.4vw,2.9rem)] text-[#F7F6F2] text-balance"
            >
              Quality Is Not Just What We Promise. It’s What We Build.
            </h2>
            <p className="mt-5 text-[15px] leading-[1.7] text-[#D8D0C3]/80">
              A floor defines how a building performs and feels every day. We combine disciplined substrate preparation with proven architectural materials so every surface endures.
            </p>
          </div>

          {/* Right 4-Point Architectural List */}
          <div className="lg:col-span-7 border-t border-white/12">
            {REASONS.map((reason) => (
              <article
                key={reason.number}
                className="py-7 md:py-8 border-b border-white/12 grid grid-cols-1 sm:grid-cols-[72px_1fr] gap-3 sm:gap-6 items-baseline"
              >
                <span className="font-mono text-sm font-bold tracking-[0.08em] text-[#B58B5B] tabular-nums">
                  {reason.number} —
                </span>
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F7F6F2]">
                    {reason.title}
                  </h3>
                  <p className="mt-2 text-sm md:text-[15px] leading-[1.65] text-[#D8D0C3]/75">
                    {reason.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
