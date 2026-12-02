'use client';

import { useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  createService,
  deleteService,
  updateService,
} from '@/lib/firestore-service';
import { fileToFirestoreDataUrl } from '@/lib/image-upload';
import type {
  ServiceFormInput,
  ServiceItem,
} from '@/lib/types';
import { validateService } from '@/lib/validation';
import { SafeImage } from '@/components/SafeImage';

interface ServicesManagerProps {
  services: ServiceItem[];
}

function emptyServiceForm(nextOrder: number): ServiceFormInput {
  return {
    title: '',
    categoryTag: 'Architectural Flooring System',
    idealSpaces: 'Residences · Commercial Galleries · Hospitality',
    description: '',
    imageUrl: '',
    sortOrder: nextOrder,
    active: true,
  };
}

export function ServicesManager({ services }: ServicesManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<ServiceFormInput>(() =>
    emptyServiceForm(services.length + 1)
  );
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyServiceForm(services.length + 1));
    setErrors({});
    setSubmitError(null);
    setFeedback(null);
    setIsFormOpen(true);
  };

  const openEdit = (service: ServiceItem) => {
    setEditingId(service.id);
    setForm({
      title: service.title,
      categoryTag: service.categoryTag,
      idealSpaces: service.idealSpaces,
      description: service.description,
      imageUrl: service.imageUrl.startsWith('/images/') ? '' : service.imageUrl,
      sortOrder: service.sortOrder,
      active: service.active,
    });
    setErrors({});
    setSubmitError(null);
    setFeedback(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setErrors({});
    setSubmitError(null);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    setSubmitError(null);
    try {
      const dataUrl = await fileToFirestoreDataUrl(file, 1920);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      if (errors.imageUrl) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next.imageUrl;
          return next;
        });
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not encode image for Firestore.'
      );
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateService(form);
    if (!validation.ok) {
      setErrors(validation.errors);
      setSubmitError('Please fix the highlighted collection fields.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      if (editingId) {
        await updateService(editingId, form);
        setFeedback(`Synced "${form.title.trim()}" and its image to Firestore.`);
      } else {
        await createService(form);
        setFeedback(`Added "${form.title.trim()}" and its image to Firestore.`);
      }
      closeForm();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? `Could not save collection to Firestore: ${err.message}`
          : 'Could not save collection to Firestore.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (service: ServiceItem) => {
    setSubmitError(null);
    try {
      await updateService(service.id, {
        title: service.title,
        categoryTag: service.categoryTag,
        idealSpaces: service.idealSpaces,
        description: service.description,
        imageUrl: service.imageUrl,
        sortOrder: service.sortOrder,
        active: !service.active,
      });
      setFeedback(
        service.active
          ? `Hidden "${service.title}" in Firestore.`
          : `Published "${service.title}" in Firestore.`
      );
    } catch {
      setSubmitError('Could not update collection visibility.');
    }
  };

  const handleDelete = async (service: ServiceItem) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await deleteService(service.id);
      setConfirmDeleteId(null);
      setFeedback(`Removed "${service.title}" from Firestore.`);
    } catch {
      setSubmitError('Could not delete collection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-zinc-950">
            Flooring &amp; Surface Collections ({services.length})
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Every collection item and its uploaded image are stored directly in Firestore (`services` collection) and rendered on the Overview and Collections pages.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Collection System</span>
        </button>
      </div>

      {feedback && (
        <p role="status" className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
          {feedback}
        </p>
      )}
      {submitError && (
        <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5">
          {submitError}
        </p>
      )}

      {isFormOpen && (
        <form
          onSubmit={handleSave}
          noValidate
          className="bg-white border border-zinc-300 p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
            <h3 className="font-display text-base font-semibold text-zinc-950">
              {editingId ? 'Edit Collection System' : 'New Collection System'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close collection form"
              className="p-1.5 text-zinc-500 hover:text-zinc-950 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-5">
              <label htmlFor="svc-title" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Collection Title
              </label>
              <input
                id="svc-title"
                type="text"
                maxLength={100}
                value={form.title}
                onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
                placeholder="e.g. Titanium Flooring"
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.title && <p className="mt-1 text-xs text-red-700">{errors.title}</p>}
            </div>

            <div className="sm:col-span-5">
              <label htmlFor="svc-categoryTag" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Category Subtitle (Shown in Blue Tab List)
              </label>
              <input
                id="svc-categoryTag"
                type="text"
                maxLength={100}
                value={form.categoryTag}
                onChange={(e) => setForm((s) => ({ ...s, categoryTag: e.target.value }))}
                placeholder="e.g. Architectural Cementitious Finish"
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.categoryTag && (
                <p className="mt-1 text-xs text-red-700">{errors.categoryTag}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="svc-order" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Order
              </label>
              <input
                id="svc-order"
                type="number"
                min={0}
                max={1000}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((s) => ({ ...s, sortOrder: Number(e.target.value) || 0 }))
                }
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 tabular-nums focus:outline-none focus:border-zinc-950"
              />
              {errors.sortOrder && <p className="mt-1 text-xs text-red-700">{errors.sortOrder}</p>}
            </div>

            <div className="sm:col-span-12">
              <label htmlFor="svc-idealSpaces" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Ideal Applications / Spaces Eyebrow
              </label>
              <input
                id="svc-idealSpaces"
                type="text"
                maxLength={140}
                value={form.idealSpaces}
                onChange={(e) => setForm((s) => ({ ...s, idealSpaces: e.target.value }))}
                placeholder="e.g. Villas · Living Spaces · Boutique Hotels · Galleries"
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.idealSpaces && (
                <p className="mt-1 text-xs text-red-700">{errors.idealSpaces}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="svc-description" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Collection Description
            </label>
            <textarea
              id="svc-description"
              rows={3}
              maxLength={500}
              value={form.description}
              onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
              placeholder="Detailed overview of this flooring system..."
              className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-700">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start border border-zinc-200 p-4 bg-zinc-50/50">
            <div className="md:col-span-8 space-y-3">
              <div>
                <span className="block text-xs font-semibold text-zinc-800">
                  Collection Feature Image (Stored in Firestore)
                </span>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Upload an image from your computer to store directly in this Firestore collection document, or paste an `https://` URL.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isUploadingImage ? 'Encoding...' : 'Upload Image to Firestore'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploadingImage}
                    onChange={handleImageFileChange}
                    className="sr-only"
                  />
                </label>

                {form.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((s) => ({ ...s, imageUrl: '' }))}
                    className="px-3 py-2 text-xs font-medium border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    Remove Image
                  </button>
                )}
              </div>

              <div>
                <label htmlFor="svc-imageUrl" className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Or External https:// Image URL
                </label>
                <input
                  id="svc-imageUrl"
                  type="text"
                  value={form.imageUrl.startsWith('data:image/') ? '' : form.imageUrl}
                  onChange={(e) => setForm((s) => ({ ...s, imageUrl: e.target.value }))}
                  placeholder={
                    form.imageUrl.startsWith('data:image/')
                      ? 'Uploaded image encoded for Firestore'
                      : 'https://...'
                  }
                  className="w-full px-3.5 py-2 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
              </div>
              {errors.imageUrl && <p className="text-xs text-red-700">{errors.imageUrl}</p>}
            </div>

            <div className="md:col-span-4">
              <div className="aspect-[16/9] bg-zinc-100 border border-zinc-200 overflow-hidden">
                <SafeImage
                  src={form.imageUrl}
                  alt="Collection image preview"
                  fallbackTitle="No image in Firestore"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="svc-active"
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((s) => ({ ...s, active: e.target.checked }))}
              className="w-4 h-4 accent-zinc-950"
            />
            <label htmlFor="svc-active" className="text-sm text-zinc-800">
              Published in Firestore (Visible on Overview &amp; Collections pages)
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting || isUploadingImage}
              className="px-4 py-2 text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Syncing to Firestore...' : editingId ? 'Save to Firestore' : 'Add to Firestore'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 text-sm font-medium border border-zinc-300 text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {services.length === 0 ? (
        <div className="bg-white border border-zinc-200 p-8 text-center">
          <p className="text-sm text-zinc-600">
            No collections in Firestore yet. Click &ldquo;Sync Starter Content to Firestore&rdquo; above or add a new collection system.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-zinc-200 divide-y divide-zinc-200">
          {services.map((service) => (
            <div
              key={service.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-24 h-16 shrink-0 bg-zinc-100 border border-zinc-200 overflow-hidden">
                  <SafeImage
                    src={service.imageUrl}
                    alt={service.title}
                    fallbackTitle="No image"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-semibold text-zinc-950">
                    {service.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                    Order {service.sortOrder} · {service.categoryTag} ·{' '}
                    {service.active ? 'Published' : 'Hidden'} ·{' '}
                    {service.imageUrl ? 'Image Saved in Firestore' : 'No Image Uploaded Yet'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-emerald-800">
                    {service.idealSpaces}
                  </p>
                  <p className="mt-1 text-xs text-zinc-600 line-clamp-2">
                    {service.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleActive(service)}
                  className="px-3 py-1.5 text-xs font-medium border border-zinc-200 text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  {service.active ? 'Hide' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(service)}
                  aria-label={`Edit ${service.title}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-200 text-zinc-800 hover:bg-zinc-50 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit / Upload Image</span>
                </button>

                {confirmDeleteId === service.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleDelete(service)}
                      className="px-3 py-1.5 text-xs font-medium bg-red-700 text-white hover:bg-red-800 cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2.5 py-1.5 text-xs font-medium border border-zinc-200 text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(service.id)}
                    aria-label={`Delete ${service.title}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-200 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
