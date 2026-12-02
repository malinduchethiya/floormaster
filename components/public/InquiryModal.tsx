'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Check, MessageCircle, Phone, X } from 'lucide-react';
import { PROJECT_CATEGORIES, type SiteSettings } from '@/lib/types';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  composeInquiryMessage,
} from '@/lib/validation';

interface InquiryModalProps {
  open: boolean;
  initialProjectType?: string;
  initialDetails?: string;
  settings: SiteSettings;
  onClose: () => void;
}

const AREA_RANGES = [
  'Under 1,000 sq ft',
  '1,000 – 3,000 sq ft',
  '3,000 – 10,000 sq ft',
  '10,000+ sq ft',
  'Need site measurement',
];
const SUBFLOOR_STATUS = [
  'New concrete / screed slab',
  'Existing tile / terrazzo / floor to renovate',
  'Need full screed + waterproofing',
];
const VISIT_WINDOWS = [
  'Morning (8:00 AM – 11:30 AM)',
  'Midday (11:30 AM – 2:30 PM)',
  'Afternoon (2:30 PM – 5:30 PM)',
];

export function InquiryModal({
  open,
  initialProjectType,
  initialDetails,
  settings,
  onClose,
}: InquiryModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState(initialProjectType || 'Titanium Flooring');
  const [areaRange, setAreaRange] = useState(AREA_RANGES[1]);
  const [subfloorStatus, setSubfloorStatus] = useState(SUBFLOOR_STATUS[0]);
  const [visitWindow, setVisitWindow] = useState(VISIT_WINDOWS[0]);
  const [details, setDetails] = useState(initialDetails || '');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const telHref = buildTelUrl(settings.phoneNumber);
  const composedDetails = [
    details.trim(),
    `Subfloor: ${subfloorStatus}.`,
    `Preferred callback/site visit: ${visitWindow}.`,
  ]
    .filter(Boolean)
    .join(' ');
  const composedText = composeInquiryMessage(
    settings.whatsappDefaultMessage,
    name,
    phone,
    `${projectType} (${areaRange})`,
    composedDetails
  );
  const composedWhatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    composedText
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !details.trim()) {
      setError('Please enter your name and brief project details.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 grid place-items-center p-4 sm:p-6 bg-[#0F2C59]/75 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="relative w-[min(640px,100%)] max-h-[90vh] overflow-y-auto rounded-3xl bg-white text-[#0F2C59] p-6 sm:p-9 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close dialog"
          className="absolute top-6 right-6 grid w-10 h-10 rounded-full place-items-center bg-[#EFF6FF] text-[#0F2C59] hover:bg-[#1E6F43] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <div className="grid w-14 h-14 rounded-full mx-auto mb-4 place-items-center bg-[#1E6F43] text-white">
              <Check className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 id="modal-title" className="bc-display text-3xl sm:text-4xl text-[#0F2C59] font-normal">
              Consultation Note Prepared
            </h2>
            <p className="mt-2.5 text-base text-[#475569] max-w-md mx-auto leading-relaxed font-normal">
              Your project summary is ready. Send it directly to our Sri Lankan concierge on WhatsApp or call us to schedule a site visit.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href={composedWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-white" aria-hidden="true" />
                <span>Send on WhatsApp</span>
              </a>
              <a
                href={telHref}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0F2C59] text-white text-sm font-normal tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#68D391]" aria-hidden="true" />
                <span>Call {settings.phoneNumber}</span>
              </a>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-xs sm:text-sm tracking-[0.14em] uppercase text-[#1E6F43] mb-1 font-normal">
              Floor Master · Private Consultation
            </p>
            <h2 id="modal-title" className="bc-display text-3xl sm:text-4xl mb-2 pr-10 text-[#0F2C59] font-normal">
              Request a site assessment or quote.
            </h2>
            <p className="text-base text-[#475569] mb-5 font-normal">
              Connect immediately via WhatsApp or telephone, or share your project details below.
            </p>

            <div className="mb-6 flex flex-wrap gap-2.5">
              <a
                href={buildWhatsAppUrl(
                  settings.whatsappNumber,
                  settings.whatsappDefaultMessage
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1E6F43] text-white text-xs sm:text-sm font-normal hover:bg-[#165834] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-white" aria-hidden="true" />
                <span>Direct WhatsApp</span>
              </a>
              <a
                href={telHref}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0F2C59] text-white text-xs sm:text-sm font-normal hover:bg-[#163D7A] transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#68D391]" aria-hidden="true" />
                <span>Call {settings.phoneNumber}</span>
              </a>
            </div>

            <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="modal-name" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                  Full Name *
                </label>
                <input
                  id="modal-name"
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Your name"
                  className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3 text-sm text-[#0F2C59] placeholder:text-[#475569] focus:bg-[#E0EEFF] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="modal-phone" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                  Phone / WhatsApp
                </label>
                <input
                  id="modal-phone"
                  type="tel"
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 077 123 4567"
                  className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3 text-sm text-[#0F2C59] placeholder:text-[#475569] focus:bg-[#E0EEFF] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="modal-type" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                  Surface Collection
                </label>
                <select
                  id="modal-type"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3 text-sm text-[#0F2C59] focus:bg-[#E0EEFF] focus:outline-none"
                >
                  {initialProjectType &&
                    !PROJECT_CATEGORIES.includes(initialProjectType as never) && (
                      <option value={initialProjectType}>{initialProjectType}</option>
                    )}
                  {PROJECT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="modal-area" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                  Approximate Floor Area
                </label>
                <select
                  id="modal-area"
                  value={areaRange}
                  onChange={(e) => setAreaRange(e.target.value)}
                  className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3 text-sm text-[#0F2C59] focus:bg-[#E0EEFF] focus:outline-none"
                >
                  {AREA_RANGES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="modal-subfloor" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                  Current Subfloor Condition
                </label>
                <select
                  id="modal-subfloor"
                  value={subfloorStatus}
                  onChange={(e) => setSubfloorStatus(e.target.value)}
                  className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3 text-sm text-[#0F2C59] focus:bg-[#E0EEFF] focus:outline-none"
                >
                  {SUBFLOOR_STATUS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="modal-visit" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                  Preferred Call / Site Visit
                </label>
                <select
                  id="modal-visit"
                  value={visitWindow}
                  onChange={(e) => setVisitWindow(e.target.value)}
                  className="w-full rounded-xl bg-[#EFF6FF] px-4 py-3 text-sm text-[#0F2C59] focus:bg-[#E0EEFF] focus:outline-none"
                >
                  {VISIT_WINDOWS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <label htmlFor="modal-details" className="text-xs sm:text-sm text-[#0F2C59] font-normal">
                  Site Location &amp; Project Notes *
                </label>
                <textarea
                  id="modal-details"
                  required
                  maxLength={400}
                  value={details}
                  onChange={(e) => {
                    setDetails(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Site location in Sri Lanka, approximate square footage, desired timeline..."
                  className="w-full min-h-[96px] resize-y rounded-2xl bg-[#EFF6FF] px-4 py-3 text-sm text-[#0F2C59] placeholder:text-[#475569] focus:bg-[#E0EEFF] focus:outline-none"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="sm:col-span-2 text-xs text-red-600"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="sm:col-span-2 mt-2 inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#1E6F43] hover:bg-[#165834] text-white text-sm font-normal tracking-[0.03em] transition-colors cursor-pointer"
              >
                <span>Prepare WhatsApp Consultation Note</span>
                <ArrowRight className="w-4 h-4 text-white" aria-hidden="true" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
