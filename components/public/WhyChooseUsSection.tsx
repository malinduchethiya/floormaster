'use client';

const STANDARDS = [
  {
    code: 'STD-01',
    title: 'Zero-Shortcut Substrate Preparation',
    spec: 'Moisture Barrier & Screed Integrity',
    description:
      'We test slab humidity, repair structural cracks, and level uneven screeds before applying any titanium, epoxy, or timber system.',
  },
  {
    code: 'STD-02',
    title: 'Industrial Diamond & Resin Machinery',
    spec: 'Planetary Grinders & Dust Extraction',
    description:
      'Equipped with multi-head planetary diamond grinders, vacuum dust control, and commercial resin tooling for uniform, high-clarity finishes.',
  },
  {
    code: 'STD-03',
    title: 'Tropical Monsoon & Humidity Resilience',
    spec: 'Engineered for Sri Lankan Climate',
    description:
      'Our damp-proof membranes, elastomeric rooftop coatings, and penetrating mineral sealers prevent rising damp and coastal moisture damage.',
  },
  {
    code: 'STD-04',
    title: 'Accountable Single-Contractor Delivery',
    spec: 'Transparent BOQ & On-Time Handover',
    description:
      'One technical team manages floor screeding, surface finishing, waterproofing, and interior civil works with clear itemized pricing.',
  },
];

export function WhyChooseUsSection() {
  return (
    <section
      id="why-choose-us"
      aria-labelledby="why-choose-heading"
      className="py-20 md:py-28 bg-[#E2E5E9]/60 text-[#111315] border-b border-[#111315]/15"
    >
      <div className="w-[min(1440px,calc(100%-32px))] md:w-[min(1440px,calc(100%-56px))] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[#111315]/15 items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#E05A2B]">
              08 · QUALITY &amp; EXECUTION BENCHMARKS
            </p>
            <h2
              id="why-choose-heading"
              className="mt-2 bc-display text-[clamp(2rem,3.5vw,3.15rem)] text-[#111315] text-balance"
            >
              Why Architects &amp; Facility Owners Specify Floor Master.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:border-l lg:border-[#111315]/15 lg:pl-8">
            <p className="text-sm md:text-[15px] leading-[1.6] text-[#5A626E]">
              Built on technical accountability, industrial tooling, and material systems proven under heavy daily traffic.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#111315]/15 bg-white">
          {STANDARDS.map((item) => (
            <article
              key={item.code}
              className="p-6 sm:p-7 border-r border-b border-[#111315]/15 flex flex-col justify-between bg-white"
            >
              <div>
                <div className="pb-4 border-b border-[#111315]/12 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#E05A2B] tabular-nums">
                    {item.code}
                  </span>
                  <span className="font-mono text-[11px] text-[#5A626E]">
                    {item.spec}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-[#111315]">
                  {item.title}
                </h3>

                <p className="mt-2.5 text-sm leading-[1.6] text-[#5A626E]">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
