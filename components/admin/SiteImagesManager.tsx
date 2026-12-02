'use client';

import { useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import {
  saveSiteImageSlot,
  saveSiteSettings,
  updateProject,
  updateService,
} from '@/lib/firestore-service';
import { fileToFirestoreDataUrl } from '@/lib/image-upload';
import type {
  Project,
  ServiceItem,
  SiteImageItem,
  SiteSettings,
} from '@/lib/types';
import { SafeImage } from '@/components/SafeImage';

interface SiteImagesManagerProps {
  settings: SiteSettings;
  services: ServiceItem[];
  projects: Project[];
  siteImages: SiteImageItem[];
}

export function SiteImagesManager({
  settings,
  services,
  projects,
  siteImages,
}: SiteImagesManagerProps) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleHeroSlideUpload = async (
    slideIndex: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const key = `hero-slide-${slideIndex + 1}`;
    setBusyKey(key);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const dataUrl = await fileToFirestoreDataUrl(file, 1000);
      const nextSlides = [...settings.heroImageUrls];
      if (slideIndex < nextSlides.length) {
        nextSlides[slideIndex] = dataUrl;
      } else {
        nextSlides.push(dataUrl);
      }
      const cleanSlides = nextSlides.filter(Boolean);
      await saveSiteSettings({
        ...settings,
        heroImageUrls: cleanSlides,
        heroImageUrl: cleanSlides[0] ?? '',
      });
      setFeedback(
        `Saved Hero Slide ${slideIndex + 1} to Firestore (siteImages/${key} & siteSettings/main).`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not save Hero slide to Firestore.'
      );
    } finally {
      setBusyKey(null);
      e.target.value = '';
    }
  };

  const handleRemoveHeroSlide = async (slideIndex: number) => {
    const key = `hero-slide-${slideIndex + 1}`;
    setBusyKey(key);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const nextSlides = settings.heroImageUrls.filter((_, idx) => idx !== slideIndex);
      await saveSiteSettings({
        ...settings,
        heroImageUrls: nextSlides,
        heroImageUrl: nextSlides[0] ?? '',
      });
      await saveSiteImageSlot({
        id: key,
        section: 'hero',
        slotKey: key,
        label: `Hero Slideshow · Slide 0${slideIndex + 1}`,
        imageUrl: '',
        sortOrder: slideIndex + 1,
      });
      setFeedback(`Removed Hero Slide ${slideIndex + 1} from Firestore.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not remove Hero slide.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleSettingsImageFieldUpload = async (
    field:
      | 'crossSub1ImageUrl'
      | 'crossSub2ImageUrl'
      | 'crossSub3ImageUrl'
      | 'consultationImageUrl',
    docId: string,
    label: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBusyKey(docId);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const dataUrl = await fileToFirestoreDataUrl(file, 1000);
      await saveSiteSettings({
        ...settings,
        [field]: dataUrl,
      });
      setFeedback(
        `Saved ${label} to Firestore (siteImages/${docId} & siteSettings/main).`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : `Could not save ${label} to Firestore.`
      );
    } finally {
      setBusyKey(null);
      e.target.value = '';
    }
  };

  const handleRemoveSettingsImageField = async (
    field:
      | 'crossSub1ImageUrl'
      | 'crossSub2ImageUrl'
      | 'crossSub3ImageUrl'
      | 'consultationImageUrl',
    docId: string,
    label: string
  ) => {
    setBusyKey(docId);
    setFeedback(null);
    setErrorMsg(null);
    try {
      await saveSiteSettings({
        ...settings,
        [field]: '',
      });
      setFeedback(`Cleared ${label} in Firestore (siteImages/${docId}).`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : `Could not clear ${label}.`
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleServiceImageUpload = async (
    service: ServiceItem,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const docId = `collection-${service.id}`;
    setBusyKey(docId);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const dataUrl = await fileToFirestoreDataUrl(file, 1100);
      await updateService(service.id, {
        title: service.title,
        categoryTag: service.categoryTag,
        idealSpaces: service.idealSpaces,
        description: service.description,
        imageUrl: dataUrl,
        sortOrder: service.sortOrder,
        active: service.active,
      });
      setFeedback(
        `Saved "${service.title}" image to Firestore (siteImages/${docId} & services/${service.id}).`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not save collection image.'
      );
    } finally {
      setBusyKey(null);
      e.target.value = '';
    }
  };

  const handleRemoveServiceImage = async (service: ServiceItem) => {
    const docId = `collection-${service.id}`;
    setBusyKey(docId);
    setFeedback(null);
    setErrorMsg(null);
    try {
      await updateService(service.id, {
        title: service.title,
        categoryTag: service.categoryTag,
        idealSpaces: service.idealSpaces,
        description: service.description,
        imageUrl: '',
        sortOrder: service.sortOrder,
        active: service.active,
      });
      setFeedback(`Removed "${service.title}" image from Firestore.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not remove collection image.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleProjectImageUpload = async (
    project: Project,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const docId = `portfolio-${project.id}`;
    setBusyKey(docId);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const dataUrl = await fileToFirestoreDataUrl(file, 1100);
      await updateProject(project.id, {
        title: project.title,
        category: project.category,
        location: project.location,
        year: project.year,
        description: project.description,
        imageUrl: dataUrl,
        published: project.published,
        sortOrder: project.sortOrder,
      });
      setFeedback(
        `Saved "${project.title}" image to Firestore (siteImages/${docId} & projects/${project.id}).`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not save project image.'
      );
    } finally {
      setBusyKey(null);
      e.target.value = '';
    }
  };

  const handleRemoveProjectImage = async (project: Project) => {
    const docId = `portfolio-${project.id}`;
    setBusyKey(docId);
    setFeedback(null);
    setErrorMsg(null);
    try {
      await updateProject(project.id, {
        title: project.title,
        category: project.category,
        location: project.location,
        year: project.year,
        description: project.description,
        imageUrl: '',
        published: project.published,
        sortOrder: project.sortOrder,
      });
      setFeedback(`Removed "${project.title}" image from Firestore.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not remove project image.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  const heroSlideCount = Math.max(3, settings.heroImageUrls.length + 1);
  const heroSlots = Array.from({ length: Math.min(10, heroSlideCount) }, (_, idx) => ({
    index: idx,
    docId: `hero-slide-${idx + 1}`,
    label:
      idx === 0
        ? 'Hero Slideshow · Slide 01 (Primary)'
        : `Hero Slideshow · Slide 0${idx + 1}`,
    imageUrl: settings.heroImageUrls[idx] ?? '',
  }));

  const crossSlots = [
    {
      field: 'crossSub1ImageUrl' as const,
      docId: 'cross-sub-1',
      label: `Cross Section · Subsection 01 (${settings.crossSub1Title})`,
      imageUrl: settings.crossSub1ImageUrl,
    },
    {
      field: 'crossSub2ImageUrl' as const,
      docId: 'cross-sub-2',
      label: `Cross Section · Subsection 02 (${settings.crossSub2Title})`,
      imageUrl: settings.crossSub2ImageUrl,
    },
    {
      field: 'crossSub3ImageUrl' as const,
      docId: 'cross-sub-3',
      label: `Cross Section · Subsection 03 (${settings.crossSub3Title})`,
      imageUrl: settings.crossSub3ImageUrl,
    },
  ];

  const uploadedImagesCount = siteImages.filter((item) => Boolean(item.imageUrl)).length;

  return (
    <div className="space-y-8">
      <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-zinc-950">
              Firestore `siteImages` Collection ({siteImages.length} Slots · {uploadedImagesCount} With Uploaded Images)
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Every image slot below is saved in the dedicated Firestore collection <code className="font-mono text-zinc-800">siteImages</code> and automatically synced to its live website section (<code className="font-mono text-zinc-800">siteSettings/main</code>, <code className="font-mono text-zinc-800">services</code>, or <code className="font-mono text-zinc-800">projects</code>). Uploading an image here saves immediately to Firestore.
            </p>
          </div>
        </div>

        {feedback && (
          <p role="status" className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
            {feedback}
          </p>
        )}
        {errorMsg && (
          <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5">
            {errorMsg}
          </p>
        )}
      </div>

      {/* 1. HERO SLIDESHOW IMAGES */}
      <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-zinc-950">
            1. Hero Section Slideshow Images (`siteImages/hero-slide-*`)
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Upload images for the full-screen Hero slideshow on the Overview page (`#home`).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {heroSlots.map((slot) => {
            const isBusy = busyKey === slot.docId;
            return (
              <div
                key={slot.docId}
                className="border border-zinc-200 p-4 space-y-3 bg-zinc-50/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900">
                    {slot.label}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    siteImages/{slot.docId}
                  </span>
                </div>

                <div className="aspect-[16/9] bg-zinc-100 border border-zinc-200 overflow-hidden">
                  <SafeImage
                    src={slot.imageUrl}
                    alt={slot.label}
                    fallbackTitle="Empty in Firestore"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isBusy ? 'Saving...' : slot.imageUrl ? 'Replace in Firestore' : 'Upload to Firestore'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isBusy}
                      onChange={(e) => handleHeroSlideUpload(slot.index, e)}
                      className="sr-only"
                    />
                  </label>
                  {slot.imageUrl && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemoveHeroSlide(slot.index)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. CROSS SECTION (3 SUBSECTIONS) & CONSULTATION FEATURE IMAGE */}
      <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-zinc-950">
            2. Cross Section &amp; Consultation Section Images (`siteImages/cross-sub-*` &amp; `siteImages/consultation-feature`)
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Upload images for the 3-Subsection Cross Section (`#cross-section`) and the Consultation Section (`#consultation` &amp; `/consultation`).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {crossSlots.map((slot) => {
            const isBusy = busyKey === slot.docId;
            return (
              <div
                key={slot.docId}
                className="border border-zinc-200 p-4 space-y-3 bg-zinc-50/50"
              >
                <div>
                  <span className="block text-xs font-semibold text-zinc-900">
                    {slot.label}
                  </span>
                  <span className="block text-[11px] font-mono text-zinc-500 mt-0.5">
                    siteImages/{slot.docId}
                  </span>
                </div>

                <div className="aspect-[16/9] bg-zinc-100 border border-zinc-200 overflow-hidden">
                  <SafeImage
                    src={slot.imageUrl}
                    alt={slot.label}
                    fallbackTitle="Empty in Firestore"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isBusy ? 'Saving...' : slot.imageUrl ? 'Replace' : 'Upload to Firestore'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isBusy}
                      onChange={(e) =>
                        handleSettingsImageFieldUpload(
                          slot.field,
                          slot.docId,
                          slot.label,
                          e
                        )
                      }
                      className="sr-only"
                    />
                  </label>
                  {slot.imageUrl && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleRemoveSettingsImageField(
                          slot.field,
                          slot.docId,
                          slot.label
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Consultation Feature Image */}
          <div className="border border-zinc-200 p-4 space-y-3 bg-zinc-50/50">
            <div>
              <span className="block text-xs font-semibold text-zinc-900">
                Consultation Section · Feature Photo
              </span>
              <span className="block text-[11px] font-mono text-zinc-500 mt-0.5">
                siteImages/consultation-feature
              </span>
            </div>

            <div className="aspect-[16/9] bg-zinc-100 border border-zinc-200 overflow-hidden">
              <SafeImage
                src={settings.consultationImageUrl}
                alt="Consultation Feature"
                fallbackTitle="Empty in Firestore"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {busyKey === 'consultation-feature'
                    ? 'Saving...'
                    : settings.consultationImageUrl
                      ? 'Replace'
                      : 'Upload to Firestore'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={busyKey === 'consultation-feature'}
                  onChange={(e) =>
                    handleSettingsImageFieldUpload(
                      'consultationImageUrl',
                      'consultation-feature',
                      'Consultation Feature Image',
                      e
                    )
                  }
                  className="sr-only"
                />
              </label>
              {settings.consultationImageUrl && (
                <button
                  type="button"
                  disabled={busyKey === 'consultation-feature'}
                  onClick={() =>
                    handleRemoveSettingsImageField(
                      'consultationImageUrl',
                      'consultation-feature',
                      'Consultation Feature Image'
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. COLLECTIONS (SERVICES) IMAGES */}
      <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-zinc-950">
            3. Collections Section &amp; `/collections` Page Images (`siteImages/collection-*` &amp; `services/*`)
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Upload the feature image for each Flooring &amp; Surface Collection system.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => {
            const docId = `collection-${service.id}`;
            const isBusy = busyKey === docId;
            return (
              <div
                key={service.id}
                className="border border-zinc-200 p-4 space-y-3 bg-zinc-50/50"
              >
                <div>
                  <span className="block text-xs font-semibold text-zinc-900">
                    {service.title}
                  </span>
                  <span className="block text-[11px] font-mono text-zinc-500 mt-0.5">
                    siteImages/{docId}
                  </span>
                </div>

                <div className="aspect-[16/9] bg-zinc-100 border border-zinc-200 overflow-hidden">
                  <SafeImage
                    src={service.imageUrl}
                    alt={service.title}
                    fallbackTitle="Empty in Firestore"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isBusy ? 'Saving...' : service.imageUrl ? 'Replace in Firestore' : 'Upload to Firestore'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isBusy}
                      onChange={(e) => handleServiceImageUpload(service, e)}
                      className="sr-only"
                    />
                  </label>
                  {service.imageUrl && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemoveServiceImage(service)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. PORTFOLIO (PROJECTS) IMAGES */}
      <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-4">
        <div>
          <h3 className="font-display text-base font-semibold text-zinc-950">
            4. Portfolio Section &amp; `/portfolio` Page Images (`siteImages/portfolio-*` &amp; `projects/*`)
          </h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Upload the project photograph for each curated installation in your Portfolio.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => {
            const docId = `portfolio-${project.id}`;
            const isBusy = busyKey === docId;
            return (
              <div
                key={project.id}
                className="border border-zinc-200 p-4 space-y-3 bg-zinc-50/50"
              >
                <div>
                  <span className="block text-xs font-semibold text-zinc-900">
                    {project.title}
                  </span>
                  <span className="block text-[11px] font-mono text-zinc-500 mt-0.5">
                    siteImages/{docId}
                  </span>
                </div>

                <div className="aspect-[4/3] bg-zinc-100 border border-zinc-200 overflow-hidden">
                  <SafeImage
                    src={project.imageUrl}
                    alt={project.title}
                    fallbackTitle="Empty in Firestore"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isBusy ? 'Saving...' : project.imageUrl ? 'Replace in Firestore' : 'Upload to Firestore'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isBusy}
                      onChange={(e) => handleProjectImageUpload(project, e)}
                      className="sr-only"
                    />
                  </label>
                  {project.imageUrl && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemoveProjectImage(project)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
