import {
  PROJECT_CATEGORIES,
  type FaqFormInput,
  type Project,
  type ProjectCategory,
  type ProjectFormInput,
  type ServiceFormInput,
  type SiteSettingsFormInput,
  type TestimonialFormInput,
} from './types';

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(jpeg|jpg|png|webp|gif|avif);base64,[a-zA-Z0-9+/=]+$/;
const SAFE_HTTPS_URL_RE = /^https:\/\/[^\s]+$/;
const YEAR_RE = /^[0-9]{4}$/;
const MAX_IMAGE_DATA_LENGTH = 900000;

export function sanitizePhoneForTel(phone: string): string {
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  return hasPlus ? `+${digits}` : digits;
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildTelUrl(phone: string): string {
  const sanitized = sanitizePhoneForTel(phone);
  return sanitized ? `tel:${sanitized}` : '/request-consultation';
}

export function buildWhatsAppUrl(whatsappNumber: string, message?: string): string {
  const digits = sanitizePhoneForWhatsApp(whatsappNumber);
  if (!digits) return '/request-consultation';
  const cleanMessage = (message ?? '').trim();
  if (!cleanMessage) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(cleanMessage)}`;
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = (url ?? '').trim();
  if (trimmed.length < 1 || trimmed.length > MAX_IMAGE_DATA_LENGTH) return false;
  if (SAFE_DATA_IMAGE_RE.test(trimmed)) return true;
  if (SAFE_HTTPS_URL_RE.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }
  return false;
}

export function isOptionalSafeImageUrl(url: string): boolean {
  const trimmed = (url ?? '').trim();
  if (trimmed.length === 0) return true;
  return isSafeImageUrl(trimmed);
}

export function composeInquiryMessage(
  baseMessage: string,
  visitorName: string,
  visitorPhone: string,
  projectType: string,
  notes: string
): string {
  const parts: string[] = [];
  const name = visitorName.trim();
  const phone = visitorPhone.trim();
  const type = projectType.trim();
  const detail = notes.trim();

  if (name) {
    parts.push(`Hello, my name is ${name}.`);
  } else if (baseMessage.trim()) {
    parts.push(baseMessage.trim());
  } else {
    parts.push('Hello, I would like to discuss a construction project.');
  }

  if (type) {
    parts.push(`Project type: ${type}.`);
  }
  if (detail) {
    parts.push(`Details: ${detail}`);
  }
  if (phone) {
    parts.push(`My phone: ${phone}`);
  }

  return parts.join(' ').slice(0, 600);
}

export function filterProjectsByCategory(projects: Project[], category: string): Project[] {
  if (!category || category === 'All') return projects;
  return projects.filter((project) => project.category === category);
}

export function searchProjects(
  projects: Project[],
  category: string,
  queryText: string
): Project[] {
  const byCategory = filterProjectsByCategory(projects, category);
  const needle = queryText.trim().toLowerCase();
  if (!needle) return byCategory;
  return byCategory.filter((project) => {
    const haystack = [
      project.title,
      project.location,
      project.year,
      project.category,
      project.description,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });
}

export function sortByOrder<T extends { sortOrder: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
}

export interface ValidationResult<T> {
  ok: boolean;
  errors: Record<string, string>;
  sanitized?: T;
}

function checkStringBounds(
  value: string,
  min: number,
  max: number,
  label: string
): string | null {
  const trimmed = (value ?? '').trim();
  if (trimmed.length < min) {
    return min === 1 ? `${label} is required.` : `${label} must be at least ${min} characters.`;
  }
  if (trimmed.length > max) {
    return `${label} must be ${max} characters or fewer.`;
  }
  return null;
}

export function validateSiteSettings(
  input: SiteSettingsFormInput
): ValidationResult<SiteSettingsFormInput> {
  const errors: Record<string, string> = {};

  const checks: Array<
    [Exclude<keyof SiteSettingsFormInput, 'heroImageUrls'>, number, number, string]
  > = [
    ['businessName', 1, 80, 'Business name'],
    ['ownerName', 1, 80, 'Owner name'],
    ['heroEyebrow', 1, 120, 'Hero eyebrow'],
    ['heroHeadline', 1, 140, 'Hero headline'],
    ['heroSubheadline', 1, 320, 'Hero description'],
    ['crossSub1Tag', 1, 80, 'Subsection 1 tag'],
    ['crossSub1Title', 1, 120, 'Subsection 1 title'],
    ['crossSub1Description', 1, 320, 'Subsection 1 description'],
    ['crossSub2Tag', 1, 80, 'Subsection 2 tag'],
    ['crossSub2Title', 1, 120, 'Subsection 2 title'],
    ['crossSub2Description', 1, 320, 'Subsection 2 description'],
    ['crossSub3Tag', 1, 80, 'Subsection 3 tag'],
    ['crossSub3Title', 1, 120, 'Subsection 3 title'],
    ['crossSub3Description', 1, 320, 'Subsection 3 description'],
    ['collectionsHeadline', 1, 140, 'Collections headline'],
    ['collectionsSubtitle', 1, 320, 'Collections subtitle'],
    ['portfolioHeadline', 1, 140, 'Portfolio headline'],
    ['portfolioSubtitle', 1, 320, 'Portfolio subtitle'],
    ['consultationHeadline', 1, 140, 'Consultation headline'],
    ['consultationDescription', 1, 360, 'Consultation description'],
    ['consultationBadge', 1, 80, 'Consultation badge'],
    ['aboutHeadline', 1, 120, 'About headline'],
    ['aboutDescription', 1, 1200, 'About description'],
    ['phoneNumber', 5, 30, 'Phone number'],
    ['whatsappNumber', 5, 30, 'WhatsApp number'],
    ['whatsappDefaultMessage', 1, 300, 'Default WhatsApp message'],
    ['email', 0, 120, 'Email'],
    ['address', 1, 200, 'Address'],
    ['workingHours', 1, 120, 'Working hours'],
    ['serviceArea', 1, 120, 'Service area'],
  ];

  for (const [key, min, max, label] of checks) {
    const err = checkStringBounds(input[key], min, max, label);
    if (err) errors[key] = err;
  }

  const rawSlideUrls =
    Array.isArray(input.heroImageUrls) && input.heroImageUrls.length > 0
      ? input.heroImageUrls.map((u) => String(u).trim()).filter(Boolean)
      : input.heroImageUrl?.trim()
        ? [input.heroImageUrl.trim()]
        : [];

  if (rawSlideUrls.length > 10) {
    errors.heroImageUrls = 'Hero slideshow can include at most 10 images.';
  } else if (rawSlideUrls.length > 0) {
    const invalidSlide = rawSlideUrls.find((url) => !isSafeImageUrl(url));
    if (invalidSlide) {
      errors.heroImageUrl =
        'Every hero image must be uploaded to Firestore or a valid https:// URL.';
      errors.heroImageUrls =
        'Every slideshow image must be uploaded to Firestore or a valid https:// URL.';
    }
  }

  const primaryHeroUrl = rawSlideUrls[0] ?? input.heroImageUrl?.trim() ?? '';
  if (!isOptionalSafeImageUrl(primaryHeroUrl)) {
    errors.heroImageUrl = 'Hero image must be uploaded to Firestore or a valid https:// URL.';
  }

  if (!isOptionalSafeImageUrl(input.crossSub1ImageUrl ?? '')) {
    errors.crossSub1ImageUrl =
      'Subsection 1 image must be uploaded to Firestore or a valid https:// URL.';
  }
  if (!isOptionalSafeImageUrl(input.crossSub2ImageUrl ?? '')) {
    errors.crossSub2ImageUrl =
      'Subsection 2 image must be uploaded to Firestore or a valid https:// URL.';
  }
  if (!isOptionalSafeImageUrl(input.crossSub3ImageUrl ?? '')) {
    errors.crossSub3ImageUrl =
      'Subsection 3 image must be uploaded to Firestore or a valid https:// URL.';
  }

  if (!isOptionalSafeImageUrl(input.consultationImageUrl ?? '')) {
    errors.consultationImageUrl =
      'Consultation image must be uploaded to Firestore or a valid https:// URL.';
  }

  if (sanitizePhoneForWhatsApp(input.whatsappNumber).length < 7) {
    errors.whatsappNumber = 'Enter a valid WhatsApp number including country code.';
  }

  if (sanitizePhoneForTel(input.phoneNumber).replace(/\D/g, '').length < 5) {
    errors.phoneNumber = 'Enter a valid phone number.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    sanitized: {
      businessName: input.businessName.trim(),
      ownerName: input.ownerName.trim(),
      heroEyebrow: input.heroEyebrow.trim(),
      heroHeadline: input.heroHeadline.trim(),
      heroSubheadline: input.heroSubheadline.trim(),
      heroImageUrl: primaryHeroUrl,
      heroImageUrls: rawSlideUrls,
      crossSub1Tag: input.crossSub1Tag.trim(),
      crossSub1Title: input.crossSub1Title.trim(),
      crossSub1Description: input.crossSub1Description.trim(),
      crossSub1ImageUrl: (input.crossSub1ImageUrl ?? '').trim(),
      crossSub2Tag: input.crossSub2Tag.trim(),
      crossSub2Title: input.crossSub2Title.trim(),
      crossSub2Description: input.crossSub2Description.trim(),
      crossSub2ImageUrl: (input.crossSub2ImageUrl ?? '').trim(),
      crossSub3Tag: input.crossSub3Tag.trim(),
      crossSub3Title: input.crossSub3Title.trim(),
      crossSub3Description: input.crossSub3Description.trim(),
      crossSub3ImageUrl: (input.crossSub3ImageUrl ?? '').trim(),
      collectionsHeadline: input.collectionsHeadline.trim(),
      collectionsSubtitle: input.collectionsSubtitle.trim(),
      portfolioHeadline: input.portfolioHeadline.trim(),
      portfolioSubtitle: input.portfolioSubtitle.trim(),
      consultationHeadline: input.consultationHeadline.trim(),
      consultationDescription: input.consultationDescription.trim(),
      consultationImageUrl: (input.consultationImageUrl ?? '').trim(),
      consultationBadge: input.consultationBadge.trim(),
      aboutHeadline: input.aboutHeadline.trim(),
      aboutDescription: input.aboutDescription.trim(),
      phoneNumber: input.phoneNumber.trim(),
      whatsappNumber: input.whatsappNumber.trim(),
      whatsappDefaultMessage: input.whatsappDefaultMessage.trim(),
      email: input.email.trim(),
      address: input.address.trim(),
      workingHours: input.workingHours.trim(),
      serviceArea: input.serviceArea.trim(),
    },
  };
}

export function validateProject(input: ProjectFormInput): ValidationResult<ProjectFormInput> {
  const errors: Record<string, string> = {};

  const titleErr = checkStringBounds(input.title, 1, 100, 'Project title');
  if (titleErr) errors.title = titleErr;

  if (!PROJECT_CATEGORIES.includes(input.category as ProjectCategory)) {
    errors.category = 'Select a valid project category.';
  }

  const locationErr = checkStringBounds(input.location, 1, 100, 'Location');
  if (locationErr) errors.location = locationErr;

  const year = input.year.trim();
  if (!YEAR_RE.test(year)) {
    errors.year = 'Year must be a 4-digit number (e.g. 2026).';
  }

  const descErr = checkStringBounds(input.description, 1, 600, 'Description');
  if (descErr) errors.description = descErr;

  if (!isOptionalSafeImageUrl(input.imageUrl)) {
    errors.imageUrl = 'Image must be uploaded to Firestore or a valid https:// URL.';
  }

  const sortOrder = Number(input.sortOrder);
  if (!Number.isFinite(sortOrder) || sortOrder < 0 || sortOrder > 10000) {
    errors.sortOrder = 'Display order must be a number between 0 and 10000.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    sanitized: {
      title: input.title.trim(),
      category: input.category,
      location: input.location.trim(),
      year,
      description: input.description.trim(),
      imageUrl: (input.imageUrl ?? '').trim(),
      published: Boolean(input.published),
      sortOrder: Math.round(sortOrder),
    },
  };
}

export function validateService(input: ServiceFormInput): ValidationResult<ServiceFormInput> {
  const errors: Record<string, string> = {};

  const titleErr = checkStringBounds(input.title, 1, 100, 'Collection title');
  if (titleErr) errors.title = titleErr;

  const tagErr = checkStringBounds(input.categoryTag, 1, 100, 'Category subtitle');
  if (tagErr) errors.categoryTag = tagErr;

  const spacesErr = checkStringBounds(input.idealSpaces, 1, 140, 'Ideal spaces');
  if (spacesErr) errors.idealSpaces = spacesErr;

  const descErr = checkStringBounds(input.description, 1, 500, 'Collection description');
  if (descErr) errors.description = descErr;

  if (!isOptionalSafeImageUrl(input.imageUrl)) {
    errors.imageUrl = 'Image must be uploaded to Firestore or a valid https:// URL.';
  }

  const sortOrder = Number(input.sortOrder);
  if (!Number.isFinite(sortOrder) || sortOrder < 0 || sortOrder > 1000) {
    errors.sortOrder = 'Display order must be a number between 0 and 1000.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    sanitized: {
      title: input.title.trim(),
      categoryTag: input.categoryTag.trim(),
      idealSpaces: input.idealSpaces.trim(),
      description: input.description.trim(),
      imageUrl: (input.imageUrl ?? '').trim(),
      sortOrder: Math.round(sortOrder),
      active: Boolean(input.active),
    },
  };
}

export function validateTestimonial(
  input: TestimonialFormInput
): ValidationResult<TestimonialFormInput> {
  const errors: Record<string, string> = {};

  const nameErr = checkStringBounds(input.clientName, 1, 80, 'Client name');
  if (nameErr) errors.clientName = nameErr;

  const roleErr = checkStringBounds(input.clientRole, 1, 100, 'Client role');
  if (roleErr) errors.clientRole = roleErr;

  const projectErr = checkStringBounds(input.projectRef, 1, 100, 'Project reference');
  if (projectErr) errors.projectRef = projectErr;

  const quoteErr = checkStringBounds(input.quote, 10, 500, 'Testimonial quote');
  if (quoteErr) errors.quote = quoteErr;

  const sortOrder = Number(input.sortOrder);
  if (!Number.isFinite(sortOrder) || sortOrder < 0 || sortOrder > 1000) {
    errors.sortOrder = 'Display order must be a number between 0 and 1000.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    sanitized: {
      clientName: input.clientName.trim(),
      clientRole: input.clientRole.trim(),
      projectRef: input.projectRef.trim(),
      quote: input.quote.trim(),
      published: Boolean(input.published),
      sortOrder: Math.round(sortOrder),
    },
  };
}

export function validateFaq(input: FaqFormInput): ValidationResult<FaqFormInput> {
  const errors: Record<string, string> = {};

  const questionErr = checkStringBounds(input.question, 5, 180, 'Question');
  if (questionErr) errors.question = questionErr;

  const answerErr = checkStringBounds(input.answer, 10, 700, 'Answer');
  if (answerErr) errors.answer = answerErr;

  const sortOrder = Number(input.sortOrder);
  if (!Number.isFinite(sortOrder) || sortOrder < 0 || sortOrder > 1000) {
    errors.sortOrder = 'Display order must be a number between 0 and 1000.';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    sanitized: {
      question: input.question.trim(),
      answer: input.answer.trim(),
      published: Boolean(input.published),
      sortOrder: Math.round(sortOrder),
    },
  };
}
