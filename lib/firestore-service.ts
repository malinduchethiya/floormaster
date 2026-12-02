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
const PROJECTS_COLLECTION = 'projects';
const SERVICES_COLLECTION = 'services';
const TESTIMONIALS_COLLECTION = 'testimonials';
const FAQS_COLLECTION = 'faqs';

function mapSiteSettings(data: Record<string, unknown>): SiteSettings {
  const rawBusinessName = String(
    data.businessName ?? DEFAULT_SITE_SETTINGS.businessName
  ).trim();
  const businessName =
    rawBusinessName.toLowerCase() === 'master flooring & constructions' || !rawBusinessName
      ? DEFAULT_SITE_SETTINGS.businessName
      : rawBusinessName;

  const normalizeBrandCopy = (value: string): string =>
    value.replace(/Master Flooring\s*&\s*Constructions/gi, DEFAULT_SITE_SETTINGS.businessName);

  return {
    businessName,
    ownerName: String(data.ownerName ?? DEFAULT_SITE_SETTINGS.ownerName),
    heroHeadline: String(data.heroHeadline ?? DEFAULT_SITE_SETTINGS.heroHeadline),
    heroSubheadline: String(data.heroSubheadline ?? DEFAULT_SITE_SETTINGS.heroSubheadline),
    heroImageUrl: String(data.heroImageUrl ?? DEFAULT_SITE_SETTINGS.heroImageUrl),
    aboutHeadline: String(data.aboutHeadline ?? DEFAULT_SITE_SETTINGS.aboutHeadline),
    aboutDescription: normalizeBrandCopy(
      String(data.aboutDescription ?? DEFAULT_SITE_SETTINGS.aboutDescription)
    ),
    phoneNumber: String(data.phoneNumber ?? DEFAULT_SITE_SETTINGS.phoneNumber),
    whatsappNumber: String(data.whatsappNumber ?? DEFAULT_SITE_SETTINGS.whatsappNumber),
    whatsappDefaultMessage: normalizeBrandCopy(
      String(data.whatsappDefaultMessage ?? DEFAULT_SITE_SETTINGS.whatsappDefaultMessage)
    ),
    email: String(data.email ?? ''),
    address: String(data.address ?? DEFAULT_SITE_SETTINGS.address),
    workingHours: String(data.workingHours ?? DEFAULT_SITE_SETTINGS.workingHours),
    serviceArea: String(data.serviceArea ?? DEFAULT_SITE_SETTINGS.serviceArea),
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
    imageUrl: String(data.imageUrl ?? '/images/hero-construction.jpg'),
    published: Boolean(data.published),
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
  };
}

function mapService(id: string, data: Record<string, unknown>): ServiceItem {
  return {
    id,
    title: String(data.title ?? ''),
    description: String(data.description ?? ''),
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

export async function saveSiteSettings(input: SiteSettingsFormInput): Promise<void> {
  const result = validateSiteSettings(input);
  if (!result.ok || !result.sanitized) {
    throw new Error(Object.values(result.errors)[0] ?? 'Invalid site settings.');
  }

  try {
    await setDoc(doc(db, 'siteSettings', 'main'), {
      ...result.sanitized,
      updatedAt: serverTimestamp(),
    });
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
    await updateDoc(doc(db, PROJECTS_COLLECTION, id), {
      ...result.sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const path = `${PROJECTS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, PROJECTS_COLLECTION, id));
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
    await updateDoc(doc(db, SERVICES_COLLECTION, id), {
      ...result.sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteService(id: string): Promise<void> {
  const path = `${SERVICES_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, SERVICES_COLLECTION, id));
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
        description: service.description,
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

