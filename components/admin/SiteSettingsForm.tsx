'use client';

import { useState } from 'react';
import { Check, Save } from 'lucide-react';
import { saveSiteSettings } from '@/lib/firestore-service';
import { LOCAL_IMAGE_PRESETS, type SiteSettings } from '@/lib/types';
import { validateSiteSettings } from '@/lib/validation';
import { SafeImage } from '@/components/SafeImage';

interface SiteSettingsFormProps {
  initialSettings: SiteSettings;
}

export function SiteSettingsForm({ initialSettings }: SiteSettingsFormProps) {
  const [form, setForm] = useState<SiteSettings>(initialSettings);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateSiteSettings(form);
    if (!validation.ok) {
      setErrors(validation.errors);
      setSubmitError('Please fix the highlighted fields before saving.');
      return;
    }

    setIsSaving(true);
    setSubmitError(null);
    setStatusMessage(null);
    try {
      await saveSiteSettings(form);
      setStatusMessage('Site and contact settings saved to Firestore.');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? 'Could not save settings. Check that your admin account email is verified.'
          : 'Could not save settings.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-display text-lg font-semibold text-zinc-950">
            Contact & WhatsApp Details
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Changes update the phone links, WhatsApp buttons, and contact section live for visitors.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="s-businessName" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Business Name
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
            <label htmlFor="s-ownerName" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Owner Name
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

          <div>
            <label htmlFor="s-phoneNumber" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Phone Number (Voice Calls)
            </label>
            <input
              id="s-phoneNumber"
              type="tel"
              maxLength={30}
              value={form.phoneNumber}
              onChange={(e) => updateField('phoneNumber', e.target.value)}
              placeholder="+1 (512) 555-0194"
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
              placeholder="+15125550194"
              className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 tabular-nums focus:outline-none focus:border-zinc-950"
            />
            {errors.whatsappNumber && (
              <p className="mt-1 text-xs text-red-700">{errors.whatsappNumber}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="s-whatsappMessage" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Default WhatsApp Message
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
              Public Email (Optional)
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
            <label htmlFor="s-serviceArea" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Service Area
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

          <div>
            <label htmlFor="s-address" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Office / Yard Address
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
        </div>
      </div>

      <div className="bg-white border border-zinc-200 p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-display text-lg font-semibold text-zinc-950">
            Hero & About Copy
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Edit the main homepage introduction and hero photograph.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="s-heroHeadline" className="block text-xs font-medium text-zinc-700 mb-1.5">
              Hero Headline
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

          <div>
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

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-7 space-y-2">
              <label htmlFor="s-heroImageUrl" className="block text-xs font-medium text-zinc-700">
                Hero Image URL (https:// or /images/...)
              </label>
              <input
                id="s-heroImageUrl"
                type="text"
                maxLength={500}
                value={form.heroImageUrl}
                onChange={(e) => updateField('heroImageUrl', e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
              />
              {errors.heroImageUrl && (
                <p className="text-xs text-red-700">{errors.heroImageUrl}</p>
              )}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {LOCAL_IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => updateField('heroImageUrl', preset.url)}
                    className="px-2.5 py-1 text-xs border border-zinc-200 text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="aspect-[16/9] bg-zinc-100 border border-zinc-200 overflow-hidden">
                <SafeImage
                  src={form.heroImageUrl}
                  alt="Hero preview"
                  fallbackTitle="Hero preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="s-aboutHeadline" className="block text-xs font-medium text-zinc-700 mb-1.5">
              About Section Headline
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
            <label htmlFor="s-aboutDescription" className="block text-xs font-medium text-zinc-700 mb-1.5">
              About Description
            </label>
            <textarea
              id="s-aboutDescription"
              rows={4}
              maxLength={1200}
              value={form.aboutDescription}
              onChange={(e) => updateField('aboutDescription', e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-zinc-300 text-zinc-950 focus:outline-none focus:border-zinc-950"
            />
            {errors.aboutDescription && (
              <p className="mt-1 text-xs text-red-700">{errors.aboutDescription}</p>
            )}
          </div>
        </div>
      </div>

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
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{isSaving ? 'Saving...' : 'Save Site Settings'}</span>
        </button>
      </div>
    </form>
  );
}
