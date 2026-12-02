'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  sendEmailVerification,
  signOut,
  type User,
} from 'firebase/auth';
import { Database, ExternalLink, LogOut } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '@/lib/defaults';
import { auth } from '@/lib/firebase';
import {
  seedDefaultSiteContent,
  subscribeAdminFaqs,
  subscribeAdminProjects,
  subscribeAdminServices,
  subscribeAdminTestimonials,
  subscribeSiteSettings,
} from '@/lib/firestore-service';
import type { FaqItem, Project, ServiceItem, SiteSettings, Testimonial } from '@/lib/types';
import { SiteSettingsForm } from './SiteSettingsForm';
import { ProjectsManager } from './ProjectsManager';
import { ServicesManager } from './ServicesManager';
import { TestimonialsManager } from './TestimonialsManager';
import { FaqsManager } from './FaqsManager';

interface AdminDashboardProps {
  user: User;
}

type AdminTab = 'projects' | 'settings' | 'services' | 'reviews' | 'faqs';

export function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [hasStoredSettings, setHasStoredSettings] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [isSeeding, setIsSeeding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsubSettings = subscribeSiteSettings(
      (live) => {
        if (live) {
          setSettings(live);
          setHasStoredSettings(true);
        } else {
          setHasStoredSettings(false);
        }
      },
      () => {
        setErrorMsg('Unable to read site settings from Firestore.');
      }
    );

    const unsubProjects = subscribeAdminProjects(
      (liveProjects) => {
        setProjects(liveProjects);
      },
      () => {
        setErrorMsg(
          'Firestore denied admin list access. Ensure you are signed in with the verified admin account.'
        );
      }
    );

    const unsubServices = subscribeAdminServices(
      (liveServices) => {
        setServices(liveServices);
      },
      () => {
        setErrorMsg(
          'Firestore denied service list access. Ensure you are signed in with the verified admin account.'
        );
      }
    );

    const unsubTestimonials = subscribeAdminTestimonials(
      (liveTestimonials) => {
        setTestimonials(liveTestimonials);
      },
      () => {
        setErrorMsg(
          'Firestore denied client review list access. Ensure you are signed in with the verified admin account.'
        );
      }
    );

    const unsubFaqs = subscribeAdminFaqs(
      (liveFaqs) => {
        setFaqs(liveFaqs);
      },
      () => {
        setErrorMsg(
          'Firestore denied FAQ list access. Ensure you are signed in with the verified admin account.'
        );
      }
    );

    return () => {
      unsubSettings();
      unsubProjects();
      unsubServices();
      unsubTestimonials();
      unsubFaqs();
    };
  }, [user.uid]);

  const handleSeed = async () => {
    setIsSeeding(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      await seedDefaultSiteContent();
      setNotice('Starter site settings, projects, services, reviews, and FAQs saved to Firestore.');
    } catch {
      setErrorMsg(
        'Could not initialize Firestore content. Verify that your account email is verified and authorized.'
      );
    } finally {
      setIsSeeding(false);
    }
  };

  const handleSendVerification = async () => {
    setErrorMsg(null);
    try {
      await sendEmailVerification(user);
      setNotice('Verification email sent. Check your inbox, verify, then sign back in.');
    } catch {
      setErrorMsg('Could not send verification email right now. Please try again shortly.');
    }
  };

  const isEmptyFirestore =
    !hasStoredSettings &&
    projects.length === 0 &&
    services.length === 0 &&
    testimonials.length === 0 &&
    faqs.length === 0;

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#111310]">
      <header className="bg-white border-b border-[#111310]/12 text-[#111310] sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <p className="font-display text-base font-bold tracking-tight text-[#111310] whitespace-nowrap shrink-0">
            {settings.businessName} Admin
          </p>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#111310]/20 text-xs font-semibold text-[#111310] hover:bg-[#f8f7f4] transition-colors whitespace-nowrap"
            >
              <span>View Site</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#111310] text-white text-xs font-semibold hover:bg-[#232721] transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#111310]/12 pb-5">
          <div>
            <h1 className="bc-display text-2xl sm:text-3xl text-[#111310]">
              {settings.businessName}
            </h1>
            <p className="mt-1 text-xs text-[#52564e]">
              Signed in as {user.email}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Admin sections"
            className="inline-flex flex-wrap items-center gap-1 bg-[#efede6] rounded-lg p-1"
          >
            {(
              [
                ['projects', 'Projects'],
                ['settings', 'Site & Contact'],
                ['services', 'Services'],
                ['reviews', 'Reviews'],
                ['faqs', 'FAQs'],
              ] as const
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={activeTab === tabId}
                onClick={() => setActiveTab(tabId)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tabId
                    ? 'bg-white text-[#111310] shadow-xs'
                    : 'text-[#52564e] hover:text-[#111310]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {!user.emailVerified && (
          <div className="bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-amber-900">
              Your email address is not verified yet. Firestore security rules require a verified admin email to save changes.
            </p>
            <button
              type="button"
              onClick={handleSendVerification}
              className="px-3 py-1.5 text-xs font-medium bg-amber-900 text-white hover:bg-amber-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Send Verification Email
            </button>
          </div>
        )}

        {isEmptyFirestore && (
          <div className="bg-white border border-zinc-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-zinc-950">
                Initialize Firestore with starter content
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">
                Populate your database with default contact details, gallery projects, services, client reviews, and FAQs so you can edit or delete them right away.
              </p>
            </div>
            <button
              type="button"
              disabled={isSeeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isSeeding ? 'Initializing...' : 'Load Starter Content'}</span>
            </button>
          </div>
        )}

        {notice && (
          <p role="status" className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
            {notice}
          </p>
        )}

        {errorMsg && (
          <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5">
            {errorMsg}
          </p>
        )}

        {activeTab === 'projects' && <ProjectsManager projects={projects} />}
        {activeTab === 'settings' && (
          <SiteSettingsForm
            key={hasStoredSettings ? 'live-settings' : 'default-settings'}
            initialSettings={settings}
          />
        )}
        {activeTab === 'services' && <ServicesManager services={services} />}
        {activeTab === 'reviews' && <TestimonialsManager testimonials={testimonials} />}
        {activeTab === 'faqs' && <FaqsManager faqs={faqs} />}
      </main>
    </div>
  );
}
