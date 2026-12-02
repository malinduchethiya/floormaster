'use client';

import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_SITE_SETTINGS } from '@/lib/defaults';
import { testConnection } from '@/lib/firebase';
import {
  subscribePublicProjects,
  subscribePublicServices,
  subscribeSiteImages,
  subscribeSiteSettings,
} from '@/lib/firestore-service';
import type {
  Project,
  ServiceItem,
  SiteImageItem,
  SiteSettings,
} from '@/lib/types';

export function usePublicSiteData() {
  const [rawSettings, setRawSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [rawProjects, setRawProjects] = useState<Project[]>([]);
  const [rawServices, setRawServices] = useState<ServiceItem[]>([]);
  const [siteImages, setSiteImages] = useState<SiteImageItem[]>([]);
  const [hasLoadedSettings, setHasLoadedSettings] = useState(false);
  const [hasLoadedProjects, setHasLoadedProjects] = useState(false);
  const [hasLoadedServices, setHasLoadedServices] = useState(false);

  useEffect(() => {
    void testConnection();

    const unsubSettings = subscribeSiteSettings(
      (liveSettings) => {
        setHasLoadedSettings(true);
        if (liveSettings) {
          setRawSettings(liveSettings);
        }
      },
      () => {
        setHasLoadedSettings(true);
      }
    );

    const unsubProjects = subscribePublicProjects(
      (liveProjects) => {
        setHasLoadedProjects(true);
        setRawProjects(liveProjects);
      },
      () => {
        setHasLoadedProjects(true);
      }
    );

    const unsubServices = subscribePublicServices(
      (liveServices) => {
        setHasLoadedServices(true);
        setRawServices(liveServices);
      },
      () => {
        setHasLoadedServices(true);
      }
    );

    const unsubImages = subscribeSiteImages(
      (liveImages) => {
        setSiteImages(liveImages);
      },
      () => {
        // Ignore if siteImages is not populated yet
      }
    );

    return () => {
      unsubSettings();
      unsubProjects();
      unsubServices();
      unsubImages();
    };
  }, []);

  const settings = useMemo<SiteSettings>(() => {
    const heroFromCollection = siteImages
      .filter((img) => img.section === 'hero' && Boolean(img.imageUrl))
      .map((img) => img.imageUrl);

    const heroImageUrls =
      heroFromCollection.length > 0 ? heroFromCollection : rawSettings.heroImageUrls;

    const findImage = (id: string, fallback: string) => {
      const match = siteImages.find((img) => img.id === id || img.slotKey === id);
      return match && match.imageUrl ? match.imageUrl : fallback;
    };

    return {
      ...rawSettings,
      heroImageUrls,
      heroImageUrl: heroImageUrls[0] ?? rawSettings.heroImageUrl,
      crossSub1ImageUrl: findImage('cross-sub-1', rawSettings.crossSub1ImageUrl),
      crossSub2ImageUrl: findImage('cross-sub-2', rawSettings.crossSub2ImageUrl),
      crossSub3ImageUrl: findImage('cross-sub-3', rawSettings.crossSub3ImageUrl),
      consultationImageUrl: findImage(
        'consultation-feature',
        rawSettings.consultationImageUrl
      ),
    };
  }, [rawSettings, siteImages]);

  const services = useMemo<ServiceItem[]>(() => {
    return rawServices.map((svc) => {
      const match = siteImages.find(
        (img) => img.id === `collection-${svc.id}` || img.slotKey === svc.id
      );
      return {
        ...svc,
        imageUrl: match && match.imageUrl ? match.imageUrl : svc.imageUrl,
      };
    });
  }, [rawServices, siteImages]);

  const projects = useMemo<Project[]>(() => {
    return rawProjects.map((proj) => {
      const match = siteImages.find(
        (img) => img.id === `portfolio-${proj.id}` || img.slotKey === proj.id
      );
      return {
        ...proj,
        imageUrl: match && match.imageUrl ? match.imageUrl : proj.imageUrl,
      };
    });
  }, [rawProjects, siteImages]);

  return {
    settings,
    projects,
    services,
    siteImages,
    hasLoadedSettings,
    hasLoadedProjects,
    hasLoadedServices,
  };
}

