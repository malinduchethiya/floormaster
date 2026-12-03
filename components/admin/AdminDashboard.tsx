'use client';

import { useEffect, useRef, useState } from 'react';
import {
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
  subscribeSiteImages,
  subscribeSiteSettings,
} from '@/lib/firestore-service';
import type {
  FaqItem,
  Project,
  ServiceItem,
  SiteImageItem,
  SiteSettings,
  Testimonial,
} from '@/lib/types';
import { SiteSettingsForm } from './SiteSettingsForm';
import { ProjectsManager } from './ProjectsManager';
import { ServicesManager } from './ServicesManager';
import { TestimonialsManager } from './TestimonialsManager';
import { FaqsManager } from './FaqsManager';
import { SiteImagesManager } from './SiteImagesManager';

interface AdminDashboardProps {
  user: User;
}

type AdminTab =
  | 'images'
  | 'overview'
  | 'collections'
  | 'portfolio'
  | 'consultation'
  | 'reviews_faqs';

const ADMIN_TABS: Array<{ id: AdminTab; label: string; description: string }> = [
  {
    id: 'images',
    label: '1. Images Collection (siteImages)',
    description: 'Dedicated Firestore collection to upload and manage images for all sections.',
  },
  {
    id: 'overview',
    label: '2. Overview & Cross Section',
    description: 'Edit Hero headline, slideshow images, and the 3-subsection Cross Section.',
  },
  {
    id: 'collections',
    label: '3. Collections (Services)',
    description: 'Edit the Collections heading and manage all Flooring & Construction systems.',
  },
  {
    id: 'portfolio',
    label: '4. Portfolio (Projects)',
    description: 'Edit the Portfolio heading and manage all curated project installations.',
  },
  {
    id: 'consultation',
    label: '5. Consultation & Contact',
    description: 'Edit WhatsApp/phone links, consultation section copy, and studio details.',
  },
  {
    id: 'reviews_faqs',
    label: '6. Reviews & FAQs',
    description: 'Manage client testimonials and frequently asked questions in Firestore.',
  },
];

export function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('images');
  const [rawSettings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [hasStoredSettings, setHasStoredSettings] = useState(false);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [servicesLoaded, setServicesLoaded] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [siteImages, setSiteImages] = useState<SiteImageItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [isSeeding, setIsSeeding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const autoSeededRef = useRef(false);

  const heroFromSiteImages = siteImages
    .filter((img) => img.section === 'hero' && Boolean(img.imageUrl))
    .map((img) => img.imageUrl);

  const heroImageUrls =
    heroFromSiteImages.length > 0 ? heroFromSiteImages : rawSettings.heroImageUrls;

  const findSlotImg = (id: string, fallback: string) => {
    const match = siteImages.find((img) => img.id === id || img.slotKey === id);
    return match && match.imageUrl ? match.imageUrl : fallback;
  };

  const settings: SiteSettings = {
    ...rawSettings,
    heroImageUrls,
    heroImageUrl: heroImageUrls[0] ?? rawSettings.heroImageUrl,
    crossSub1ImageUrl: findSlotImg('cross-sub-1', rawSettings.crossSub1ImageUrl),
    crossSub2ImageUrl: findSlotImg('cross-sub-2', rawSettings.crossSub2ImageUrl),
    crossSub3ImageUrl: findSlotImg('cross-sub-3', rawSettings.crossSub3ImageUrl),
    consultationImageUrl: findSlotImg(
      'consultation-feature',
      rawSettings.consultationImageUrl
    ),
  };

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
          'Firestore denied admin list access. Ensure you are signed in with the admin email account.'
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
          'Firestore denied service list access. Ensure you are signed in with the admin email account.'
        );
      }
    );

    const unsubSiteImages = subscribeSiteImages(
      (liveImages) => {
        setImagesLoaded(true);
        setSiteImages(liveImages);
      },
      () => {
        setImagesLoaded(true);
      }
    );

    const unsubTestimonials = subscribeAdminTestimonials(
      (liveTestimonials) => {
        setTestimonials(liveTestimonials);
      },
      () => {
        setErrorMsg(
          'Firestore denied client review list access. Ensure you are signed in with the admin email account.'
        );
      }
    );

    const unsubFaqs = subscribeAdminFaqs(
      (liveFaqs) => {
        setFaqs(liveFaqs);
      },
      () => {
        setErrorMsg(
          'Firestore denied FAQ list access. Ensure you are signed in with the admin email account.'
        );
      }
    );

    return () => {
      unsubSettings();
      unsubProjects();
      unsubServices();
      unsubSiteImages();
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
        'Created and synced all Firestore collections: siteImages, siteSettings, services, projects, testimonials, and faqs.'
      );
    } catch {
      setErrorMsg(
        'Could not sync starter content to Firestore. Check your admin account permissions.'
      );
    } finally {
      setIsSeeding(false);
    }
  };

  // Automatically initialize Firestore (including siteImages collection) if missing
  useEffect(() => {
    if (
      settingsLoaded &&
      projectsLoaded &&
      servicesLoaded &&
      imagesLoaded &&
      (!hasStoredSettings || siteImages.length === 0) &&
      !autoSeededRef.current
    ) {
      autoSeededRef.current = true;
      void handleSeed();
    }
  }, [
    settingsLoaded,
    projectsLoaded,
    servicesLoaded,
    imagesLoaded,
    hasStoredSettings,
    siteImages.length,
  ]);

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
              <span>{isSeeding ? 'Syncing...' : 'Initialize All Firestore Collections'}</span>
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
                Signed in as {user.email} · Firestore Collections:{' '}
                <span className="font-medium text-emerald-800">
                  siteImages ({siteImages.length}) · siteSettings ({hasStoredSettings ? '1' : '0'}) ·{' '}
                  services ({services.length}) · projects ({projects.length})
                </span>
              </p>
            </div>
          </div>

          {/* Organized Page-by-Page Tab Navigation */}
          <div
            role="tablist"
            aria-label="Site Pages and Sections"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 pt-2"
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

        {notice && (
          <p role="status" className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
            {notice}
          </p>
        )}

        {errorMsg && (
          <div role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 p-4 space-y-2">
            <p className="font-semibold">{errorMsg}</p>
            <p className="text-red-700">
              If your <code className="font-mono">(default)</code> database in Firebase Console (<code className="font-mono">construction1-86284</code> → Firestore Database → <code className="font-mono">(default)</code> → Rules) still has default rules blocking writes, copy the rules from <code className="font-mono">/firestore.rules</code> or click below to copy and publish them in Firebase Console:
            </p>
            <button
              type="button"
              onClick={() => {
                const rulesText = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null && (
        request.auth.token.email == 'merlinfiverr0@gmail.com' ||
        request.auth.token.email == 'info@floormasterlanka.com' ||
        request.auth.uid == '2dpE6sZJcsNTWhFoqgMYjtdzJPE2'
      );
    }
    match /siteSettings/{settingId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /siteImages/{imageId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /services/{serviceId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /projects/{projectId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /testimonials/{testimonialId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /faqs/{faqId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /admins/{adminId} {
      allow read, write: if isAdmin();
    }
  }
}`;
                void navigator.clipboard.writeText(rulesText);
                setNotice('Copied Firestore rules for (default) to clipboard! Paste and click Publish in Firebase Console → Firestore Database → (default) → Rules.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-800 text-white text-xs font-semibold hover:bg-red-900 cursor-pointer"
            >
              Copy Firestore Rules for (default) Database
            </button>
          </div>
        )}

        {/* TAB 1: DEDICATED FIRESTORE IMAGES COLLECTION (siteImages) */}
        {activeTab === 'images' && (
          <SiteImagesManager
            settings={settings}
            services={services}
            projects={projects}
            siteImages={siteImages}
          />
        )}

        {/* TAB 2: OVERVIEW & CROSS SECTION */}
        {activeTab === 'overview' && (
          <SiteSettingsForm
            key={`overview-${hasStoredSettings ? 'live' : 'default'}-${settings.heroHeadline}`}
            initialSettings={settings}
            sectionGroup="overview"
          />
        )}

        {/* TAB 3: COLLECTIONS PAGE & SERVICES */}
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

        {/* TAB 4: PORTFOLIO PAGE & PROJECTS */}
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

        {/* TAB 5: CONSULTATION SECTION, PAGE & CONTACT LINKS */}
        {activeTab === 'consultation' && (
          <SiteSettingsForm
            key={`consultation-${hasStoredSettings ? 'live' : 'default'}-${settings.phoneNumber}-${settings.whatsappNumber}`}
            initialSettings={settings}
            sectionGroup="consultation"
          />
        )}

        {/* TAB 6: REVIEWS & FAQS */}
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
