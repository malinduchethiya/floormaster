'use client';

import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  createService,
  deleteService,
  updateService,
} from '@/lib/firestore-service';
import type { ServiceFormInput, ServiceItem } from '@/lib/types';
import { validateService } from '@/lib/validation';

interface ServicesManagerProps {
  services: ServiceItem[];
}

function emptyServiceForm(nextOrder: number): ServiceFormInput {
  return {
    title: '',
    description: '',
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
      description: service.description,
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateService(form);
    if (!validation.ok) {
      setErrors(validation.errors);
      setSubmitError('Please fix the highlighted service fields.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      if (editingId) {
        await updateService(editingId, form);
        setFeedback(`Updated "${form.title.trim()}".`);
      } else {
        await createService(form);
        setFeedback(`Added "${form.title.trim()}".`);
      }
      closeForm();
    } catch {
      setSubmitError('Could not save service to Firestore. Confirm admin permissions.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (service: ServiceItem) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await deleteService(service.id);
      setConfirmDeleteId(null);
      setFeedback(`Removed "${service.title}".`);
    } catch {
      setSubmitError('Could not delete service.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-zinc-950">
            Construction Services ({services.length})
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Manage the numbered list of services displayed on your homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Service</span>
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
              {editingId ? 'Edit Service' : 'New Service'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close service form"
              className="p-1.5 text-zinc-500 hover:text-zinc-950 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-3">
              <label htmlFor="svc-title" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Service Title
              </label>
              <input
                id="svc-title"
                type="text"
                maxLength={100}
                value={form.title}
                onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
                placeholder="e.g. Foundation & Concrete Works"
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.title && <p className="mt-1 text-xs text-red-700">{errors.title}</p>}
            </div>

            <div>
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
          </div>

          <div>
            <label htmlFor="svc-description" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Description
            </label>
            <textarea
              id="svc-description"
              rows={3}
              maxLength={400}
              value={form.description}
              onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
              placeholder="Concise summary of this service..."
              className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-700">{errors.description}</p>
            )}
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
              Show on public website
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Add Service'}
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
          <p className="text-sm text-zinc-600">No services saved in Firestore yet.</p>
        </div>
      ) : (
        <div className="bg-white border border-zinc-200 divide-y divide-zinc-200">
          {services.map((service) => (
            <div
              key={service.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <h3 className="font-display text-sm font-semibold text-zinc-950">
                  {service.title}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                  Order {service.sortOrder} · {service.active ? 'Visible' : 'Hidden'}
                </p>
                <p className="mt-1 text-xs text-zinc-600">{service.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(service)}
                  aria-label={`Edit ${service.title}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-200 text-zinc-800 hover:bg-zinc-50 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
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
