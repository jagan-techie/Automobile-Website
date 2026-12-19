import mongoose, { Schema, Document } from 'mongoose';

export interface ISiteSettings extends Document {
  key: string;
  businessName: string;
  ownerName: string;
  logoUrl: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  whatsappCommunityUrl: string;
  email: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  locationLabel: string;
  latitude: number | null;
  longitude: number | null;
  googleMapsUrl: string;
  workingHours: string;
  googleMapsEmbedUrl: string;
  googleAnalyticsId: string;
  defaultCurrency: string;
  heroHeading: string;
  heroSubheading: string;
  wholesaleNote: string;
  footerNote: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
  isConfigured: boolean;
  updatedAt: Date;
}

const siteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: 'primary', unique: true },
    businessName: { type: String, default: 'Royal Manoj Agencies' },
    ownerName: { type: String, default: 'B. Manoj' },
    logoUrl: { type: String, default: '' },
    tagline: { type: String, default: 'Mahindra Bolero, Eicher & Heavy Commercial Vehicle Spare Parts' },
    phone: { type: String, default: '+91 9392887883' },
    whatsappNumber: { type: String, default: '919392887883' },
    whatsappCommunityUrl: { type: String, default: '' },
    email: { type: String, default: 'manojagencies.9392@gmail.com' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    postalCode: { type: String, default: '' },
    country: { type: String, default: 'India' },
    locationLabel: { type: String, default: 'Royal Manoj Agencies' },
    latitude: { type: Number, default: 14.6875583 },
    longitude: { type: Number, default: 77.5839824 },
    googleMapsUrl: { type: String, default: 'https://maps.app.goo.gl/VkHfWBMWoMkRbAf89' },
    workingHours: { type: String, default: '' },
    googleMapsEmbedUrl: { type: String, default: '' },
    googleAnalyticsId: { type: String, default: '' },
    defaultCurrency: { type: String, default: 'INR' },
    heroHeading: { type: String, default: 'ENGINEERED FOR HEAVY DUTY' },
    heroSubheading: {
      type: String,
      default: 'Explore precision spare parts for Mahindra Bolero Pickup, Eicher trucks, and heavy commercial lorries in interactive 3D.',
    },
    wholesaleNote: {
      type: String,
      default: 'Tiered wholesale pricing and custom bulk quotations are available for approved workshops, retailers, and fleet operators.',
    },
    footerNote: {
      type: String,
      default: 'Precision commercial vehicle spare parts platform.',
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
    isConfigured: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model<ISiteSettings>('SiteSettings', siteSettingsSchema);
