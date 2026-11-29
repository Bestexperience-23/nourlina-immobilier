export type PropertyStatus = 'available' | 'reserved' | 'sold';
export type TransactionType = 'buy' | 'rent' | 'seasonal';
export type PropertyType = 'villa' | 'riad' | 'apartment' | 'hotel' | 'land' | 'commercial';

export type Neighborhood =
  | 'Guéliz'
  | 'Hivernage'
  | 'Palmeraie'
  | 'Médina'
  | 'Amelkis'
  | 'Route de l\'Ourika'
  | 'Route d\'Amizmiz'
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
  seo_alt_fr: string;
  seo_alt_en: string;
  is_featured: boolean;
  agent_name: string;
  created_at: string;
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
