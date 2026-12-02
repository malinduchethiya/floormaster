'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_SITE_SETTINGS } from '@/lib/defaults';
import { testConnection } from '@/lib/firebase';
import {
  subscribePublicProjects,
  subscribePublicServices,
  subscribeSiteSettings,
} from '@/lib/firestore-service';
import type { Project, ServiceItem, SiteSettings } from '@/lib/types';

export function usePublicSiteData() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [hasLoadedSettings, setHasLoadedSettings] = useState(false);
  const [hasLoadedProjects, setHasLoadedProjects] = useState(false);
  const [hasLoadedServices, setHasLoadedServices] = useState(false);

  useEffect(() => {
    void testConnection();

    const unsubSettings = subscribeSiteSettings(
      (liveSettings) => {
        setHasLoadedSettings(true);
        if (liveSettings) {
          setSettings(liveSettings);
        }
      },
      () => {
        setHasLoadedSettings(true);
      }
    );

    const unsubProjects = subscribePublicProjects(
      (liveProjects) => {
        setHasLoadedProjects(true);
        setProjects(liveProjects);
      },
      () => {
        setHasLoadedProjects(true);
      }
    );

    const unsubServices = subscribePublicServices(
      (liveServices) => {
        setHasLoadedServices(true);
        setServices(liveServices);
      },
      () => {
        setHasLoadedServices(true);
      }
    );

    return () => {
      unsubSettings();
      unsubProjects();
      unsubServices();
    };
  }, []);

  return {
    settings,
    projects,
    services,
    hasLoadedSettings,
    hasLoadedProjects,
    hasLoadedServices,
  };
}
