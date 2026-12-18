export type PropertyStatus = 'available' | 'reserved' | 'sold' | 'hidden';
export type TransactionType = 'buy' | 'rent' | 'seasonal';
export type PropertyType = 'villa' | 'riad' | 'apartment' | 'hotel' | 'land' | 'commercial';

export type LegalTitleStatus = 'titre_foncier' | 'requisition' | 'melkia';
export type MandatePrivacyMode = 'public' | 'off_market';
export type LeadStatus = 'new' | 'contacted' | 'valued' | 'signed' | 'archived';

export type Neighborhood =
  | 'Guéliz'
  | 'Hivernage'
  | 'Palmeraie'
  | 'Médina'
  | 'Amelkis'
  | "Route de l'Ourika"
  | "Route d'Amizmiz"
  | 'Targa'
  | 'Agdal';

export interface Property {
  id: string;
  ref_code: string;
  slug: string;
  status: PropertyStatus;
  transaction_type: TransactionType;
  property_type: PropertyType;
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
  neighborhood: Neighborhood | string;
  price_mad: number;
  area_sqm: number;
  bedrooms: number;
  bathrooms: number;
  has_titre_foncier: boolean;
  rental_yield_estimate?: number | null;
  features: string[];
  cover_image: string;
  gallery_images: string[];
  video_url?: string;
  badge_label?: string;
  hide_price?: boolean;
  hide_neighborhood?: boolean;
  seo_alt_fr: string;
  seo_alt_en: string;
  is_featured: boolean;
  agent_name: string;
  created_at: string;
}

export interface SellerLead {
  id: string;
  created_at: string;
  owner_name: string;
  phone: string;
  email: string;
  property_type: PropertyType;
  neighborhood: string;
  area_sqm: number | null;
  title_status: LegalTitleStatus;
  privacy_mode: MandatePrivacyMode;
  asking_price_mad: number | null;
  wants_valuation: boolean;
  notes: string;
  status: LeadStatus;
  admin_notes: string;
}

export interface SellerLeadInput {
  owner_name: string;
  phone: string;
  email: string;
  property_type: PropertyType;
  neighborhood: string;
  area_sqm: number | null;
  title_status: LegalTitleStatus;
  privacy_mode: MandatePrivacyMode;
  asking_price_mad: number | null;
  wants_valuation: boolean;
  notes: string;
}

export interface AgencyMetrics {
  yearsExperience: number;
  propertiesSold: number;
  projectsCompleted: number;
  satisfiedClients: number;
}

export interface SearchFilters {
  transaction: TransactionType | 'all';
  propertyType: PropertyType | 'all';
  neighborhood: string | 'all';
  maxBudget: number | null;
}
