import type { FaqItem, Project, ServiceItem, SiteSettings, Testimonial } from './types';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  businessName: 'Floormaster',
  ownerName: 'Flooring & Construction Specialists · Sri Lanka',
  heroHeadline: 'Exceptional Floors. Endless Possibilities.',
  heroSubheadline:
    'Transforming residential and commercial spaces with premium flooring solutions, precision craftsmanship and lasting finishes.',
  heroImageUrl: '/images/hero-architectural-floor.jpg',
  aboutHeadline: 'More Than Just Flooring. It’s the Foundation of Every Beautiful Space.',
  aboutDescription:
    'At Floormaster, we believe every space deserves a floor that combines beauty, functionality, and lasting quality. We deliver flooring and construction solutions tailored to the needs of each project.',
  phoneNumber: '+1 512 555 0187',
  whatsappNumber: '+15125550187',
  whatsappDefaultMessage:
    'Hello Floormaster, I would like to discuss a flooring or construction project and request a free quote.',
  email: 'contact@floormaster.co',
  address: 'Sri Lanka · Islandwide Residential, Commercial & Industrial Service',
  workingHours: 'Mon – Sat, 7:30 AM – 6:00 PM',
  serviceArea: 'Residential · Commercial · Industrial Flooring & Construction Solutions',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'service-titanium-flooring',
    title: 'Titanium Flooring',
    description:
      'Seamless, hand-troweled architectural titanium cement finishes engineered for contemporary residences, boutique villas, and refined commercial interiors.',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'service-concrete-cut-polish',
    title: 'Concrete Cut & Polish',
    description:
      'Precision diamond-ground and mechanically densified concrete slabs delivering high-clarity sheen, dust-proof durability, and effortless maintenance.',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'service-epoxy-metallic',
    title: 'Epoxy & Metallic Flooring',
    description:
      'High-build industrial epoxy coatings and bespoke pearlescent metallic resin floors formulated for showrooms, commercial facilities, and production plants.',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'service-wooden-flooring',
    title: 'Wooden Flooring',
    description:
      'Warm engineered hardwood, solid timber planks, and precision wood decking installed with moisture-barrier subfloor preparation and satin protective oils.',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'service-waterproofing-sealing',
    title: 'Waterproofing & Floor Sealing',
    description:
      'Structural membrane waterproofing, damp-proof subfloor treatments, and penetrating mineral sealers that protect slabs and terraces against tropical moisture.',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'service-carpeting-works',
    title: 'Carpeting Works',
    description:
      'Acoustic commercial carpet tiles, hospitality corridor broadloom, and custom executive carpeting installed for hotels, boardrooms, and modern workspaces.',
    sortOrder: 6,
    active: true,
  },
  {
    id: 'service-interior-construction',
    title: 'Interior & Construction Works',
    description:
      'Complete floor screed preparation, custom floor designing, masonry, partitioning, and architectural renovation works executed under one roof.',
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
    imageUrl: '/images/hero-titanium-flooring.jpg',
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
    imageUrl: '/images/concrete-cut-polish.jpg',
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
    imageUrl: '/images/epoxy-metallic-flooring.jpg',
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
    imageUrl: '/images/wooden-flooring.jpg',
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
    imageUrl: '/images/waterproofing-sealing.jpg',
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
    imageUrl: '/images/carpeting-works.jpg',
    published: true,
    sortOrder: 6,
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [];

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
