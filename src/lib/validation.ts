import {
  LegalTitleStatus,
  MandatePrivacyMode,
  PropertyType,
  SellerLeadInput,
} from '@/types/database';

const VALID_PROPERTY_TYPES: readonly PropertyType[] = [
  'villa',
  'riad',
  'apartment',
  'hotel',
  'land',
  'commercial',
];

const VALID_TITLE_STATUSES: readonly LegalTitleStatus[] = [
  'titre_foncier',
  'requisition',
  'melkia',
];

const VALID_PRIVACY_MODES: readonly MandatePrivacyMode[] = ['public', 'off_market'];

export type LeadValidationResult =
  | { ok: true; isBot: true }
  | { ok: true; isBot: false; data: SellerLeadInput }
  | { ok: false; error: string };

function asCleanString(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function asOptionalPositiveInt(val: unknown, max = 500_000_000): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = typeof val === 'number' ? val : Number(String(val).replace(/\s+/g, ''));
  if (!Number.isFinite(num) || num <= 0 || num > max) return null;
  return Math.round(num);
}

export function isPropertyType(val: string): val is PropertyType {
  return (VALID_PROPERTY_TYPES as readonly string[]).includes(val);
}

export function isLegalTitleStatus(val: string): val is LegalTitleStatus {
  return (VALID_TITLE_STATUSES as readonly string[]).includes(val);
}

export function isMandatePrivacyMode(val: string): val is MandatePrivacyMode {
  return (VALID_PRIVACY_MODES as readonly string[]).includes(val);
}

/**
 * Validates and sanitizes an incoming seller lead submission.
 */
export function parseSellerLeadPayload(raw: unknown): LeadValidationResult {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Données invalides.' };
  }

  const record = raw as Record<string, unknown>;

  // Invisible honeypot check to filter automated bots quietly
  const honeypot = asCleanString(record.website_hp, 100);
  if (honeypot.length > 0) {
    return { ok: true, isBot: true };
  }

  const owner_name = asCleanString(record.owner_name, 120);
  const phone = asCleanString(record.phone, 40);
  const email = asCleanString(record.email, 160);
  const propertyTypeRaw = asCleanString(record.property_type, 30);
  const neighborhood = asCleanString(record.neighborhood, 120);
  const titleStatusRaw = asCleanString(record.title_status, 30);
  const privacyModeRaw = asCleanString(record.privacy_mode, 30) || 'public';
  const notes = asCleanString(record.notes, 2000);
  const area_sqm = asOptionalPositiveInt(record.area_sqm, 10_000_000);
  const asking_price_mad = asOptionalPositiveInt(record.asking_price_mad, 2_000_000_000);
  const wants_valuation = Boolean(record.wants_valuation) || asking_price_mad === null;

  if (owner_name.length < 2) {
    return { ok: false, error: 'Veuillez renseigner votre nom complet.' };
  }

  const digitsCount = phone.replace(/\D/g, '').length;
  if (digitsCount < 8) {
    return { ok: false, error: 'Veuillez indiquer un numéro de téléphone ou WhatsApp valide.' };
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Adresse email invalide.' };
  }

  if (!isPropertyType(propertyTypeRaw)) {
    return { ok: false, error: 'Type de bien invalide.' };
  }

  if (neighborhood.length < 2) {
    return { ok: false, error: 'Veuillez préciser le quartier ou la zone à Marrakech.' };
  }

  if (!isLegalTitleStatus(titleStatusRaw)) {
    return { ok: false, error: 'Veuillez sélectionner la situation foncière du bien.' };
  }

  if (!isMandatePrivacyMode(privacyModeRaw)) {
    return { ok: false, error: 'Mode de commercialisation invalide.' };
  }

  return {
    ok: true,
    isBot: false,
    data: {
      owner_name,
      phone,
      email,
      property_type: propertyTypeRaw,
      neighborhood,
      area_sqm,
      title_status: titleStatusRaw,
      privacy_mode: privacyModeRaw,
      asking_price_mad,
      wants_valuation,
      notes,
    },
  };
}
