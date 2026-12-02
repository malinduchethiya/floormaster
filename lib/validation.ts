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

const SAFE_LOCAL_IMAGE_RE = /^\/images\/[a-zA-Z0-9_\-.]+$/;
const SAFE_HTTPS_URL_RE = /^https:\/\/[^\s]+$/;
const YEAR_RE = /^[0-9]{4}$/;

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
  return sanitized ? `tel:${sanitized}` : '#contact';
}

export function buildWhatsAppUrl(whatsappNumber: string, message?: string): string {
  const digits = sanitizePhoneForWhatsApp(whatsappNumber);
  if (!digits) return '#contact';
  const cleanMessage = (message ?? '').trim();
  if (!cleanMessage) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(cleanMessage)}`;
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length < 1 || trimmed.length > 500) return false;
  if (SAFE_LOCAL_IMAGE_RE.test(trimmed)) return true;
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
  const trimmed = value.trim();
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

  const checks: Array<[keyof SiteSettingsFormInput, number, number, string]> = [
    ['businessName', 1, 80, 'Business name'],
    ['ownerName', 1, 80, 'Owner name'],
    ['heroHeadline', 1, 140, 'Hero headline'],
    ['heroSubheadline', 1, 320, 'Hero description'],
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

  if (!isSafeImageUrl(input.heroImageUrl)) {
    errors.heroImageUrl = 'Hero image must be an https:// URL or a /images/... path (max 500 chars).';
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
      heroHeadline: input.heroHeadline.trim(),
      heroSubheadline: input.heroSubheadline.trim(),
      heroImageUrl: input.heroImageUrl.trim(),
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

  if (!isSafeImageUrl(input.imageUrl)) {
    errors.imageUrl = 'Image must be an https:// URL or a /images/... path (max 500 chars).';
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
      imageUrl: input.imageUrl.trim(),
      published: Boolean(input.published),
      sortOrder: Math.round(sortOrder),
    },
  };
}

export function validateService(input: ServiceFormInput): ValidationResult<ServiceFormInput> {
  const errors: Record<string, string> = {};

  const titleErr = checkStringBounds(input.title, 1, 100, 'Service title');
  if (titleErr) errors.title = titleErr;

  const descErr = checkStringBounds(input.description, 1, 400, 'Service description');
  if (descErr) errors.description = descErr;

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
      description: input.description.trim(),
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

