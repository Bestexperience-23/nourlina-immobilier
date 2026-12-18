import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { REAL_PROPERTIES } from '@/data/properties';
import type { LegalTitleStatus, Property, PropertyStatus, PropertyType, TransactionType } from '@/types/database';
import type { PropertyCardSummary, PropertyDetailResult } from './types';

const DEFAULT_MAD_TO_EUR_RATE = 0.092;
const SUPABASE_TIMEOUT_MS = 1500;
const CATALOG_CACHE_TTL_MS = 30_000;

let catalogCache: { allItems: Property[]; expiresAt: number } | null = null;

export function invalidateCatalogCache(): void {
  catalogCache = null;
}

export function getMadToEurRate(): number {
  const parsed = Number(process.env.NEXT_PUBLIC_MAD_TO_EUR_RATE);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MAD_TO_EUR_RATE;
}

export function madToEur(priceMad: number): number {
  return Math.round(priceMad * getMadToEurRate());
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normalizePropertyType(raw: string | undefined): PropertyType | 'all' | undefined {
  if (!raw) return undefined;
  const clean = normalizeText(raw);
  if (!clean || clean === 'all' || clean === 'tous' || clean === 'any') return 'all';
  if (clean.includes('villa')) return 'villa';
  if (clean.includes('riad') || clean.includes('dar')) return 'riad';
  if (clean.includes('appart') || clean.includes('apartment') || clean.includes('flat') || clean.includes('piso')) {
    return 'apartment';
  }
  if (
    clean.includes('hotel') ||
    clean.includes('hotes') ||
    clean.includes('guest') ||
    clean.includes('maison d hote')
  ) {
    return 'hotel';
  }
  if (clean.includes('terrain') || clean.includes('land') || clean.includes('domaine') || clean.includes('parcelle')) {
    return 'land';
  }
  if (
    clean.includes('commer') ||
    clean.includes('restaur') ||
    clean.includes('fonds') ||
    clean.includes('local') ||
    clean.includes('business')
  ) {
    return 'commercial';
  }
  return undefined;
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function asString(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function asNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const n = Number(val);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === 'string');
}

function asPropertyStatus(val: unknown): PropertyStatus {
  if (val === 'available' || val === 'reserved' || val === 'sold' || val === 'hidden') return val;
  return 'available';
}

function asTransactionType(val: unknown): TransactionType {
  if (val === 'buy' || val === 'rent' || val === 'seasonal') return val;
  return 'buy';
}

function asPropertyType(val: unknown): PropertyType | null {
  if (
    val === 'villa' ||
    val === 'riad' ||
    val === 'apartment' ||
    val === 'hotel' ||
    val === 'land' ||
    val === 'commercial'
  ) {
    return val;
  }
  return null;
}

function mapSupabaseRowToProperty(row: unknown): Property | null {
  if (!isRecord(row)) return null;
  const ref_code = asString(row.ref_code).trim();
  const slug = asString(row.slug).trim();
  const property_type = asPropertyType(row.property_type);
  const title_fr = asString(row.title_fr).trim();
  if (!ref_code || !slug || !property_type || !title_fr) return null;

  const cover_image = asString(row.cover_image, '/og-image.jpg');
  const gallery = asStringArray(row.gallery_images);

  return {
    id: asString(row.id, ref_code),
    ref_code,
    slug,
    status: asPropertyStatus(row.status),
    transaction_type: asTransactionType(row.transaction_type),
    property_type,
    title_fr,
    title_en: asString(row.title_en, title_fr),
    description_fr: asString(row.description_fr),
    description_en: asString(row.description_en),
    neighborhood: asString(row.neighborhood, 'Marrakech'),
    price_mad: asNumber(row.price_mad, 0),
    area_sqm: asNumber(row.area_sqm, 0),
    bedrooms: asNumber(row.bedrooms, 0),
    bathrooms: asNumber(row.bathrooms, 0),
    has_titre_foncier: typeof row.has_titre_foncier === 'boolean' ? row.has_titre_foncier : true,
    rental_yield_estimate:
      row.rental_yield_estimate === null || row.rental_yield_estimate === undefined
        ? null
        : asNumber(row.rental_yield_estimate, 0),
    features: asStringArray(row.features),
    cover_image,
    gallery_images: gallery.length > 0 ? gallery : [cover_image],
    video_url: asString(row.video_url).trim(),
    badge_label: asString(row.badge_label).trim(),
    hide_price: Boolean(row.hide_price),
    hide_neighborhood: Boolean(row.hide_neighborhood),
    seo_alt_fr: asString(row.seo_alt_fr, title_fr),
    seo_alt_en: asString(row.seo_alt_en, title_fr),
    is_featured: Boolean(row.is_featured),
    agent_name: asString(row.agent_name, 'Meriem'),
    created_at: asString(row.created_at, new Date().toISOString()),
  };
}

async function fetchSupabasePropertiesSafe(): Promise<Property[]> {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!rawUrl || !key) return [];

  const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, '');
  if (!supabaseUrl.startsWith('http')) return [];

  try {
    const supabase = createSupabaseClient(supabaseUrl, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const queryPromise = supabase.from('properties').select('*').limit(100);
    const timeoutPromise = new Promise<{ data: null; error: { message: string } }>((resolve) => {
      setTimeout(() => resolve({ data: null, error: { message: 'timeout' } }), SUPABASE_TIMEOUT_MS);
    });

    const { data, error } = await Promise.race([queryPromise, timeoutPromise]);
    if (error || !Array.isArray(data)) {
      return [];
    }

    return data
      .map(mapSupabaseRowToProperty)
      .filter((item): item is Property => item !== null);
  } catch {
    return [];
  }
}

/**
 * Fetches all public properties from Supabase `public.properties` when accessible,
 * merging deduplicated baseline properties from `REAL_PROPERTIES`.
 */
export async function getPublicCatalog(options?: { fresh?: boolean }): Promise<Property[]> {
  const now = Date.now();
  if (!options?.fresh && catalogCache && now < catalogCache.expiresAt) {
    return catalogCache.allItems;
  }

  const merged = new Map<string, Property>();
  const slugToRef = new Map<string, string>();
  const baselineRefs = new Set<string>();

  for (const prop of REAL_PROPERTIES) {
    const key = prop.ref_code.toUpperCase();
    baselineRefs.add(key);
    merged.set(key, prop);
    slugToRef.set(prop.slug.toLowerCase(), key);
  }

  const remoteProperties = await fetchSupabasePropertiesSafe();
  const brandNewRemote: Property[] = [];

  for (const remote of remoteProperties) {
    const refKey = remote.ref_code.toUpperCase();
    const existingRefForSlug = slugToRef.get(remote.slug.toLowerCase());
    if (existingRefForSlug && existingRefForSlug !== refKey) {
      merged.delete(existingRefForSlug);
    }
    if (!baselineRefs.has(refKey)) {
      brandNewRemote.push(remote);
    }
    merged.set(refKey, remote);
    slugToRef.set(remote.slug.toLowerCase(), refKey);
  }

  // Keep featured baseline hero first (when available), place newly created properties right after it,
  // and keep reserved/sold properties visible at the end as social proof.
  const baselineUpdated: Property[] = [];
  for (const [key, value] of merged.entries()) {
    if (baselineRefs.has(key)) {
      baselineUpdated.push(value);
    }
  }

  const sortedBrandNew = [...brandNewRemote].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const combined =
    baselineUpdated.length > 0 && sortedBrandNew.length > 0
      ? [baselineUpdated[0], ...sortedBrandNew, ...baselineUpdated.slice(1)]
      : [...sortedBrandNew, ...baselineUpdated];

  const statusRank: Record<PropertyStatus, number> = {
    available: 0,
    reserved: 1,
    sold: 2,
    hidden: 3,
  };
  const allItems = combined
    .filter((p) => p.status !== 'hidden')
    .sort((a, b) => statusRank[a.status] - statusRank[b.status]);

  catalogCache = {
    allItems,
    expiresAt: now + CATALOG_CACHE_TTL_MS,
  };
  return allItems;
}

/**
 * Fetches only available properties from Supabase `public.properties` merged with `REAL_PROPERTIES`
 * for AI Concierge search & recommendations.
 */
export async function getAvailableCatalog(options?: { fresh?: boolean }): Promise<Property[]> {
  const allItems = await getPublicCatalog(options);
  return allItems.filter((p) => p.status === 'available');
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  const target = slug.trim().toLowerCase();
  if (!target) return null;
  const allItems = await getPublicCatalog({ fresh: true });
  return allItems.find((p) => p.slug.toLowerCase() === target) ?? null;
}

export function toPropertyCardSummary(property: Property): PropertyCardSummary {
  const hidePrice = Boolean(property.hide_price) || property.price_mad <= 0;
  const hideNeighborhood = Boolean(property.hide_neighborhood);
  const priceMad = hidePrice ? null : property.price_mad;
  const priceEur = hidePrice ? null : madToEur(property.price_mad);

  return {
    id: property.id,
    refCode: property.ref_code,
    slug: property.slug,
    titleFr: property.title_fr,
    titleEn: property.title_en,
    propertyType: property.property_type,
    neighborhood: hideNeighborhood ? 'Marrakech (Secteur confidentiel)' : property.neighborhood,
    priceMad,
    priceEur,
    priceLabelFr: hidePrice ? 'Prix sur demande' : `${property.price_mad.toLocaleString('fr-FR')} MAD`,
    priceLabelEn: hidePrice ? 'Price on request' : `${property.price_mad.toLocaleString('fr-FR')} MAD`,
    hidePrice,
    hideNeighborhood,
    badgeLabel: property.badge_label || undefined,
    videoUrl: property.video_url || undefined,
    areaSqm: property.area_sqm,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    hasTitreFoncier: property.has_titre_foncier,
    legalTitleLabelFr: property.has_titre_foncier
      ? 'Titre Foncier définitif (Conservation Foncière)'
      : 'Réquisition / Melkia (audit notarial requis)',
    legalTitleLabelEn: property.has_titre_foncier
      ? 'Definitive Titre Foncier (Land Registry)'
      : 'Requisition / Melkia (notarial audit required)',
    rentalYieldEstimate: property.rental_yield_estimate ?? null,
    coverImage: property.cover_image,
    url: `/biens/${property.slug}`,
  };
}

export function toPropertyDetailResult(property: Property): PropertyDetailResult {
  return {
    ...toPropertyCardSummary(property),
    descriptionFr: property.description_fr,
    descriptionEn: property.description_en,
    features: property.features,
    agentName: property.agent_name,
    exchangeRateUsed: getMadToEurRate(),
  };
}

export interface SearchPropertiesInput {
  propertyType?: string;
  neighborhood?: string;
  budgetMaxMad?: number;
  budgetMaxEur?: number;
  keywords?: string;
  legalTitleStatus?: LegalTitleStatus | 'any' | string;
  minBedrooms?: number;
}

export interface SearchPropertiesOutput {
  matches: PropertyCardSummary[];
  closestAlternatives: PropertyCardSummary[];
  totalAvailableInCatalog: number;
  effectiveBudgetMaxMad: number | null;
  exchangeRateUsed: number;
}

export async function searchProperties(
  filters: SearchPropertiesInput
): Promise<SearchPropertiesOutput> {
  const catalog = await getAvailableCatalog();
  const rate = getMadToEurRate();

  const normalizedType = normalizePropertyType(filters.propertyType);
  const rawNeighborhood = filters.neighborhood ? normalizeText(filters.neighborhood) : '';
  const rawKeywords = filters.keywords ? normalizeText(filters.keywords) : '';

  let effectiveBudgetMad: number | null = null;
  if (typeof filters.budgetMaxMad === 'number' && Number.isFinite(filters.budgetMaxMad) && filters.budgetMaxMad > 0) {
    effectiveBudgetMad = Math.round(filters.budgetMaxMad);
  } else if (
    typeof filters.budgetMaxEur === 'number' &&
    Number.isFinite(filters.budgetMaxEur) &&
    filters.budgetMaxEur > 0
  ) {
    effectiveBudgetMad = Math.round(filters.budgetMaxEur / rate);
  }

  const legalFilter = filters.legalTitleStatus ? normalizeText(String(filters.legalTitleStatus)) : '';
  const minBedrooms =
    typeof filters.minBedrooms === 'number' && Number.isFinite(filters.minBedrooms) && filters.minBedrooms > 0
      ? Math.floor(filters.minBedrooms)
      : null;

  const matches = catalog.filter((prop) => {
    if (normalizedType && normalizedType !== 'all' && prop.property_type !== normalizedType) {
      return false;
    }

    if (effectiveBudgetMad !== null && (prop.hide_price || prop.price_mad <= 0 || prop.price_mad > effectiveBudgetMad)) {
      return false;
    }

    if (legalFilter === 'titre foncier' || legalFilter === 'titre_foncier') {
      if (!prop.has_titre_foncier) return false;
    } else if (legalFilter === 'melkia' || legalFilter === 'requisition') {
      if (prop.has_titre_foncier) return false;
    }

    if (minBedrooms !== null && prop.bedrooms < minBedrooms) {
      return false;
    }

    const publicNeighborhoodText = prop.hide_neighborhood ? 'marrakech' : prop.neighborhood;

    if (rawNeighborhood && rawNeighborhood !== 'all' && rawNeighborhood !== 'marrakech') {
      if (prop.hide_neighborhood) return false;
      const hay = normalizeText(
        `${publicNeighborhoodText} ${prop.title_fr} ${prop.title_en} ${prop.description_fr}`
      );
      const tokens = rawNeighborhood.split(' ').filter((t) => t.length >= 3 && t !== 'route' && t !== 'de');
      const matched =
        hay.includes(rawNeighborhood) ||
        (tokens.length > 0 && tokens.some((tok) => hay.includes(tok)));
      if (!matched) return false;
    }

    if (rawKeywords) {
      const hay = normalizeText(
        `${prop.ref_code} ${prop.title_fr} ${prop.title_en} ${prop.description_fr} ${prop.description_en} ${publicNeighborhoodText} ${prop.features.join(' ')}`
      );
      const tokens = rawKeywords.split(' ').filter((t) => t.length >= 2);
      if (tokens.length > 0 && !tokens.every((tok) => hay.includes(tok))) {
        return false;
      }
    }

    return true;
  });

  let closestAlternatives: PropertyCardSummary[] = [];
  if (matches.length === 0) {
    const candidates = catalog
      .filter((prop) => {
        if (normalizedType && normalizedType !== 'all') {
          return prop.property_type === normalizedType;
        }
        return true;
      })
      .sort((a, b) => {
        const aPrice = a.hide_price || a.price_mad <= 0 ? Number.MAX_SAFE_INTEGER : a.price_mad;
        const bPrice = b.hide_price || b.price_mad <= 0 ? Number.MAX_SAFE_INTEGER : b.price_mad;
        if (effectiveBudgetMad !== null) {
          return Math.abs(aPrice - effectiveBudgetMad) - Math.abs(bPrice - effectiveBudgetMad);
        }
        return aPrice - bPrice;
      })
      .slice(0, 2);

    closestAlternatives = candidates.map(toPropertyCardSummary);
  }

  return {
    matches: matches.map(toPropertyCardSummary),
    closestAlternatives,
    totalAvailableInCatalog: catalog.length,
    effectiveBudgetMaxMad: effectiveBudgetMad,
    exchangeRateUsed: rate,
  };
}

export async function getPropertyDetails(
  slugOrReference: string
): Promise<PropertyDetailResult | null> {
  const cleaned = slugOrReference
    .trim()
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/^\/?biens\//i, '')
    .replace(/\/+$/, '');

  if (!cleaned) return null;

  const catalog = await getAvailableCatalog();
  const upperRef = cleaned.toUpperCase().replace(/\s+/g, '-');
  const compactRef = cleaned.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const lowerSlug = cleaned.toLowerCase();

  const found = catalog.find((prop) => {
    const propRefCompact = prop.ref_code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    return (
      prop.ref_code.toUpperCase() === upperRef ||
      propRefCompact === compactRef ||
      prop.slug.toLowerCase() === lowerSlug
    );
  });

  return found ? toPropertyDetailResult(found) : null;
}
