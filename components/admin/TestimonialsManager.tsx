'use client';

import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  createTestimonial,
  deleteTestimonial,
  updateTestimonial,
} from '@/lib/firestore-service';
import type { Testimonial, TestimonialFormInput } from '@/lib/types';
import { validateTestimonial } from '@/lib/validation';

interface TestimonialsManagerProps {
  testimonials: Testimonial[];
}

function emptyTestimonialForm(nextOrder: number): TestimonialFormInput {
  return {
    clientName: '',
    clientRole: '',
    projectRef: '',
    quote: '',
    published: true,
    sortOrder: nextOrder,
  };
}

export function TestimonialsManager({ testimonials }: TestimonialsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<TestimonialFormInput>(() =>
    emptyTestimonialForm(testimonials.length + 1)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyTestimonialForm(testimonials.length + 1));
    setErrors({});
    setSubmitError(null);
    setFeedback(null);
    setIsFormOpen(true);
  };

  const openEdit = (item: Testimonial) => {
    setEditingId(item.id);
    setForm({
      clientName: item.clientName,
      clientRole: item.clientRole,
      projectRef: item.projectRef,
      quote: item.quote,
      published: item.published,
      sortOrder: item.sortOrder,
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateTestimonial(form);
    if (!validation.ok) {
      setErrors(validation.errors);
      setSubmitError('Please fix the highlighted review fields.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      if (editingId) {
        await updateTestimonial(editingId, form);
        setFeedback(`Updated review from "${form.clientName.trim()}".`);
      } else {
        await createTestimonial(form);
        setFeedback(`Added review from "${form.clientName.trim()}".`);
      }
      closeForm();
    } catch {
      setSubmitError('Could not save review to Firestore. Confirm admin permissions.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: Testimonial) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await deleteTestimonial(item.id);
      setConfirmDeleteId(null);
      setFeedback(`Removed review from "${item.clientName}".`);
    } catch {
      setSubmitError('Could not delete review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-zinc-950">
            Client Reviews ({testimonials.length})
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Manage client testimonials shown on the public website.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Review</span>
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
          className="bg-white border border-zinc-300 p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
            <h3 className="font-display text-base font-semibold text-zinc-950">
              {editingId ? 'Edit Client Review' : 'New Client Review'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close review form"
              className="p-1.5 text-zinc-500 hover:text-zinc-950 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rev-name" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Client Name
              </label>
              <input
                id="rev-name"
                type="text"
                maxLength={80}
                value={form.clientName}
                onChange={(e) => setForm((s) => ({ ...s, clientName: e.target.value }))}
                placeholder="e.g. David Reyes"
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.clientName && (
                <p className="mt-1 text-xs text-red-700">{errors.clientName}</p>
              )}
            </div>

            <div>
              <label htmlFor="rev-role" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Client Role / Company
              </label>
              <input
                id="rev-role"
                type="text"
                maxLength={100}
                value={form.clientRole}
                onChange={(e) => setForm((s) => ({ ...s, clientRole: e.target.value }))}
                placeholder="e.g. Homeowner or VP of Operations"
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.clientRole && (
                <p className="mt-1 text-xs text-red-700">{errors.clientRole}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-3">
              <label htmlFor="rev-project" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Project Reference
              </label>
              <input
                id="rev-project"
                type="text"
                maxLength={100}
                value={form.projectRef}
                onChange={(e) => setForm((s) => ({ ...s, projectRef: e.target.value }))}
                placeholder="e.g. Northline Headquarters · 164,000 sq ft"
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.projectRef && (
                <p className="mt-1 text-xs text-red-700">{errors.projectRef}</p>
              )}
            </div>

            <div>
              <label htmlFor="rev-order" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Order
              </label>
              <input
                id="rev-order"
                type="number"
                min={0}
                max={1000}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((s) => ({ ...s, sortOrder: Number(e.target.value) || 0 }))
                }
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 tabular-nums focus:outline-none focus:border-zinc-950"
              />
              {errors.sortOrder && (
                <p className="mt-1 text-xs text-red-700">{errors.sortOrder}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="rev-quote" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Client Quote
            </label>
            <textarea
              id="rev-quote"
              rows={3}
              maxLength={500}
              value={form.quote}
              onChange={(e) => setForm((s) => ({ ...s, quote: e.target.value }))}
              placeholder="Write the client's feedback (10–500 characters)..."
              className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
            />
            {errors.quote && <p className="mt-1 text-xs text-red-700">{errors.quote}</p>}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="rev-published"
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm((s) => ({ ...s, published: e.target.checked }))}
              className="w-4 h-4 accent-zinc-950"
            />
            <label htmlFor="rev-published" className="text-sm text-zinc-800">
              Show on public website
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Add Review'}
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

      {testimonials.length === 0 ? (
        <div className="bg-white border border-zinc-200 p-8 text-center">
          <p className="text-sm text-zinc-600">No client reviews saved in Firestore yet.</p>
        </div>
      ) : (
        <div className="bg-white border border-zinc-200 divide-y divide-zinc-200">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <h3 className="font-display text-sm font-semibold text-zinc-950">
                  {item.clientName} · <span className="font-normal text-zinc-600">{item.clientRole}</span>
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                  Order {item.sortOrder} · {item.published ? 'Visible' : 'Hidden'} · {item.projectRef}
                </p>
                <p className="mt-1.5 text-xs text-zinc-700">“{item.quote}”</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  aria-label={`Edit review from ${item.clientName}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-200 text-zinc-800 hover:bg-zinc-50 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>

                {confirmDeleteId === item.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleDelete(item)}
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
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label={`Delete review from ${item.clientName}`}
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
