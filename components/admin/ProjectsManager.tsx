'use client';

import { useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  createProject,
  deleteProject,
  updateProject,
} from '@/lib/firestore-service';
import { fileToFirestoreDataUrl } from '@/lib/image-upload';
import {
  PROJECT_CATEGORIES,
  type Project,
  type ProjectCategory,
  type ProjectFormInput,
} from '@/lib/types';
import { validateProject } from '@/lib/validation';
import { SafeImage } from '@/components/SafeImage';

interface ProjectsManagerProps {
  projects: Project[];
}

function emptyProjectForm(nextOrder: number): ProjectFormInput {
  return {
    title: '',
    category: 'Residential',
    location: '',
    year: String(new Date().getFullYear()),
    description: '',
    imageUrl: '',
    published: true,
    sortOrder: nextOrder,
  };
}

export function ProjectsManager({ projects }: ProjectsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormInput>(() =>
    emptyProjectForm(projects.length + 1)
  );
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNewForm = () => {
    setEditingId(null);
    setForm(emptyProjectForm(projects.length + 1));
    setErrors({});
    setSubmitError(null);
    setFeedback(null);
    setIsFormOpen(true);
  };

  const openEditForm = (project: Project) => {
    setEditingId(project.id);
    setForm({
      title: project.title,
      category: project.category,
      location: project.location,
      year: project.year,
      description: project.description,
      imageUrl: project.imageUrl.startsWith('/images/') ? '' : project.imageUrl,
      published: project.published,
      sortOrder: project.sortOrder,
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
    const validation = validateProject(form);
    if (!validation.ok) {
      setErrors(validation.errors);
      setSubmitError('Please review the highlighted project fields.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      if (editingId) {
        await updateProject(editingId, form);
        setFeedback(`Updated "${form.title.trim()}" and its image in Firestore.`);
      } else {
        await createProject(form);
        setFeedback(`Added "${form.title.trim()}" and its image to Firestore.`);
      }
      closeForm();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? `Could not save project to Firestore: ${err.message}`
          : 'Could not save project to Firestore.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (project: Project) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await deleteProject(project.id);
      setConfirmDeleteId(null);
      setFeedback(`Removed "${project.title}" from Firestore.`);
    } catch {
      setSubmitError('Could not delete project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublished = async (project: Project) => {
    setSubmitError(null);
    try {
      await updateProject(project.id, {
        title: project.title,
        category: project.category,
        location: project.location,
        year: project.year,
        description: project.description,
        imageUrl: project.imageUrl,
        published: !project.published,
        sortOrder: project.sortOrder,
      });
      setFeedback(
        project.published
          ? `Hidden "${project.title}" from public site.`
          : `Published "${project.title}" to public site.`
      );
    } catch {
      setSubmitError('Could not update project visibility.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-zinc-950">
            Portfolio Projects ({projects.length})
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Every portfolio project and its uploaded photograph are stored directly in Firestore (`projects` collection) and rendered on the Overview and Portfolio pages.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Project</span>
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
              {editingId ? 'Edit Portfolio Project' : 'New Portfolio Project'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close project form"
              className="p-1.5 text-zinc-500 hover:text-zinc-950 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="p-title" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Project Title
              </label>
              <input
                id="p-title"
                type="text"
                maxLength={100}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Seamless Titanium Villa Living Space"
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.title && <p className="mt-1 text-xs text-red-700">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="p-category" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Category
              </label>
              <select
                id="p-category"
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value as ProjectCategory }))
                }
                className="w-full px-3.5 py-2 text-sm bg-white border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              >
                {PROJECT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && <p className="mt-1 text-xs text-red-700">{errors.category}</p>}
            </div>

            <div>
              <label htmlFor="p-location" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Location
              </label>
              <input
                id="p-location"
                type="text"
                maxLength={100}
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="e.g. Private Residence · Colombo"
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.location && <p className="mt-1 text-xs text-red-700">{errors.location}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="p-year" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Year
                </label>
                <input
                  id="p-year"
                  type="text"
                  maxLength={4}
                  value={form.year}
                  onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                  placeholder="2026"
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 tabular-nums focus:outline-none focus:border-zinc-950"
                />
                {errors.year && <p className="mt-1 text-xs text-red-700">{errors.year}</p>}
              </div>

              <div>
                <label htmlFor="p-order" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Order
                </label>
                <input
                  id="p-order"
                  type="number"
                  min={0}
                  max={10000}
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))
                  }
                  className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 tabular-nums focus:outline-none focus:border-zinc-950"
                />
                {errors.sortOrder && (
                  <p className="mt-1 text-xs text-red-700">{errors.sortOrder}</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="p-description" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Description
            </label>
            <textarea
              id="p-description"
              rows={3}
              maxLength={600}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Scope of work, materials, and structural highlights..."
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
                  Project Photograph (Stored in Firestore)
                </span>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Upload a project photo from your computer to save directly in this Firestore document, or enter an `https://` URL.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-emerald-800 text-white hover:bg-emerald-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isUploadingImage ? 'Encoding...' : 'Upload Project Photo to Firestore'}</span>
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
                    onClick={() => setForm((p) => ({ ...p, imageUrl: '' }))}
                    className="px-3 py-2 text-xs font-medium border border-zinc-300 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    Remove Image
                  </button>
                )}
              </div>

              <div>
                <label htmlFor="p-imageUrl" className="block text-[11px] font-medium text-zinc-600 mb-1">
                  Or External https:// Image URL
                </label>
                <input
                  id="p-imageUrl"
                  type="text"
                  value={form.imageUrl.startsWith('data:image/') ? '' : form.imageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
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
              <div className="aspect-[4/3] bg-zinc-100 border border-zinc-200 overflow-hidden">
                <SafeImage
                  src={form.imageUrl}
                  alt="Project photo preview"
                  fallbackTitle="No image in Firestore"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              id="p-published"
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
              className="w-4 h-4 accent-zinc-950"
            />
            <label htmlFor="p-published" className="text-sm text-zinc-800">
              Visible on public website portfolio
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting || isUploadingImage}
              className="px-4 py-2 text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Saving...' : editingId ? 'Save to Firestore' : 'Add to Firestore'}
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

      {projects.length === 0 ? (
        <div className="bg-white border border-zinc-200 p-8 text-center">
          <p className="text-sm text-zinc-600">
            No projects in Firestore yet. Add your first project or load starter content above.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-zinc-200 divide-y divide-zinc-200">
          {projects.map((project) => (
            <div
              key={project.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-24 h-18 shrink-0 bg-zinc-100 border border-zinc-200 overflow-hidden">
                  <SafeImage
                    src={project.imageUrl}
                    alt={project.title}
                    fallbackTitle="No image"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-semibold text-zinc-950 truncate">
                    {project.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                    {project.category} · {project.location} · {project.year} ·{' '}
                    {project.published ? 'Published' : 'Hidden'} ·{' '}
                    {project.imageUrl ? 'Image Saved in Firestore' : 'No Image Uploaded Yet'}
                  </p>
                  <p className="mt-1 text-xs text-zinc-600 line-clamp-2">
                    {project.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleTogglePublished(project)}
                  className="px-3 py-1.5 text-xs font-medium border border-zinc-200 text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  {project.published ? 'Hide' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => openEditForm(project)}
                  aria-label={`Edit ${project.title}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-200 text-zinc-800 hover:bg-zinc-50 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit / Upload Image</span>
                </button>

                {confirmDeleteId === project.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleDelete(project)}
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
                    onClick={() => setConfirmDeleteId(project.id)}
                    aria-label={`Delete ${project.title}`}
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
