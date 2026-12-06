import type { ChatLanguage, WhatsAppHandoffPayload, WhatsAppHandoffProfile } from './types';

export function getWhatsAppNumber(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 8 ? digits : '212700171306';
}

const LANGUAGE_LABELS_FR: Record<ChatLanguage, string> = {
  fr: 'Français',
  en: 'Anglais',
  es: 'Espagnol',
  darija: 'Darija marocaine',
};

const INTENT_LABELS_FR: Record<WhatsAppHandoffProfile['intent'], string> = {
  buy: 'Acquisition immobilière',
  sell: 'Mise en vente / Estimation propriétaire',
  off_market: 'Recherche sur-mesure & Accès Off-Market',
  visit: 'Organisation de visite privée',
  info: 'Renseignements dossier / juridique',
};

const TITLE_LABELS_FR: Record<string, string> = {
  titre_foncier: 'Titre Foncier',
  requisition: 'Réquisition',
  melkia: 'Melkia',
  unknown: 'À vérifier avec le notaire / Meriem',
};

const TYPE_LABELS_FR: Record<string, string> = {
  villa: 'Villa',
  riad: 'Riad',
  apartment: 'Appartement',
  hotel: "Hôtel / Maison d'hôtes",
  land: 'Terrain / Domaine',
  commercial: 'Fonds de commerce / Restaurant',
};

function sanitizeShort(value: string | undefined, maxLen = 180): string {
  if (!value) return '';
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function resolveCtaLabel(
  lang: ChatLanguage,
  intent: WhatsAppHandoffProfile['intent'],
  isOffMarket: boolean
): string {
  if (intent === 'sell' && isOffMarket) {
    switch (lang) {
      case 'en':
        return 'Share Discreet Mandate with Meriem';
      case 'es':
        return 'Enviar mandato discreto a Meriem';
      case 'darija':
      case 'fr':
      default:
        return 'Transmettre mon mandat discret à Meriem';
    }
  }

  if (isOffMarket) {
    switch (lang) {
      case 'en':
        return 'Request Off-Market Access from Meriem';
      case 'es':
        return 'Solicitar acceso Off-Market a Meriem';
      case 'darija':
      case 'fr':
      default:
        return "Demander l'accès Off-Market à Meriem";
    }
  }

  switch (lang) {
    case 'en':
      return 'Send Brief to Meriem on WhatsApp';
    case 'es':
      return 'Enviar solicitud a Meriem por WhatsApp';
    case 'darija':
      return 'Transmettre à Meriem sur WhatsApp';
    case 'fr':
    default:
      return 'Transmettre à Meriem sur WhatsApp';
  }
}

/**
 * Generates an inbound Click-to-WhatsApp handoff URL with a structured French brief for Meriem.
 */
export function generateWhatsappHandoff(profile: WhatsAppHandoffProfile): WhatsAppHandoffPayload {
  const whatsappNumber = getWhatsAppNumber();
  const isOffMarket = Boolean(profile.isOffMarket || profile.intent === 'off_market');

  const lines: string[] = [];
  lines.push(`Intention : ${INTENT_LABELS_FR[profile.intent]}`);

  const cleanRefs = (profile.propertyRefs || [])
    .map((r) => sanitizeShort(r, 40))
    .filter(Boolean)
    .slice(0, 5);
  if (cleanRefs.length > 0) {
    lines.push(`Référence(s) : ${cleanRefs.join(', ')}`);
  }

  const rawType = sanitizeShort(profile.propertyType, 60);
  if (rawType) {
    const mappedType = TYPE_LABELS_FR[rawType.toLowerCase()] || rawType;
    lines.push(`Typologie : ${mappedType}`);
  }

  const neighborhood = sanitizeShort(profile.neighborhood, 100);
  if (neighborhood) {
    lines.push(`Secteur : ${neighborhood}`);
  }

  const budget = sanitizeShort(profile.budget, 80);
  if (budget) {
    lines.push(`Budget : ${budget}`);
  }

  const objective = sanitizeShort(profile.objective, 100);
  if (objective) {
    lines.push(`Objectif : ${objective}`);
  }

  const timeline = sanitizeShort(profile.timeline, 80);
  if (timeline) {
    lines.push(`Horizon : ${timeline}`);
  }

  const rawTitle = sanitizeShort(profile.legalTitleStatus, 60);
  if (rawTitle) {
    const mappedTitle = TITLE_LABELS_FR[rawTitle.toLowerCase()] || rawTitle;
    lines.push(`Statut foncier : ${mappedTitle}`);
  }

  const rawPrivacy = sanitizeShort(profile.sellerPrivacyMode, 60);
  if (rawPrivacy) {
    const privacyLabel =
      rawPrivacy.toLowerCase() === 'off_market'
        ? 'Mandat discret (Off-Market)'
        : rawPrivacy.toLowerCase() === 'public'
          ? 'Diffusion publique'
          : rawPrivacy;
    lines.push(`Confidentialité : ${privacyLabel}`);
  }

  const notes = sanitizeShort(profile.notes, 200);
  if (notes) {
    lines.push(`Précisions : ${notes}`);
  }

  lines.push(`Langue du client : ${LANGUAGE_LABELS_FR[profile.clientLanguage]}`);

  const intro =
    profile.intent === 'sell'
      ? 'Bonjour Meriem, je souhaite confier / faire estimer mon bien via Nourlina Concierge :'
      : isOffMarket
        ? 'Bonjour Meriem, je souhaite accéder à votre sélection Off-Market à Marrakech :'
        : 'Bonjour Meriem, voici ma demande qualifiée via Nourlina Concierge :';

  const message = `${intro}\n${lines.map((line) => `• ${line}`).join('\n')}`;
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return {
    url,
    intent: profile.intent,
    ctaLabel: resolveCtaLabel(profile.clientLanguage, profile.intent, isOffMarket),
    summaryLines: lines,
    clientLanguage: profile.clientLanguage,
    isOffMarket,
  };
}

export function buildFallbackWhatsappUrl(
  uiLanguage: 'fr' | 'en' = 'fr',
  currentPropertySlug?: string
): string {
  const whatsappNumber = getWhatsAppNumber();
  const baseText =
    uiLanguage === 'en'
      ? 'Hello Meriem, I would like to discuss a property in Marrakech with Nourlina Immobilier.'
      : 'Bonjour Meriem, je souhaite échanger au sujet d’un projet immobilier à Marrakech avec Nourlina Immobilier.';
  const msg = currentPropertySlug
    ? `${baseText}\n• Page consultée : /biens/${sanitizeShort(currentPropertySlug, 120)}`
    : baseText;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
}
