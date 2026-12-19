import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../lib/api';
import { SiteSettings, Banner, Testimonial, Category, VehicleModel } from '../types';

const DEFAULT_SETTINGS: SiteSettings = {
  businessName: 'Royal Manoj Agencies',
  ownerName: 'B. Manoj',
  logoUrl: '',
  tagline: 'Mahindra Bolero, Eicher & Heavy Commercial Vehicle Spare Parts',
  phone: '+91 9392887883',
  whatsappNumber: '919392887883',
  whatsappCommunityUrl: '',
  email: 'manojagencies.9392@gmail.com',
  address: 'Ballary baipass,Thapovanam road,HP petrol pump beside 1st cross',
  city: 'Anantapur',
  state: 'Andhra Pradesh',
  postalCode: '515001',
  country: 'India',
  locationLabel: 'Royal Manoj Agencies',
  latitude: 14.6875583,
  longitude: 77.5839824,
  googleMapsUrl: 'https://maps.app.goo.gl/VkHfWBMWoMkRbAf89',
  workingHours: '',
  googleMapsEmbedUrl: '',
  googleAnalyticsId: '',
  defaultCurrency: 'INR',
  heroHeading: 'Engineered for Heavy Duty',
  heroSubheading:
    'Explore precision spare parts for Mahindra Bolero Pickup, Eicher trucks, and heavy commercial lorries in interactive 3D.',
  wholesaleNote:
    'Tiered wholesale pricing and custom bulk quotations are available for approved workshops, retailers, and fleet operators.',
  footerNote: 'Trusted commercial vehicle spare parts distributor.',
  socialLinks: {},
  isConfigured: true,
};

interface SiteConfigContextValue {
  settings: SiteSettings;
  banners: Banner[];
  testimonials: Testimonial[];
  categories: Category[];
  vehicles: VehicleModel[];
  loaded: boolean;
  apiOffline: boolean;
  refreshConfig: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextValue | null>(null);

export function SiteConfigProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [vehicles, setVehicles] = useState<VehicleModel[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [apiOffline, setApiOffline] = useState(false);

  const refreshConfig = useCallback(async () => {
    try {
      const [settingsRes, catRes, vehRes] = await Promise.all([
        apiRequest<{
          success: boolean;
          settings: SiteSettings;
          banners: Banner[];
          testimonials: Testimonial[];
        }>('/settings'),
        apiRequest<{ success: boolean; categories: Category[] }>('/categories'),
        apiRequest<{ success: boolean; vehicles: VehicleModel[] }>('/vehicles'),
      ]);
      if (settingsRes.settings) setSettings({ ...DEFAULT_SETTINGS, ...settingsRes.settings });
      setBanners(settingsRes.banners || []);
      setTestimonials(settingsRes.testimonials || []);
      setCategories(catRes.categories || []);
      setVehicles(vehRes.vehicles || []);
      setApiOffline(false);

      // Optional Google Analytics injection if configured
      const gaId = settingsRes.settings?.googleAnalyticsId || import.meta.env.VITE_GOOGLE_ANALYTICS_ID;
      if (gaId && !document.getElementById('ga-script')) {
        const s = document.createElement('script');
        s.id = 'ga-script';
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
        document.head.appendChild(s);
      }
    } catch {
      setApiOffline(true);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  return (
    <SiteConfigContext.Provider
      value={{ settings, banners, testimonials, categories, vehicles, loaded, apiOffline, refreshConfig }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) throw new Error('useSiteConfig must be used within SiteConfigProvider');
  return ctx;
}
