'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, Save, Trash2, Upload } from 'lucide-react';
import { saveSiteSettings } from '@/lib/firestore-service';
import { fileToFirestoreDataUrl } from '@/lib/image-upload';
import type { SiteSettings } from '@/lib/types';
import { isSafeImageUrl, validateSiteSettings } from '@/lib/validation';
import { SafeImage } from '@/components/SafeImage';

export type SettingsSectionGroup =
  | 'overview'
  | 'collections_heading'
  | 'portfolio_heading'
  | 'consultation';

interface SiteSettingsFormProps {
  initialSettings: SiteSettings;
  sectionGroup?: SettingsSectionGroup;
}

export function SiteSettingsForm({
  initialSettings,
  sectionGroup = 'overview',
}: SiteSettingsFormProps) {
  const normalizedInitialSlides =
    Array.isArray(initialSettings.heroImageUrls) && initialSettings.heroImageUrls.length > 0
      ? initialSettings.heroImageUrls.filter((u) => Boolean(u) && !u.startsWith('/images/'))
      : initialSettings.heroImageUrl && !initialSettings.heroImageUrl.startsWith('/images/')
        ? [initialSettings.heroImageUrl]
        : [];

  const [form, setForm] = useState<SiteSettings>({
    ...initialSettings,
    heroImageUrl: normalizedInitialSlides[0] ?? '',
    heroImageUrls: normalizedInitialSlides,
  });
  const [newSlideUrl, setNewSlideUrl] = useState('');
  const [slideInputError, setSlideInputError] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const updateField = <K extends keyof SiteSettings>(field: K, value: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (statusMessage) setStatusMessage(null);
    if (submitError) setSubmitError(null);
  };

  const syncSlides = (nextSlides: string[]) => {
    const cleanSlides = nextSlides.map((s) => s.trim()).filter(Boolean);
    setForm((prev) => ({
      ...prev,
      heroImageUrls: cleanSlides,
      heroImageUrl: cleanSlides[0] ?? '',
    }));
    setSlideInputError(null);
    if (errors.heroImageUrl || errors.heroImageUrls) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.heroImageUrl;
        delete next.heroImageUrls;
        return next;
      });
    }
    if (statusMessage) setStatusMessage(null);
    if (submitError) setSubmitError(null);
  };

  const handleUploadHeroFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setSlideInputError(null);
    setIsProcessingImage(true);
    try {
      const remainingSlots = 10 - form.heroImageUrls.length;
      if (remainingSlots <= 0) {
        setSlideInputError('You can save up to 10 images in the hero slideshow.');
        return;
      }

      const selectedFiles = Array.from(files).slice(0, remainingSlots);
      const uploadedDataUrls: string[] = [];
      for (const file of selectedFiles) {
        const dataUrl = await fileToFirestoreDataUrl(file, 2560);
        uploadedDataUrls.push(dataUrl);
      }

      syncSlides([...form.heroImageUrls, ...uploadedDataUrls]);
    } catch (err) {
      setSlideInputError(
        err instanceof Error ? err.message : 'Could not process image for Firestore.'
      );
    } finally {
      setIsProcessingImage(false);
      e.target.value = '';
    }
  };

  const handleReplaceSlideFile = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSlideInputError(null);
    setIsProcessingImage(true);
    try {
      const dataUrl = await fileToFirestoreDataUrl(file, 2560);
      const updated = [...form.heroImageUrls];
      updated[index] = dataUrl;
      syncSlides(updated);
    } catch (err) {
      setSlideInputError(
        err instanceof Error ? err.message : 'Could not process replacement image.'
      );
    } finally {
      setIsProcessingImage(false);
      e.target.value = '';
    }
  };

  const handleUploadSingleFieldImage = async (
    field:
      | 'crossSub1ImageUrl'
      | 'crossSub2ImageUrl'
      | 'crossSub3ImageUrl'
      | 'consultationImageUrl',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingImage(true);
    setSubmitError(null);
    try {
      const dataUrl = await fileToFirestoreDataUrl(file, 1920);
      updateField(field, dataUrl);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not process image for Firestore.'
      );
    } finally {
      setIsProcessingImage(false);
      e.target.value = '';
    }
  };

  const handleAddSlideUrl = (urlToAdd: string) => {
    const trimmed = urlToAdd.trim();
    if (!trimmed) {
      setSlideInputError('Upload an image file or enter a valid https:// image URL.');
      return;
    }
    if (!isSafeImageUrl(trimmed)) {
      setSlideInputError(
        'Image must be uploaded directly to Firestore or be a valid https:// URL.'
      );
      return;
    }
    if (form.heroImageUrls.length >= 10) {
      setSlideInputError('You can add up to 10 images in the hero slideshow.');
      return;
    }
    syncSlides([...form.heroImageUrls, trimmed]);
    setNewSlideUrl('');
  };

  const handleRemoveSlideAt = (index: number) => {
    const updated = form.heroImageUrls.filter((_, idx) => idx !== index);
    syncSlides(updated);
  };

  const handleMoveSlide = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= form.heroImageUrls.length) return;
    const updated = [...form.heroImageUrls];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    syncSlides(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateSiteSettings(form);
    if (!validation.ok) {
      setErrors(validation.errors);
      setSubmitError('Please fix the highlighted fields before saving to Firestore.');
      return;
    }

    setIsSaving(true);
    setSubmitError(null);
    setStatusMessage(null);
    try {
      await saveSiteSettings(form);
      setStatusMessage('All changes and images saved to Firestore (siteSettings/main).');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? `Could not save to Firestore: ${err.message}`
          : 'Could not save to Firestore.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* GROUP 1: OVERVIEW PAGE (HERO + SLIDESHOW + 3-SUBSECTION CROSS SECTION) */}
      {sectionGroup === 'overview' && (
        <>
          <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-950">
                1. Brand Identity &amp; Hero Section (`#home`)
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Controls the header/footer brand title, full-screen hero text, and background slideshow images stored directly in Firestore.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="s-businessName" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Brand / Business Name (Header &amp; Footer)
                </label>
                <input
                  id="s-businessName"
                  type="text"
                  maxLength={80}
                  value={form.businessName}
                  onChange={(e) => updateField('businessName', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.businessName && (
                  <p className="mt-1 text-xs text-red-700">{errors.businessName}</p>
                )}
              </div>

              <div>
                <label htmlFor="s-heroEyebrow" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Hero Eyebrow Label
                </label>
                <input
                  id="s-heroEyebrow"
                  type="text"
                  maxLength={120}
                  value={form.heroEyebrow}
                  onChange={(e) => updateField('heroEyebrow', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.heroEyebrow && (
                  <p className="mt-1 text-xs text-red-700">{errors.heroEyebrow}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="s-heroHeadline" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Hero Main Title
                </label>
                <input
                  id="s-heroHeadline"
                  type="text"
                  maxLength={140}
                  value={form.heroHeadline}
                  onChange={(e) => updateField('heroHeadline', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.heroHeadline && (
                  <p className="mt-1 text-xs text-red-700">{errors.heroHeadline}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="s-heroSubheadline" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Hero Description
                </label>
                <textarea
                  id="s-heroSubheadline"
                  rows={2}
                  maxLength={320}
                  value={form.heroSubheadline}
                  onChange={(e) => updateField('heroSubheadline', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.heroSubheadline && (
                  <p className="mt-1 text-xs text-red-700">{errors.heroSubheadline}</p>
                )}
              </div>
            </div>

            {/* Multi-Image Hero Slideshow Manager (Stored in Firestore) */}
            <div className="border border-zinc-200 bg-zinc-50/70 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900">
                    Hero Background Slideshow Images in Firestore ({form.heroImageUrls.length} / 10)
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Upload image files directly to save them inside Firestore (`siteSettings/main`). Click &ldquo;Save Changes to Firestore&rdquo; below after adding or reordering slides.
                  </p>
                </div>

                <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap shrink-0">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isProcessingImage ? 'Encoding...' : 'Upload Image(s) to Slideshow'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={isProcessingImage || form.heroImageUrls.length >= 10}
                    onChange={handleUploadHeroFiles}
                    className="sr-only"
                  />
                </label>
              </div>

              {form.heroImageUrls.length === 0 ? (
                <div className="bg-white border border-dashed border-zinc-300 p-6 text-center">
                  <p className="text-xs text-zinc-600">
                    No hero slideshow images saved in Firestore yet. Click &ldquo;Upload Image(s) to Slideshow&rdquo; above to add images from your computer and save to Firestore.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {form.heroImageUrls.map((slideUrl, index) => (
                    <div
                      key={`${index}-${slideUrl.slice(0, 32)}`}
                      className="bg-white border border-zinc-200 p-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                    >
                      <div className="sm:col-span-3 aspect-[16/9] bg-zinc-100 border border-zinc-200 overflow-hidden">
                        <SafeImage
                          src={slideUrl}
                          alt={`Hero slide ${index + 1}`}
                          fallbackTitle={`Slide ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="sm:col-span-5 space-y-1.5">
                        <p className="text-xs font-medium text-zinc-800">
                          Slide {index + 1} {index === 0 ? '(Primary Hero Slide)' : ''}
                        </p>
                        <p className="text-[11px] text-emerald-800 truncate">
                          {slideUrl.startsWith('data:image/')
                            ? `Stored in Firestore (${Math.round(slideUrl.length / 1024)} KB encoded image)`
                            : slideUrl}
                        </p>
                        <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium border border-zinc-300 text-zinc-700 hover:bg-zinc-100 cursor-pointer">
                          <Upload className="w-3 h-3" aria-hidden="true" />
                          <span>Replace Image File</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={isProcessingImage}
                            onChange={(e) => handleReplaceSlideFile(index, e)}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      <div className="sm:col-span-4 flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(index, -1)}
                          disabled={index === 0}
                          aria-label={`Move slide ${index + 1} up`}
                          className="p-2 border border-zinc-200 text-zinc-700 hover:bg-zinc-100 disabled:opacity-35 transition-colors cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(index, 1)}
                          disabled={index === form.heroImageUrls.length - 1}
                          aria-label={`Move slide ${index + 1} down`}
                          className="p-2 border border-zinc-200 text-zinc-700 hover:bg-zinc-100 disabled:opacity-35 transition-colors cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlideAt(index)}
                          aria-label={`Remove slide ${index + 1}`}
                          className="p-2 border border-zinc-200 text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 space-y-2">
                <label htmlFor="s-add-hero-slide" className="block text-xs font-medium text-zinc-700">
                  Or Add External Image URL (https://...) to Firestore Slideshow
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="s-add-hero-slide"
                    type="text"
                    value={newSlideUrl}
                    onChange={(e) => {
                      setNewSlideUrl(e.target.value);
                      if (slideInputError) setSlideInputError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSlideUrl(newSlideUrl);
                      }
                    }}
                    placeholder="https://..."
                    className="flex-1 px-3.5 py-2 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSlideUrl(newSlideUrl)}
                    disabled={form.heroImageUrls.length >= 10}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add URL Slide</span>
                  </button>
                </div>
                {slideInputError && (
                  <p className="text-xs text-red-700">{slideInputError}</p>
                )}
                {(errors.heroImageUrl || errors.heroImageUrls) && (
                  <p className="text-xs text-red-700">
                    {errors.heroImageUrls || errors.heroImageUrl}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-950">
                2. Three-Subsection Cross Section (`#cross-section`)
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Edit text and optional Firestore images for each of the three white subsections bridging the Hero section and the Collections section.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Subsection 01 */}
              <div className="border border-zinc-200 p-4 space-y-3 bg-zinc-50/40">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Subsection 01
                </p>
                <div>
                  <label htmlFor="s-crossSub1Tag" className="block text-xs font-medium text-zinc-700 mb-1">
                    Eyebrow Tag
                  </label>
                  <input
                    id="s-crossSub1Tag"
                    type="text"
                    maxLength={80}
                    value={form.crossSub1Tag}
                    onChange={(e) => updateField('crossSub1Tag', e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                  {errors.crossSub1Tag && (
                    <p className="mt-1 text-xs text-red-700">{errors.crossSub1Tag}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="s-crossSub1Title" className="block text-xs font-medium text-zinc-700 mb-1">
                    Title
                  </label>
                  <input
                    id="s-crossSub1Title"
                    type="text"
                    maxLength={120}
                    value={form.crossSub1Title}
                    onChange={(e) => updateField('crossSub1Title', e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                  {errors.crossSub1Title && (
                    <p className="mt-1 text-xs text-red-700">{errors.crossSub1Title}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="s-crossSub1Description" className="block text-xs font-medium text-zinc-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="s-crossSub1Description"
                    rows={3}
                    maxLength={320}
                    value={form.crossSub1Description}
                    onChange={(e) => updateField('crossSub1Description', e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                  {errors.crossSub1Description && (
                    <p className="mt-1 text-xs text-red-700">{errors.crossSub1Description}</p>
                  )}
                </div>
                <div className="pt-1 space-y-2">
                  <span className="block text-xs font-medium text-zinc-700">
                    Subsection 01 Image (Firestore)
                  </span>
                  {form.crossSub1ImageUrl && (
                    <div className="aspect-[16/9] bg-zinc-100 border border-zinc-200 overflow-hidden">
                      <SafeImage
                        src={form.crossSub1ImageUrl}
                        alt="Subsection 1 preview"
                        fallbackTitle="Subsection 1"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-950 text-white hover:bg-zinc-800 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isProcessingImage}
                        onChange={(e) => handleUploadSingleFieldImage('crossSub1ImageUrl', e)}
                        className="sr-only"
                      />
                    </label>
                    {form.crossSub1ImageUrl && (
                      <button
                        type="button"
                        onClick={() => updateField('crossSub1ImageUrl', '')}
                        className="px-2.5 py-1.5 text-xs border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Subsection 02 */}
              <div className="border border-zinc-200 p-4 space-y-3 bg-zinc-50/40">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Subsection 02
                </p>
                <div>
                  <label htmlFor="s-crossSub2Tag" className="block text-xs font-medium text-zinc-700 mb-1">
                    Eyebrow Tag
                  </label>
                  <input
                    id="s-crossSub2Tag"
                    type="text"
                    maxLength={80}
                    value={form.crossSub2Tag}
                    onChange={(e) => updateField('crossSub2Tag', e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                  {errors.crossSub2Tag && (
                    <p className="mt-1 text-xs text-red-700">{errors.crossSub2Tag}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="s-crossSub2Title" className="block text-xs font-medium text-zinc-700 mb-1">
                    Title
                  </label>
                  <input
                    id="s-crossSub2Title"
                    type="text"
                    maxLength={120}
                    value={form.crossSub2Title}
                    onChange={(e) => updateField('crossSub2Title', e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                  {errors.crossSub2Title && (
                    <p className="mt-1 text-xs text-red-700">{errors.crossSub2Title}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="s-crossSub2Description" className="block text-xs font-medium text-zinc-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="s-crossSub2Description"
                    rows={3}
                    maxLength={320}
                    value={form.crossSub2Description}
                    onChange={(e) => updateField('crossSub2Description', e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                  {errors.crossSub2Description && (
                    <p className="mt-1 text-xs text-red-700">{errors.crossSub2Description}</p>
                  )}
                </div>
                <div className="pt-1 space-y-2">
                  <span className="block text-xs font-medium text-zinc-700">
                    Subsection 02 Image (Firestore)
                  </span>
                  {form.crossSub2ImageUrl && (
                    <div className="aspect-[16/9] bg-zinc-100 border border-zinc-200 overflow-hidden">
                      <SafeImage
                        src={form.crossSub2ImageUrl}
                        alt="Subsection 2 preview"
                        fallbackTitle="Subsection 2"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-950 text-white hover:bg-zinc-800 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isProcessingImage}
                        onChange={(e) => handleUploadSingleFieldImage('crossSub2ImageUrl', e)}
                        className="sr-only"
                      />
                    </label>
                    {form.crossSub2ImageUrl && (
                      <button
                        type="button"
                        onClick={() => updateField('crossSub2ImageUrl', '')}
                        className="px-2.5 py-1.5 text-xs border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Subsection 03 */}
              <div className="border border-zinc-200 p-4 space-y-3 bg-zinc-50/40">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Subsection 03
                </p>
                <div>
                  <label htmlFor="s-crossSub3Tag" className="block text-xs font-medium text-zinc-700 mb-1">
                    Eyebrow Tag
                  </label>
                  <input
                    id="s-crossSub3Tag"
                    type="text"
                    maxLength={80}
                    value={form.crossSub3Tag}
                    onChange={(e) => updateField('crossSub3Tag', e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                  {errors.crossSub3Tag && (
                    <p className="mt-1 text-xs text-red-700">{errors.crossSub3Tag}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="s-crossSub3Title" className="block text-xs font-medium text-zinc-700 mb-1">
                    Title
                  </label>
                  <input
                    id="s-crossSub3Title"
                    type="text"
                    maxLength={120}
                    value={form.crossSub3Title}
                    onChange={(e) => updateField('crossSub3Title', e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                  {errors.crossSub3Title && (
                    <p className="mt-1 text-xs text-red-700">{errors.crossSub3Title}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="s-crossSub3Description" className="block text-xs font-medium text-zinc-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="s-crossSub3Description"
                    rows={3}
                    maxLength={320}
                    value={form.crossSub3Description}
                    onChange={(e) => updateField('crossSub3Description', e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                  />
                  {errors.crossSub3Description && (
                    <p className="mt-1 text-xs text-red-700">{errors.crossSub3Description}</p>
                  )}
                </div>
                <div className="pt-1 space-y-2">
                  <span className="block text-xs font-medium text-zinc-700">
                    Subsection 03 Image (Firestore)
                  </span>
                  {form.crossSub3ImageUrl && (
                    <div className="aspect-[16/9] bg-zinc-100 border border-zinc-200 overflow-hidden">
                      <SafeImage
                        src={form.crossSub3ImageUrl}
                        alt="Subsection 3 preview"
                        fallbackTitle="Subsection 3"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-950 text-white hover:bg-zinc-800 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isProcessingImage}
                        onChange={(e) => handleUploadSingleFieldImage('crossSub3ImageUrl', e)}
                        className="sr-only"
                      />
                    </label>
                    {form.crossSub3ImageUrl && (
                      <button
                        type="button"
                        onClick={() => updateField('crossSub3ImageUrl', '')}
                        className="px-2.5 py-1.5 text-xs border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* GROUP 2: COLLECTIONS PAGE & SECTION HEADING */}
      {sectionGroup === 'collections_heading' && (
        <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-zinc-950">
              Collections Page &amp; Section Heading (`#services` &amp; `/collections`)
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Edit the main title and subtitle displayed on the Collections section and `/collections` page.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="s-collectionsHeadline" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Collections Headline
              </label>
              <input
                id="s-collectionsHeadline"
                type="text"
                maxLength={140}
                value={form.collectionsHeadline}
                onChange={(e) => updateField('collectionsHeadline', e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.collectionsHeadline && (
                <p className="mt-1 text-xs text-red-700">{errors.collectionsHeadline}</p>
              )}
            </div>

            <div>
              <label htmlFor="s-collectionsSubtitle" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Collections Page Banner Subtitle
              </label>
              <input
                id="s-collectionsSubtitle"
                type="text"
                maxLength={320}
                value={form.collectionsSubtitle}
                onChange={(e) => updateField('collectionsSubtitle', e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.collectionsSubtitle && (
                <p className="mt-1 text-xs text-red-700">{errors.collectionsSubtitle}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GROUP 3: PORTFOLIO PAGE & SECTION HEADING */}
      {sectionGroup === 'portfolio_heading' && (
        <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-zinc-950">
              Portfolio Page &amp; Section Heading (`#projects` &amp; `/portfolio`)
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Edit the main title and subtitle displayed on the Portfolio section and `/portfolio` page.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="s-portfolioHeadline" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Portfolio Headline
              </label>
              <input
                id="s-portfolioHeadline"
                type="text"
                maxLength={140}
                value={form.portfolioHeadline}
                onChange={(e) => updateField('portfolioHeadline', e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.portfolioHeadline && (
                <p className="mt-1 text-xs text-red-700">{errors.portfolioHeadline}</p>
              )}
            </div>

            <div>
              <label htmlFor="s-portfolioSubtitle" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Portfolio Page Banner Subtitle
              </label>
              <input
                id="s-portfolioSubtitle"
                type="text"
                maxLength={320}
                value={form.portfolioSubtitle}
                onChange={(e) => updateField('portfolioSubtitle', e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.portfolioSubtitle && (
                <p className="mt-1 text-xs text-red-700">{errors.portfolioSubtitle}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GROUP 4: CONSULTATION SECTION, PAGE & CONTACT / WHATSAPP LINKS */}
      {sectionGroup === 'consultation' && (
        <>
          <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-950">
                1. Direct Phone, WhatsApp Concierge &amp; Studio Contact
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Updates the WhatsApp Concierge button, Phone Call button, and studio contact details across `#consultation`, `/consultation`, `/request-consultation`, and the footer.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="s-phoneNumber" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Phone Number (Voice Call Button)
                </label>
                <input
                  id="s-phoneNumber"
                  type="tel"
                  maxLength={30}
                  value={form.phoneNumber}
                  onChange={(e) => updateField('phoneNumber', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 tabular-nums focus:outline-none focus:border-zinc-950"
                />
                {errors.phoneNumber && (
                  <p className="mt-1 text-xs text-red-700">{errors.phoneNumber}</p>
                )}
              </div>

              <div>
                <label htmlFor="s-whatsappNumber" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  WhatsApp Number (Include Country Code)
                </label>
                <input
                  id="s-whatsappNumber"
                  type="tel"
                  maxLength={30}
                  value={form.whatsappNumber}
                  onChange={(e) => updateField('whatsappNumber', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 tabular-nums focus:outline-none focus:border-zinc-950"
                />
                {errors.whatsappNumber && (
                  <p className="mt-1 text-xs text-red-700">{errors.whatsappNumber}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="s-whatsappMessage" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Default Pre-Filled WhatsApp Message
                </label>
                <input
                  id="s-whatsappMessage"
                  type="text"
                  maxLength={300}
                  value={form.whatsappDefaultMessage}
                  onChange={(e) => updateField('whatsappDefaultMessage', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.whatsappDefaultMessage && (
                  <p className="mt-1 text-xs text-red-700">{errors.whatsappDefaultMessage}</p>
                )}
              </div>

              <div>
                <label htmlFor="s-email" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Public Email
                </label>
                <input
                  id="s-email"
                  type="email"
                  maxLength={120}
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div>
                <label htmlFor="s-workingHours" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Working Hours
                </label>
                <input
                  id="s-workingHours"
                  type="text"
                  maxLength={120}
                  value={form.workingHours}
                  onChange={(e) => updateField('workingHours', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.workingHours && (
                  <p className="mt-1 text-xs text-red-700">{errors.workingHours}</p>
                )}
              </div>

              <div>
                <label htmlFor="s-address" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Studio / Coverage Address
                </label>
                <input
                  id="s-address"
                  type="text"
                  maxLength={200}
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-red-700">{errors.address}</p>
                )}
              </div>

              <div>
                <label htmlFor="s-serviceArea" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Service Area Label
                </label>
                <input
                  id="s-serviceArea"
                  type="text"
                  maxLength={120}
                  value={form.serviceArea}
                  onChange={(e) => updateField('serviceArea', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.serviceArea && (
                  <p className="mt-1 text-xs text-red-700">{errors.serviceArea}</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-950">
                2. Consultation Section &amp; Page Copy (`#consultation` &amp; `/consultation`)
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Controls the consultation headline, description, feature photograph stored in Firestore, and badge.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="s-consultationHeadline" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Consultation Headline
                </label>
                <input
                  id="s-consultationHeadline"
                  type="text"
                  maxLength={140}
                  value={form.consultationHeadline}
                  onChange={(e) => updateField('consultationHeadline', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.consultationHeadline && (
                  <p className="mt-1 text-xs text-red-700">{errors.consultationHeadline}</p>
                )}
              </div>

              <div>
                <label htmlFor="s-consultationBadge" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Consultation Image Badge
                </label>
                <input
                  id="s-consultationBadge"
                  type="text"
                  maxLength={80}
                  value={form.consultationBadge}
                  onChange={(e) => updateField('consultationBadge', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.consultationBadge && (
                  <p className="mt-1 text-xs text-red-700">{errors.consultationBadge}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="s-consultationDescription" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Consultation Description
                </label>
                <textarea
                  id="s-consultationDescription"
                  rows={2}
                  maxLength={360}
                  value={form.consultationDescription}
                  onChange={(e) => updateField('consultationDescription', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.consultationDescription && (
                  <p className="mt-1 text-xs text-red-700">{errors.consultationDescription}</p>
                )}
              </div>

              <div className="sm:col-span-2 grid grid-cols-1 md:grid-cols-12 gap-4 items-start border border-zinc-200 p-4 bg-zinc-50/50">
                <div className="md:col-span-8 space-y-3">
                  <div>
                    <span className="block text-xs font-semibold text-zinc-800">
                      Consultation Feature Image (Stored in Firestore)
                    </span>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Upload an image file to store directly in Firestore (`siteSettings/main`) or enter an `https://` URL.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-700 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {isProcessingImage ? 'Encoding...' : 'Upload Consultation Image to Firestore'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isProcessingImage}
                        onChange={(e) =>
                          handleUploadSingleFieldImage('consultationImageUrl', e)
                        }
                        className="sr-only"
                      />
                    </label>

                    {form.consultationImageUrl && (
                      <button
                        type="button"
                        onClick={() => updateField('consultationImageUrl', '')}
                        className="px-3 py-2 text-xs font-medium border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="s-consultationImageUrl"
                      className="block text-[11px] font-medium text-zinc-600 mb-1"
                    >
                      Or External https:// Image URL
                    </label>
                    <input
                      id="s-consultationImageUrl"
                      type="text"
                      value={
                        form.consultationImageUrl.startsWith('data:image/')
                          ? ''
                          : form.consultationImageUrl
                      }
                      onChange={(e) => updateField('consultationImageUrl', e.target.value)}
                      placeholder={
                        form.consultationImageUrl.startsWith('data:image/')
                          ? 'Uploaded image encoded for Firestore'
                          : 'https://...'
                      }
                      className="w-full px-3.5 py-2 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                  {errors.consultationImageUrl && (
                    <p className="text-xs text-red-700">{errors.consultationImageUrl}</p>
                  )}
                </div>

                <div className="md:col-span-4">
                  <div className="aspect-[16/10] bg-zinc-100 border border-zinc-200 overflow-hidden">
                    <SafeImage
                      src={form.consultationImageUrl}
                      alt="Consultation preview"
                      fallbackTitle="No consultation image in Firestore"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="s-aboutHeadline" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Consultation Page Secondary Callout Title
                </label>
                <input
                  id="s-aboutHeadline"
                  type="text"
                  maxLength={120}
                  value={form.aboutHeadline}
                  onChange={(e) => updateField('aboutHeadline', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.aboutHeadline && (
                  <p className="mt-1 text-xs text-red-700">{errors.aboutHeadline}</p>
                )}
              </div>

              <div>
                <label htmlFor="s-ownerName" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Studio Specialist Subtitle
                </label>
                <input
                  id="s-ownerName"
                  type="text"
                  maxLength={80}
                  value={form.ownerName}
                  onChange={(e) => updateField('ownerName', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
                {errors.ownerName && (
                  <p className="mt-1 text-xs text-red-700">{errors.ownerName}</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {submitError && (
        <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 p-3">
          {submitError}
        </p>
      )}
      {statusMessage && (
        <p
          role="status"
          className="inline-flex items-center gap-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>{statusMessage}</span>
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={isSaving || isProcessingImage}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{isSaving ? 'Syncing to Firestore...' : 'Save Changes to Firestore'}</span>
        </button>
      </div>
    </form>
  );
}
