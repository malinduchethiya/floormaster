export const PROJECT_CATEGORIES = [
  'Residential',
  'Commercial',
  'Industrial',
  'Decorative Flooring',
  'Concrete Polishing',
  'Renovation',
  'Structural',
  'Civil',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const ADMIN_EMAIL = 'merlinfiverr0@gmail.com';

export interface ImagePreset {
  label: string;
  url: string;
}

export const LOCAL_IMAGE_PRESETS: ImagePreset[] = [
  { label: 'Architectural Honed Concrete & Titanium (Hero)', url: '/images/hero-architectural-floor.jpg' },
  { label: 'Titanium Flooring Villa', url: '/images/hero-titanium-flooring.jpg' },
  { label: 'Concrete Cut & Polish Gallery', url: '/images/concrete-cut-polish.jpg' },
  { label: 'Metallic Epoxy Showroom', url: '/images/epoxy-metallic-flooring.jpg' },
  { label: 'Engineered Wooden Flooring', url: '/images/wooden-flooring.jpg' },
  { label: 'Waterproofing & Stone Sealing', url: '/images/waterproofing-sealing.jpg' },
  { label: 'Hospitality Carpeting Works', url: '/images/carpeting-works.jpg' },
  { label: 'Modern Residence', url: '/images/hero-construction.jpg' },
  { label: 'Commercial Concrete & Steel', url: '/images/project-commercial.jpg' },
  { label: 'Minimal Interior Renovation', url: '/images/project-renovation.jpg' },
];

export interface SiteSettings {
  businessName: string;
  ownerName: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImageUrl: string;
  aboutHeadline: string;
  aboutDescription: string;
  phoneNumber: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  email: string;
  address: string;
  workingHours: string;
  serviceArea: string;
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  location: string;
  year: string;
  description: string;
  imageUrl: string;
  published: boolean;
  sortOrder: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  sortOrder: number;
  active: boolean;
}

export type SiteSettingsFormInput = SiteSettings;

export interface ProjectFormInput {
  title: string;
  category: ProjectCategory;
  location: string;
  year: string;
  description: string;
  imageUrl: string;
  published: boolean;
  sortOrder: number;
}

export interface ServiceFormInput {
  title: string;
  description: string;
  sortOrder: number;
  active: boolean;
}

export interface Testimonial {
  id: string;
  clientName: string;
  clientRole: string;
  projectRef: string;
  quote: string;
  published: boolean;
  sortOrder: number;
}

export interface TestimonialFormInput {
  clientName: string;
  clientRole: string;
  projectRef: string;
  quote: string;
  published: boolean;
  sortOrder: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  published: boolean;
  sortOrder: number;
}

export interface FaqFormInput {
  question: string;
  answer: string;
  published: boolean;
  sortOrder: number;
}

export type FinishTier = 'Standard' | 'Architectural' | 'Premium';
export type SiteReadiness = 'Cleared Site' | 'Needs Site Prep' | 'Full Design + Permits';
export type AreaUnit = 'sqft' | 'sqm';

export interface EstimateInput {
  projectType: ProjectCategory;
  area: number;
  unit: AreaUnit;
  finishTier: FinishTier;
  siteReadiness: SiteReadiness;
}

export interface EstimatePhase {
  label: string;
  sharePercent: number;
  lowCost: number;
  highCost: number;
}

export interface EstimateResult {
  areaSqFt: number;
  lowTotal: number;
  highTotal: number;
  minMonths: number;
  maxMonths: number;
  phases: EstimatePhase[];
}

