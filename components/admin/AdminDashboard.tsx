'use client';

import { useEffect, useRef, useState } from 'react';
import {
  sendEmailVerification,
  signOut,
  type User,
} from 'firebase/auth';
import { Database, LogOut } from 'lucide-react';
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

type AdminTab =
  | 'overview'
  | 'collections'
  | 'portfolio'
  | 'consultation'
  | 'reviews_faqs';

const ADMIN_TABS: Array<{ id: AdminTab; label: string; description: string }> = [
  {
    id: 'overview',
    label: '1. Overview & Cross Section',
    description: 'Edit Hero headline, slideshow images, and the 3-subsection Cross Section.',
  },
  {
    id: 'collections',
    label: '2. Collections (Services)',
    description: 'Edit the Collections heading and manage all Flooring & Construction systems.',
  },
  {
    id: 'portfolio',
    label: '3. Portfolio (Projects)',
    description: 'Edit the Portfolio heading and manage all curated project installations.',
  },
  {
    id: 'consultation',
    label: '4. Consultation & Contact',
    description: 'Edit WhatsApp/phone links, consultation section copy, and studio details.',
  },
  {
    id: 'reviews_faqs',
    label: '5. Reviews & FAQs',
    description: 'Manage client testimonials and frequently asked questions in Firestore.',
  },
];

export function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [hasStoredSettings, setHasStoredSettings] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [servicesLoaded, setServicesLoaded] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [isSeeding, setIsSeeding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const autoSeededRef = useRef(false);

  useEffect(() => {
    const unsubSettings = subscribeSiteSettings(
      (live) => {
        setSettingsLoaded(true);
        if (live) {
          setSettings(live);
          setHasStoredSettings(true);
        } else {
          setHasStoredSettings(false);
        }
      },
      () => {
        setSettingsLoaded(true);
        setErrorMsg('Unable to read site settings from Firestore.');
      }
    );

    const unsubProjects = subscribeAdminProjects(
      (liveProjects) => {
        setProjectsLoaded(true);
        setProjects(liveProjects);
      },
      () => {
        setProjectsLoaded(true);
        setErrorMsg(
          'Firestore denied admin list access. Ensure you are signed in with the verified admin account.'
        );
      }
    );

    const unsubServices = subscribeAdminServices(
      (liveServices) => {
        setServicesLoaded(true);
        setServices(liveServices);
      },
      () => {
        setServicesLoaded(true);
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
      setNotice(
        'All Overview, Cross Section, Collections, Portfolio, and Consultation content synced to Firestore.'
      );
    } catch {
      setErrorMsg(
        'Could not sync starter content to Firestore. Verify that your admin account email is verified.'
      );
    } finally {
      setIsSeeding(false);
    }
  };

  // Automatically initialize Firestore if completely empty when verified admin opens dashboard
  useEffect(() => {
    if (
      user.emailVerified &&
      settingsLoaded &&
      projectsLoaded &&
      servicesLoaded &&
      !hasStoredSettings &&
      projects.length === 0 &&
      services.length === 0 &&
      !autoSeededRef.current
    ) {
      autoSeededRef.current = true;
      void handleSeed();
    }
  }, [
    user.emailVerified,
    settingsLoaded,
    projectsLoaded,
    servicesLoaded,
    hasStoredSettings,
    projects.length,
    services.length,
  ]);

  const handleSendVerification = async () => {
    setErrorMsg(null);
    try {
      await sendEmailVerification(user);
      setNotice('Verification email sent. Check your inbox, verify, then sign back in.');
    } catch {
      setErrorMsg('Could not send verification email right now. Please try again shortly.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#111310]">
      <header className="bg-white border-b border-[#111310]/12 text-[#111310] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <p className="font-display text-base font-bold tracking-tight text-[#111310] whitespace-nowrap">
              {settings.businessName} · Firestore Content Studio
            </p>
            <span className="hidden md:inline-block text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5">
              Admin → Firestore → Live Site
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={isSeeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#111310]/20 text-xs font-medium text-[#111310] hover:bg-[#f8f7f4] disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isSeeding ? 'Syncing...' : 'Sync Starter Content to Firestore'}</span>
            </button>

            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#111310] text-white text-xs font-semibold hover:bg-[#232721] transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-6">
        {/* Top Admin Overview & Status Bar */}
        <div className="bg-white border border-zinc-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="bc-display text-2xl sm:text-3xl text-[#111310]">
                Page &amp; Section Content Manager
              </h1>
              <p className="mt-1 text-xs text-[#52564e]">
                Signed in as {user.email} · Firestore Status:{' '}
                <span className="font-medium text-emerald-800">
                  {hasStoredSettings ? 'Settings Synced' : 'Pending Sync'} ·{' '}
                  {services.length} Collections · {projects.length} Portfolio Projects
                </span>
              </p>
            </div>
          </div>

          {/* Organized Page-by-Page Tab Navigation */}
          <div
            role="tablist"
            aria-label="Site Pages and Sections"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-2"
          >
            {ADMIN_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`text-left p-3.5 border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-zinc-950 text-white border-zinc-950'
                      : 'bg-zinc-50 text-zinc-900 border-zinc-200 hover:bg-zinc-100'
                  }`}
                >
                  <span className="block text-xs font-semibold">{tab.label}</span>
                  <span
                    className={`mt-1 block text-[11px] leading-snug ${
                      isActive ? 'text-zinc-300' : 'text-zinc-500'
                    }`}
                  >
                    {tab.description}
                  </span>
                </button>
              );
            })}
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

        {/* TAB 1: OVERVIEW & CROSS SECTION */}
        {activeTab === 'overview' && (
          <SiteSettingsForm
            key={`overview-${hasStoredSettings ? 'live' : 'default'}-${settings.heroHeadline}`}
            initialSettings={settings}
            sectionGroup="overview"
          />
        )}

        {/* TAB 2: COLLECTIONS PAGE & SERVICES */}
        {activeTab === 'collections' && (
          <div className="space-y-8">
            <SiteSettingsForm
              key={`collections-heading-${hasStoredSettings ? 'live' : 'default'}-${settings.collectionsHeadline}`}
              initialSettings={settings}
              sectionGroup="collections_heading"
            />
            <ServicesManager services={services} />
          </div>
        )}

        {/* TAB 3: PORTFOLIO PAGE & PROJECTS */}
        {activeTab === 'portfolio' && (
          <div className="space-y-8">
            <SiteSettingsForm
              key={`portfolio-heading-${hasStoredSettings ? 'live' : 'default'}-${settings.portfolioHeadline}`}
              initialSettings={settings}
              sectionGroup="portfolio_heading"
            />
            <ProjectsManager projects={projects} />
          </div>
        )}

        {/* TAB 4: CONSULTATION SECTION, PAGE & CONTACT LINKS */}
        {activeTab === 'consultation' && (
          <SiteSettingsForm
            key={`consultation-${hasStoredSettings ? 'live' : 'default'}-${settings.phoneNumber}-${settings.whatsappNumber}`}
            initialSettings={settings}
            sectionGroup="consultation"
          />
        )}

        {/* TAB 5: REVIEWS & FAQS */}
        {activeTab === 'reviews_faqs' && (
          <div className="space-y-10">
            <TestimonialsManager testimonials={testimonials} />
            <FaqsManager faqs={faqs} />
          </div>
        )}
      </main>
    </div>
  );
}
