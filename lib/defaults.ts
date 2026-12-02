import type { FaqItem, Project, ServiceItem, SiteSettings, Testimonial } from './types';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  businessName: 'Floor Master',
  ownerName: 'Flooring & Construction Specialists · Sri Lanka',
  heroEyebrow: 'Sri Lanka · Architectural Flooring & Surface Craft',
  heroHeadline: 'Exceptional Floors. Endless Possibilities.',
  heroSubheadline:
    'Transforming residential villas, commercial galleries, and architectural spaces across Sri Lanka with seamless titanium cement, diamond-polished concrete, and lasting surface finishes.',
  heroImageUrl: '',
  heroImageUrls: [],
  crossSub1Tag: 'Architectural Finishes',
  crossSub1Title: 'Titanium, Timber & Epoxy Systems',
  crossSub1Description:
    'Seven specialized flooring disciplines crafted for contemporary residences, boutique hospitality, and commercial interiors across Sri Lanka.',
  crossSub1ImageUrl: '',
  crossSub2Tag: 'Substrate Precision',
  crossSub2Title: 'Diamond Grinding & Moisture Control',
  crossSub2Description:
    'Planetary dust-extracted diamond tooling, digital subfloor humidity verification, and lithium silicate densification for zero-peel permanence.',
  crossSub2ImageUrl: '',
  crossSub3Tag: 'Islandwide Dispatch',
  crossSub3Title: 'On-Site Inspection & Sample Boards',
  crossSub3Description:
    'Direct site evaluation anywhere in Sri Lanka with physical finish sample boards, laser measurement, and transparent square-foot proposals.',
  crossSub3ImageUrl: '',
  collectionsHeadline: 'Architectural flooring disciplines.',
  collectionsSubtitle:
    'Select any of our specialized flooring systems below to review material applications and request a custom consultation.',
  portfolioHeadline: 'Curated installations across Sri Lanka.',
  portfolioSubtitle:
    'Explore residential villas, commercial galleries, and hospitality surfaces executed by our technical flooring crew.',
  consultationHeadline: 'Begin a conversation about your space.',
  consultationDescription:
    'Arrange an on-site moisture and substrate assessment anywhere in Sri Lanka. We bring physical finish samples and prepare a clear, itemized proposal.',
  consultationImageUrl: '',
  consultationBadge: 'Islandwide · Mon–Sat',
  aboutHeadline: 'More Than Just Flooring. It’s the Foundation of Every Beautiful Space.',
  aboutDescription:
    'At Floor Master, we believe every space deserves a floor that combines beauty, functionality, and lasting quality. We deliver flooring and construction solutions tailored to the needs of each project.',
  phoneNumber: '+1 512 555 0187',
  whatsappNumber: '+15125550187',
  whatsappDefaultMessage:
    'Hello Floor Master, I would like to discuss a flooring or construction project and request a free quote.',
  email: 'contact@floormaster.co',
  address: 'Sri Lanka · Islandwide Residential, Commercial & Industrial Service',
  workingHours: 'Mon – Sat, 7:30 AM – 6:00 PM',
  serviceArea: 'Residential · Commercial · Industrial Flooring & Construction Solutions',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'service-titanium-flooring',
    title: 'Titanium Flooring',
    categoryTag: 'Architectural Cementitious Finish',
    idealSpaces: 'Villas · Living Spaces · Boutique Hotels · Galleries',
    description:
      'Seamless hand-troweled architectural titanium cement finishes crafted for contemporary residences, boutique villas, and serene commercial interiors.',
    imageUrl: '',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'service-concrete-cut-polish',
    title: 'Concrete Cut & Polish',
    categoryTag: 'Diamond Mechanical Densification',
    idealSpaces: 'Commercial Concourses · Atriums · Retail · Warehouses',
    description:
      'Precision diamond-ground and mechanically densified structural concrete slabs delivering high-clarity sheen, dust-proof durability, and lasting architectural calm.',
    imageUrl: '',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'service-epoxy-metallic',
    title: 'Epoxy & Metallic Flooring',
    categoryTag: 'Seamless Decorative & Industrial Resin',
    idealSpaces: 'Showrooms · Design Studios · Production Facilities · Retail',
    description:
      'High-build industrial epoxy coatings alongside bespoke three-dimensional metallic resin systems formulated for showrooms, studios, and modern workspaces.',
    imageUrl: '',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'service-wooden-flooring',
    title: 'Wooden Flooring',
    categoryTag: 'Engineered Hardwood & Timber Systems',
    idealSpaces: 'Master Suites · Private Lounges · Resort Pavilions',
    description:
      'Warm engineered hardwood, solid timber planks, and precision wood decking installed with moisture-barrier subfloor preparation and tropical-stable satin oils.',
    imageUrl: '',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'service-waterproofing-sealing',
    title: 'Waterproofing & Floor Sealing',
    categoryTag: 'Structural Moisture & Slab Protection',
    idealSpaces: 'Rooftop Terraces · Wet Areas · Balconies · Ground Slabs',
    description:
      'Structural membrane waterproofing, damp-proof subfloor treatments, and penetrating mineral sealers that protect slabs and terraces against tropical monsoon climates.',
    imageUrl: '',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'service-carpeting-works',
    title: 'Carpeting Works',
    categoryTag: 'Acoustic Commercial & Hospitality Textile',
    idealSpaces: 'Executive Suites · Boardrooms · Hotel Corridors · Lounges',
    description:
      'Acoustic commercial carpet tiles, hospitality corridor broadloom, and custom executive carpeting installed for hotels, boardrooms, and refined workspaces.',
    imageUrl: '',
    sortOrder: 6,
    active: true,
  },
  {
    id: 'service-interior-construction',
    title: 'Interior & Construction Works',
    categoryTag: 'Screed Preparation & Turnkey Civil Craft',
    idealSpaces: 'Private Renovations · New Villas · Commercial Fit-Outs',
    description:
      'Complete floor screed preparation, custom floor designing, masonry, partitioning, and architectural renovation works executed with single-source accountability.',
    imageUrl: '',
    sortOrder: 7,
    active: true,
  },
];

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'showcase-titanium-residence',
    title: 'Seamless Titanium Villa Living Space',
    category: 'Residential',
    location: 'Private Residence · Titanium Finish',
    year: '2025',
    description:
      'Continuous matte-satin titanium cement floor laid across open-plan living and indoor-outdoor courtyard transitions with custom expansion detailing.',
    imageUrl: '',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'showcase-polished-concrete-gallery',
    title: 'Diamond-Cut & Mirror Polished Commercial Concourse',
    category: 'Concrete Polishing',
    location: 'Commercial Gallery · Concrete Polishing',
    year: '2025',
    description:
      'Multi-stage planetary diamond grinding, lithium silicate densification, and precision control-joint sawing for a high-traffic commercial interior.',
    imageUrl: '',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'showcase-metallic-epoxy-showroom',
    title: 'Bronze & Charcoal Metallic Epoxy Showroom',
    category: 'Decorative Flooring',
    location: 'Commercial Showroom · Metallic Epoxy',
    year: '2024',
    description:
      'Self-leveling three-coat metallic epoxy system with custom warm bronze and stone pigment dispersion over a vapor-sealed concrete substrate.',
    imageUrl: '',
    published: true,
    sortOrder: 3,
  },
  {
    id: 'showcase-hardwood-hospitality',
    title: 'Wide-Plank Timber Lounge & Pavilion',
    category: 'Commercial',
    location: 'Hospitality Suite · Wooden Flooring',
    year: '2024',
    description:
      'Precision-milled engineered timber flooring with acoustic underlayment and natural matte oil protection tailored for tropical humidity stability.',
    imageUrl: '',
    published: true,
    sortOrder: 4,
  },
  {
    id: 'showcase-waterproofed-terrace',
    title: 'Sealed Architectural Rooftop Deck & Terrace',
    category: 'Industrial',
    location: 'Exterior Deck · Waterproofing & Sealing',
    year: '2025',
    description:
      'Multi-layer elastomeric waterproofing membrane and UV-stable penetrating floor sealer engineered for exposed architectural concrete slabs.',
    imageUrl: '',
    published: true,
    sortOrder: 5,
  },
  {
    id: 'showcase-acoustic-carpeting',
    title: 'Executive Boardroom & Corridor Carpeting',
    category: 'Commercial',
    location: 'Corporate Workspace · Carpeting Works',
    year: '2025',
    description:
      'High-density textured commercial carpeting with seamless threshold transitions and subfloor leveling for quiet, refined workspace acoustics.',
    imageUrl: '',
    published: true,
    sortOrder: 6,
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'testimonial-colombo-villa',
    clientName: 'Archt. Dinesh Perera',
    clientRole: 'Principal Architect · Studio Perera & Associates',
    projectRef: '4,200 sq ft Seamless Titanium Flooring · Colombo 07',
    quote:
      'Floor Master handled the subfloor moisture remediation and titanium cement application across two levels of our Colombo residence. Their expansion joint detailing and satin sealer finish prevented hairline cracking and delivered the exact architectural finish our client wanted on schedule.',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'testimonial-kelaniya-warehouse',
    clientName: 'Roshan Jayawardena',
    clientRole: 'Operations Director · Apex Logistics Lanka',
    projectRef: '18,500 sq ft Diamond Concrete Polishing · Kelaniya',
    quote:
      'Before Floor Master densified and diamond-polished our warehouse slab, forklift traffic created constant concrete dust. The polished slab has eliminated dusting, cut daily cleaning time in half, and withstood heavy pallet loads without surface wear.',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'testimonial-galle-resort',
    clientName: 'Shalini Fernando',
    clientRole: 'Managing Partner · Southern Coast Boutique Villas',
    projectRef: 'Metallic Epoxy Showroom & Timber Suites · Galle',
    quote:
      'From initial site inspection and sample boards to final handover, their technical crew was punctual, tidy, and transparent with pricing. Both the engineered timber suites and waterproofing works have performed flawlessly through coastal monsoon humidity.',
    published: true,
    sortOrder: 3,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-titanium-vs-polish',
    question: 'What is the difference between Titanium Flooring and Concrete Cut & Polish?',
    answer:
      'Titanium flooring is a specialized decorative cementitious topping troweled over a prepared screed to achieve a soft, mottled architectural finish. Concrete Cut & Polish mechanically grinds and densifies the structural concrete slab itself using diamond tooling for high load-bearing durability.',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'faq-subfloor-prep',
    question: 'Do you inspect the site and prepare the subfloor before installation?',
    answer:
      'Yes. Every project begins with a thorough on-site assessment where we test moisture levels, evaluate screed soundness, and perform necessary crack repairs, leveling, or waterproofing prior to applying the final floor system.',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'faq-epoxy-applications',
    question: 'Where are Epoxy and Metallic Epoxy floors best suited?',
    answer:
      'Standard high-build epoxy is ideal for industrial factories, warehouses, laboratories, and service bays requiring chemical and abrasion resistance. Metallic epoxy combines that same structural durability with a seamless, three-dimensional decorative finish suited for showrooms, retail spaces, lobbies, and modern homes.',
    published: true,
    sortOrder: 3,
  },
  {
    id: 'faq-quote-process',
    question: 'How can I request a site assessment and project quotation?',
    answer:
      'You can submit your project details through our online inquiry form, message us directly on WhatsApp, or call our team. We arrange a convenient site visit to measure the area, discuss material samples, and provide a clear quotation.',
    published: true,
    sortOrder: 4,
  },
];

export const DEFAULT_SITE_IMAGES = [
  {
    id: 'hero-slide-1',
    section: 'hero' as const,
    slotKey: 'hero-slide-1',
    label: 'Hero Slideshow · Slide 01 (Primary)',
    imageUrl: '',
    sortOrder: 1,
  },
  {
    id: 'hero-slide-2',
    section: 'hero' as const,
    slotKey: 'hero-slide-2',
    label: 'Hero Slideshow · Slide 02',
    imageUrl: '',
    sortOrder: 2,
  },
  {
    id: 'hero-slide-3',
    section: 'hero' as const,
    slotKey: 'hero-slide-3',
    label: 'Hero Slideshow · Slide 03',
    imageUrl: '',
    sortOrder: 3,
  },
  {
    id: 'cross-sub-1',
    section: 'cross_section' as const,
    slotKey: 'cross-sub-1',
    label: 'Cross Section · Subsection 01 Image',
    imageUrl: '',
    sortOrder: 4,
  },
  {
    id: 'cross-sub-2',
    section: 'cross_section' as const,
    slotKey: 'cross-sub-2',
    label: 'Cross Section · Subsection 02 Image',
    imageUrl: '',
    sortOrder: 5,
  },
  {
    id: 'cross-sub-3',
    section: 'cross_section' as const,
    slotKey: 'cross-sub-3',
    label: 'Cross Section · Subsection 03 Image',
    imageUrl: '',
    sortOrder: 6,
  },
  {
    id: 'consultation-feature',
    section: 'consultation' as const,
    slotKey: 'consultation-feature',
    label: 'Consultation Section · Feature Photograph',
    imageUrl: '',
    sortOrder: 7,
  },
  ...DEFAULT_SERVICES.map((svc, idx) => ({
    id: `collection-${svc.id}`,
    section: 'collections' as const,
    slotKey: svc.id,
    label: `Collections · ${svc.title}`,
    imageUrl: '',
    sortOrder: 10 + idx + 1,
  })),
  ...DEFAULT_PROJECTS.map((proj, idx) => ({
    id: `portfolio-${proj.id}`,
    section: 'portfolio' as const,
    slotKey: proj.id,
    label: `Portfolio · ${proj.title}`,
    imageUrl: '',
    sortOrder: 30 + idx + 1,
  })),
];

