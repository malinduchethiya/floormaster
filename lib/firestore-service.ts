'use client';

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_FAQS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_IMAGES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from './defaults';
import type {
  FaqFormInput,
  FaqItem,
  Project,
  ProjectCategory,
  ProjectFormInput,
  ServiceFormInput,
  ServiceItem,
  SiteImageItem,
  SiteImageSection,
  SiteSettings,
  SiteSettingsFormInput,
  Testimonial,
  TestimonialFormInput,
} from './types';
import {
  sortByOrder,
  validateFaq,
  validateProject,
  validateService,
  validateSiteSettings,
  validateTestimonial,
} from './validation';

const SITE_SETTINGS_PATH = 'siteSettings/main';
const SITE_IMAGES_COLLECTION = 'siteImages';
const PROJECTS_COLLECTION = 'projects';
const SERVICES_COLLECTION = 'services';
const TESTIMONIALS_COLLECTION = 'testimonials';
const FAQS_COLLECTION = 'faqs';

function strOrDefault(value: unknown, fallback: string): string {
  const s = typeof value === 'string' ? value.trim() : '';
  return s.length > 0 ? s : fallback;
}

function cleanFirestoreImage(value: unknown): string {
  const s = typeof value === 'string' ? value.trim() : '';
  if (!s || s.startsWith('/images/')) return '';
  return s;
}

function mapSiteSettings(data: Record<string, unknown>): SiteSettings {
  const primaryHeroImageUrl = cleanFirestoreImage(data.heroImageUrl);

  const parsedHeroImageUrls = Array.isArray(data.heroImageUrls)
    ? data.heroImageUrls
        .map((item) => cleanFirestoreImage(item))
        .filter(Boolean)
    : [];

  const heroImageUrls =
    parsedHeroImageUrls.length > 0
      ? parsedHeroImageUrls
      : primaryHeroImageUrl
        ? [primaryHeroImageUrl]
        : [];

  return {
    businessName: strOrDefault(data.businessName, DEFAULT_SITE_SETTINGS.businessName),
    ownerName: strOrDefault(data.ownerName, DEFAULT_SITE_SETTINGS.ownerName),
    heroEyebrow: strOrDefault(data.heroEyebrow, DEFAULT_SITE_SETTINGS.heroEyebrow),
    heroHeadline: strOrDefault(data.heroHeadline, DEFAULT_SITE_SETTINGS.heroHeadline),
    heroSubheadline: strOrDefault(data.heroSubheadline, DEFAULT_SITE_SETTINGS.heroSubheadline),
    heroImageUrl: heroImageUrls[0] ?? primaryHeroImageUrl,
    heroImageUrls,
    crossSub1Tag: strOrDefault(data.crossSub1Tag, DEFAULT_SITE_SETTINGS.crossSub1Tag),
    crossSub1Title: strOrDefault(data.crossSub1Title, DEFAULT_SITE_SETTINGS.crossSub1Title),
    crossSub1Description: strOrDefault(
      data.crossSub1Description,
      DEFAULT_SITE_SETTINGS.crossSub1Description
    ),
    crossSub1ImageUrl: cleanFirestoreImage(data.crossSub1ImageUrl),
    crossSub2Tag: strOrDefault(data.crossSub2Tag, DEFAULT_SITE_SETTINGS.crossSub2Tag),
    crossSub2Title: strOrDefault(data.crossSub2Title, DEFAULT_SITE_SETTINGS.crossSub2Title),
    crossSub2Description: strOrDefault(
      data.crossSub2Description,
      DEFAULT_SITE_SETTINGS.crossSub2Description
    ),
    crossSub2ImageUrl: cleanFirestoreImage(data.crossSub2ImageUrl),
    crossSub3Tag: strOrDefault(data.crossSub3Tag, DEFAULT_SITE_SETTINGS.crossSub3Tag),
    crossSub3Title: strOrDefault(data.crossSub3Title, DEFAULT_SITE_SETTINGS.crossSub3Title),
    crossSub3Description: strOrDefault(
      data.crossSub3Description,
      DEFAULT_SITE_SETTINGS.crossSub3Description
    ),
    crossSub3ImageUrl: cleanFirestoreImage(data.crossSub3ImageUrl),
    collectionsHeadline: strOrDefault(
      data.collectionsHeadline,
      DEFAULT_SITE_SETTINGS.collectionsHeadline
    ).replace(/^seven\s+architectural/i, 'Architectural'),
    collectionsSubtitle: strOrDefault(
      data.collectionsSubtitle,
      DEFAULT_SITE_SETTINGS.collectionsSubtitle
    ),
    portfolioHeadline: strOrDefault(
      data.portfolioHeadline,
      DEFAULT_SITE_SETTINGS.portfolioHeadline
    ),
    portfolioSubtitle: strOrDefault(
      data.portfolioSubtitle,
      DEFAULT_SITE_SETTINGS.portfolioSubtitle
    ),
    consultationHeadline: strOrDefault(
      data.consultationHeadline,
      DEFAULT_SITE_SETTINGS.consultationHeadline
    ),
    consultationDescription: strOrDefault(
      data.consultationDescription,
      DEFAULT_SITE_SETTINGS.consultationDescription
    ),
    consultationImageUrl: cleanFirestoreImage(data.consultationImageUrl),
    consultationBadge: strOrDefault(
      data.consultationBadge,
      DEFAULT_SITE_SETTINGS.consultationBadge
    ),
    aboutHeadline: strOrDefault(data.aboutHeadline, DEFAULT_SITE_SETTINGS.aboutHeadline),
    aboutDescription: strOrDefault(
      data.aboutDescription,
      DEFAULT_SITE_SETTINGS.aboutDescription
    ),
    phoneNumber: strOrDefault(data.phoneNumber, DEFAULT_SITE_SETTINGS.phoneNumber),
    whatsappNumber: strOrDefault(data.whatsappNumber, DEFAULT_SITE_SETTINGS.whatsappNumber),
    whatsappDefaultMessage: strOrDefault(
      data.whatsappDefaultMessage,
      DEFAULT_SITE_SETTINGS.whatsappDefaultMessage
    ),
    email: typeof data.email === 'string' ? data.email.trim() : '',
    address: strOrDefault(data.address, DEFAULT_SITE_SETTINGS.address),
    workingHours: strOrDefault(data.workingHours, DEFAULT_SITE_SETTINGS.workingHours),
    serviceArea: strOrDefault(data.serviceArea, DEFAULT_SITE_SETTINGS.serviceArea),
  };
}

function mapProject(id: string, data: Record<string, unknown>): Project {
  return {
    id,
    title: String(data.title ?? ''),
    category: (data.category as ProjectCategory) ?? 'Residential',
    location: String(data.location ?? ''),
    year: String(data.year ?? '2026'),
    description: String(data.description ?? ''),
    imageUrl: cleanFirestoreImage(data.imageUrl),
    published: Boolean(data.published),
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
  };
}

function mapService(id: string, data: Record<string, unknown>): ServiceItem {
  const rawTitle = String(data.title ?? '');
  const matchedDefault = DEFAULT_SERVICES.find(
    (s) => s.id === id || s.title.toLowerCase().trim() === rawTitle.toLowerCase().trim()
  );

  return {
    id,
    title: rawTitle,
    categoryTag: strOrDefault(
      data.categoryTag,
      matchedDefault?.categoryTag ?? 'Architectural Flooring System'
    ),
    idealSpaces: strOrDefault(
      data.idealSpaces,
      matchedDefault?.idealSpaces ?? 'Residential · Commercial · Hospitality'
    ),
    description: String(data.description ?? ''),
    imageUrl: cleanFirestoreImage(data.imageUrl),
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
    active: Boolean(data.active),
  };
}

function mapTestimonial(id: string, data: Record<string, unknown>): Testimonial {
  return {
    id,
    clientName: String(data.clientName ?? ''),
    clientRole: String(data.clientRole ?? ''),
    projectRef: String(data.projectRef ?? ''),
    quote: String(data.quote ?? ''),
    published: Boolean(data.published),
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
  };
}

function mapFaq(id: string, data: Record<string, unknown>): FaqItem {
  return {
    id,
    question: String(data.question ?? ''),
    answer: String(data.answer ?? ''),
    published: Boolean(data.published),
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
  };
}

export function subscribeSiteSettings(
  onData: (settings: SiteSettings | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'siteSettings', 'main'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapSiteSettings(snap.data()));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, SITE_SETTINGS_PATH);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribePublicProjects(
  onData: (projects: Project[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, PROJECTS_COLLECTION), where('published', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapProject(d.id, d.data()));
      onData(sortByOrder(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, PROJECTS_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribePublicServices(
  onData: (services: ServiceItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, SERVICES_COLLECTION), where('active', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapService(d.id, d.data()));
      onData(sortByOrder(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, SERVICES_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeAdminProjects(
  onData: (projects: Project[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, PROJECTS_COLLECTION),
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapProject(d.id, d.data()));
      onData(sortByOrder(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, PROJECTS_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeAdminServices(
  onData: (services: ServiceItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, SERVICES_COLLECTION),
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapService(d.id, d.data()));
      onData(sortByOrder(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, SERVICES_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribePublicTestimonials(
  onData: (testimonials: Testimonial[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, TESTIMONIALS_COLLECTION), where('published', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapTestimonial(d.id, d.data()));
      onData(sortByOrder(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, TESTIMONIALS_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeAdminTestimonials(
  onData: (testimonials: Testimonial[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, TESTIMONIALS_COLLECTION),
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapTestimonial(d.id, d.data()));
      onData(sortByOrder(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, TESTIMONIALS_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribePublicFaqs(
  onData: (faqs: FaqItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, FAQS_COLLECTION), where('published', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapFaq(d.id, d.data()));
      onData(sortByOrder(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, FAQS_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeAdminFaqs(
  onData: (faqs: FaqItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, FAQS_COLLECTION),
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapFaq(d.id, d.data()));
      onData(sortByOrder(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, FAQS_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeSiteImages(
  onData: (images: SiteImageItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, SITE_IMAGES_COLLECTION), where('sortOrder', '>=', 0));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: SiteImageItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          section: (data.section as SiteImageSection) ?? 'hero',
          slotKey: String(data.slotKey ?? d.id),
          label: String(data.label ?? d.id),
          imageUrl: cleanFirestoreImage(data.imageUrl),
          sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
        };
      });
      onData(sortByOrder(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, SITE_IMAGES_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function saveSiteImageSlot(input: SiteImageItem): Promise<void> {
  const path = `${SITE_IMAGES_COLLECTION}/${input.id}`;
  try {
    await setDoc(doc(db, SITE_IMAGES_COLLECTION, input.id), {
      section: input.section,
      slotKey: input.slotKey,
      label: input.label,
      imageUrl: cleanFirestoreImage(input.imageUrl),
      sortOrder: input.sortOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSiteSettings(input: SiteSettingsFormInput): Promise<void> {
  const result = validateSiteSettings(input);
  if (!result.ok || !result.sanitized) {
    throw new Error(Object.values(result.errors)[0] ?? 'Invalid site settings.');
  }

  try {
    const s = result.sanitized;
    const batch = writeBatch(db);

    // Sync Hero Slideshow full-resolution images into dedicated /siteImages/hero-slide-* documents
    // (Each document in /siteImages has its own 1MB Firestore capacity, preventing multi-slide quality drops)
    const maxSlides = Math.max(3, s.heroImageUrls.length);
    for (let i = 0; i < maxSlides; i++) {
      const slideNum = i + 1;
      const docId = `hero-slide-${slideNum}`;
      batch.set(doc(db, SITE_IMAGES_COLLECTION, docId), {
        section: 'hero',
        slotKey: docId,
        label:
          slideNum === 1
            ? 'Hero Slideshow · Slide 01 (Primary)'
            : `Hero Slideshow · Slide 0${slideNum}`,
        imageUrl: s.heroImageUrls[i] ?? '',
        sortOrder: slideNum,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // Sync Cross-Section 3 Subsection images into /siteImages collection
    batch.set(doc(db, SITE_IMAGES_COLLECTION, 'cross-sub-1'), {
      section: 'cross_section',
      slotKey: 'cross-sub-1',
      label: `Cross Section · Subsection 01 (${s.crossSub1Title})`,
      imageUrl: s.crossSub1ImageUrl,
      sortOrder: 4,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, SITE_IMAGES_COLLECTION, 'cross-sub-2'), {
      section: 'cross_section',
      slotKey: 'cross-sub-2',
      label: `Cross Section · Subsection 02 (${s.crossSub2Title})`,
      imageUrl: s.crossSub2ImageUrl,
      sortOrder: 5,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, SITE_IMAGES_COLLECTION, 'cross-sub-3'), {
      section: 'cross_section',
      slotKey: 'cross-sub-3',
      label: `Cross Section · Subsection 03 (${s.crossSub3Title})`,
      imageUrl: s.crossSub3ImageUrl,
      sortOrder: 6,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Sync Consultation feature image into /siteImages collection
    batch.set(doc(db, SITE_IMAGES_COLLECTION, 'consultation-feature'), {
      section: 'consultation',
      slotKey: 'consultation-feature',
      label: 'Consultation Section · Feature Photograph',
      imageUrl: s.consultationImageUrl,
      sortOrder: 7,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Keep siteSettings/main under Firestore's 1MB single-document limit when multiple high-res images are uploaded
    const totalEmbeddedBytes =
      s.heroImageUrls.reduce((acc, u) => acc + u.length, 0) +
      s.crossSub1ImageUrl.length +
      s.crossSub2ImageUrl.length +
      s.crossSub3ImageUrl.length +
      s.consultationImageUrl.length;

    const keepInlineInSettings = totalEmbeddedBytes < 700000;

    batch.set(doc(db, 'siteSettings', 'main'), {
      ...s,
      heroImageUrl: keepInlineInSettings ? s.heroImageUrl : '',
      heroImageUrls: keepInlineInSettings
        ? s.heroImageUrls
        : s.heroImageUrls.filter((u) => u.startsWith('https://')),
      crossSub1ImageUrl:
        keepInlineInSettings || s.crossSub1ImageUrl.startsWith('https://')
          ? s.crossSub1ImageUrl
          : '',
      crossSub2ImageUrl:
        keepInlineInSettings || s.crossSub2ImageUrl.startsWith('https://')
          ? s.crossSub2ImageUrl
          : '',
      crossSub3ImageUrl:
        keepInlineInSettings || s.crossSub3ImageUrl.startsWith('https://')
          ? s.crossSub3ImageUrl
          : '',
      consultationImageUrl:
        keepInlineInSettings || s.consultationImageUrl.startsWith('https://')
          ? s.consultationImageUrl
          : '',
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, SITE_SETTINGS_PATH);
  }
}

export async function createProject(input: ProjectFormInput): Promise<string> {
  const result = validateProject(input);
  if (!result.ok || !result.sanitized) {
    throw new Error(Object.values(result.errors)[0] ?? 'Invalid project details.');
  }

  try {
    const ref = await addDoc(collection(db, PROJECTS_COLLECTION), {
      ...result.sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, SITE_IMAGES_COLLECTION, `portfolio-${ref.id}`), {
      section: 'portfolio',
      slotKey: ref.id,
      label: `Portfolio · ${result.sanitized.title}`,
      imageUrl: result.sanitized.imageUrl,
      sortOrder: 30 + result.sanitized.sortOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, PROJECTS_COLLECTION);
  }
}

export async function updateProject(id: string, input: ProjectFormInput): Promise<void> {
  const result = validateProject(input);
  if (!result.ok || !result.sanitized) {
    throw new Error(Object.values(result.errors)[0] ?? 'Invalid project details.');
  }

  const path = `${PROJECTS_COLLECTION}/${id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, PROJECTS_COLLECTION, id), {
      ...result.sanitized,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, SITE_IMAGES_COLLECTION, `portfolio-${id}`), {
      section: 'portfolio',
      slotKey: id,
      label: `Portfolio · ${result.sanitized.title}`,
      imageUrl: result.sanitized.imageUrl,
      sortOrder: 30 + result.sanitized.sortOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const path = `${PROJECTS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, PROJECTS_COLLECTION, id));
    await deleteDoc(doc(db, SITE_IMAGES_COLLECTION, `portfolio-${id}`)).catch(() => undefined);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createService(input: ServiceFormInput): Promise<string> {
  const result = validateService(input);
  if (!result.ok || !result.sanitized) {
    throw new Error(Object.values(result.errors)[0] ?? 'Invalid service details.');
  }

  try {
    const ref = await addDoc(collection(db, SERVICES_COLLECTION), {
      ...result.sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, SITE_IMAGES_COLLECTION, `collection-${ref.id}`), {
      section: 'collections',
      slotKey: ref.id,
      label: `Collections · ${result.sanitized.title}`,
      imageUrl: result.sanitized.imageUrl,
      sortOrder: 10 + result.sanitized.sortOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, SERVICES_COLLECTION);
  }
}

export async function updateService(id: string, input: ServiceFormInput): Promise<void> {
  const result = validateService(input);
  if (!result.ok || !result.sanitized) {
    throw new Error(Object.values(result.errors)[0] ?? 'Invalid service details.');
  }

  const path = `${SERVICES_COLLECTION}/${id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, SERVICES_COLLECTION, id), {
      ...result.sanitized,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, SITE_IMAGES_COLLECTION, `collection-${id}`), {
      section: 'collections',
      slotKey: id,
      label: `Collections · ${result.sanitized.title}`,
      imageUrl: result.sanitized.imageUrl,
      sortOrder: 10 + result.sanitized.sortOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteService(id: string): Promise<void> {
  const path = `${SERVICES_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, SERVICES_COLLECTION, id));
    await deleteDoc(doc(db, SITE_IMAGES_COLLECTION, `collection-${id}`)).catch(() => undefined);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createTestimonial(input: TestimonialFormInput): Promise<string> {
  const result = validateTestimonial(input);
  if (!result.ok || !result.sanitized) {
    throw new Error(Object.values(result.errors)[0] ?? 'Invalid testimonial details.');
  }

  try {
    const ref = await addDoc(collection(db, TESTIMONIALS_COLLECTION), {
      ...result.sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, TESTIMONIALS_COLLECTION);
  }
}

export async function updateTestimonial(id: string, input: TestimonialFormInput): Promise<void> {
  const result = validateTestimonial(input);
  if (!result.ok || !result.sanitized) {
    throw new Error(Object.values(result.errors)[0] ?? 'Invalid testimonial details.');
  }

  const path = `${TESTIMONIALS_COLLECTION}/${id}`;
  try {
    await updateDoc(doc(db, TESTIMONIALS_COLLECTION, id), {
      ...result.sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTestimonial(id: string): Promise<void> {
  const path = `${TESTIMONIALS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, TESTIMONIALS_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createFaq(input: FaqFormInput): Promise<string> {
  const result = validateFaq(input);
  if (!result.ok || !result.sanitized) {
    throw new Error(Object.values(result.errors)[0] ?? 'Invalid FAQ details.');
  }

  try {
    const ref = await addDoc(collection(db, FAQS_COLLECTION), {
      ...result.sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, FAQS_COLLECTION);
  }
}

export async function updateFaq(id: string, input: FaqFormInput): Promise<void> {
  const result = validateFaq(input);
  if (!result.ok || !result.sanitized) {
    throw new Error(Object.values(result.errors)[0] ?? 'Invalid FAQ details.');
  }

  const path = `${FAQS_COLLECTION}/${id}`;
  try {
    await updateDoc(doc(db, FAQS_COLLECTION, id), {
      ...result.sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFaq(id: string): Promise<void> {
  const path = `${FAQS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, FAQS_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultSiteContent(): Promise<void> {
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'siteSettings', 'main'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    for (const img of DEFAULT_SITE_IMAGES) {
      batch.set(doc(db, SITE_IMAGES_COLLECTION, img.id), {
        section: img.section,
        slotKey: img.slotKey,
        label: img.label,
        imageUrl: img.imageUrl,
        sortOrder: img.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const project of DEFAULT_PROJECTS) {
      batch.set(doc(db, PROJECTS_COLLECTION, project.id), {
        title: project.title,
        category: project.category,
        location: project.location,
        year: project.year,
        description: project.description,
        imageUrl: project.imageUrl,
        published: project.published,
        sortOrder: project.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const service of DEFAULT_SERVICES) {
      batch.set(doc(db, SERVICES_COLLECTION, service.id), {
        title: service.title,
        categoryTag: service.categoryTag,
        idealSpaces: service.idealSpaces,
        description: service.description,
        imageUrl: service.imageUrl,
        sortOrder: service.sortOrder,
        active: service.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const review of DEFAULT_TESTIMONIALS) {
      batch.set(doc(db, TESTIMONIALS_COLLECTION, review.id), {
        clientName: review.clientName,
        clientRole: review.clientRole,
        projectRef: review.projectRef,
        quote: review.quote,
        published: review.published,
        sortOrder: review.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const faq of DEFAULT_FAQS) {
      batch.set(doc(db, FAQS_COLLECTION, faq.id), {
        question: faq.question,
        answer: faq.answer,
        published: faq.published,
        sortOrder: faq.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}
