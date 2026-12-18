import type { Property } from '@/types/database';

export type BadgePreset =
  | ''
  | 'Nouveauté'
  | 'Exclusivité Nourlina'
  | 'Off-Market'
  | 'Opportunité Investisseur';

export const BADGE_PRESETS: Array<{ value: BadgePreset; labelFr: string; labelEn: string }> = [
  { value: '', labelFr: 'Aucun badge', labelEn: '' },
  { value: 'Nouveauté', labelFr: 'Nouveauté', labelEn: 'New Listing' },
  { value: 'Exclusivité Nourlina', labelFr: 'Exclusivité Nourlina', labelEn: 'Exclusive' },
  { value: 'Off-Market', labelFr: 'Off-Market', labelEn: 'Off-Market' },
  {
    value: 'Opportunité Investisseur',
    labelFr: 'Opportunité Investisseur',
    labelEn: 'Investor Opportunity',
  },
];

export type ParsedVideoMedia =
  | { kind: 'none' }
  | { kind: 'embed'; embedUrl: string; externalUrl: string; providerLabel: string }
  | { kind: 'video'; src: string }
  | { kind: 'external'; externalUrl: string; labelFr: string; labelEn: string };

export function parseVideoMedia(rawUrl?: string | null): ParsedVideoMedia {
  const cleaned = (rawUrl || '').trim();
  if (!cleaned) return { kind: 'none' };

  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    return { kind: 'none' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { kind: 'none' };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const path = parsed.pathname;

  // YouTube standard, youtu.be, and YouTube Shorts
  let youtubeId: string | null = null;
  if (host === 'youtu.be') {
    youtubeId = path.replace(/^\/+/, '').split('/')[0] || null;
  } else if (host === 'youtube.com' || host === 'm.youtube.com') {
    if (path === '/watch') {
      youtubeId = parsed.searchParams.get('v');
    } else if (path.startsWith('/shorts/')) {
      youtubeId = path.slice('/shorts/'.length).split('/')[0] || null;
    } else if (path.startsWith('/embed/')) {
      youtubeId = path.slice('/embed/'.length).split('/')[0] || null;
    }
  }

  if (youtubeId && /^[A-Za-z0-9_-]{6,20}$/.test(youtubeId)) {
    return {
      kind: 'embed',
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`,
      externalUrl: parsed.toString(),
      providerLabel: 'YouTube',
    };
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const vimeoMatch = path.match(/(?:\/video)?\/(\d{5,15})/);
    if (vimeoMatch) {
      return {
        kind: 'embed',
        embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
        externalUrl: parsed.toString(),
        providerLabel: 'Vimeo',
      };
    }
  }

  // Instagram Reels / Posts (iframe blocked by X-Frame-Options, render direct card)
  if (host === 'instagram.com') {
    return {
      kind: 'external',
      externalUrl: parsed.toString(),
      labelFr: 'Voir la visite vidéo sur Instagram',
      labelEn: 'Watch video tour on Instagram',
    };
  }

  // Direct MP4 / WebM / MOV stream (including Supabase Storage uploads)
  if (
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(path) ||
    path.includes('/storage/v1/object/public/')
  ) {
    return {
      kind: 'video',
      src: parsed.toString(),
    };
  }

  return {
    kind: 'external',
    externalUrl: parsed.toString(),
    labelFr: 'Voir la vidéo du bien',
    labelEn: 'Watch property video',
  };
}

export function getBadgeLabel(badgeLabel: string | undefined, language: 'fr' | 'en'): string | null {
  const raw = (badgeLabel || '').trim();
  if (!raw) return null;
  const preset = BADGE_PRESETS.find((p) => p.value === raw);
  if (preset) {
    return language === 'en' ? preset.labelEn : preset.labelFr;
  }
  return raw;
}

export function getPublicNeighborhood(
  property: Pick<Property, 'neighborhood' | 'hide_neighborhood'>,
  language: 'fr' | 'en'
): string {
  if (property.hide_neighborhood) {
    return language === 'en' ? 'Marrakech • Confidential Area' : 'Marrakech • Secteur confidentiel';
  }
  return property.neighborhood;
}

export function getPublicPriceDisplay(
  property: Pick<Property, 'price_mad' | 'hide_price'>,
  language: 'fr' | 'en',
  formatPrice: (priceMad: number) => string,
  options?: { short?: boolean }
): string {
  if (property.hide_price || property.price_mad <= 0) {
    if (options?.short) {
      return language === 'en' ? 'Upon request' : 'Sur demande';
    }
    return language === 'en' ? 'Price on request' : 'Prix sur demande';
  }
  return formatPrice(property.price_mad);
}

export function buildSocialAnnouncementPost(property: Property, siteUrl: string): string {
  const cleanBase = siteUrl.replace(/\/+$/, '');
  const sector = property.hide_neighborhood
    ? 'Marrakech (secteur confidentiel sur demande)'
    : property.neighborhood;
  const priceLine =
    property.hide_price || property.price_mad <= 0
      ? 'Prix : Sur demande'
      : `Prix : ${property.price_mad.toLocaleString('fr-FR')} MAD`;

  const specs: string[] = [];
  if (property.area_sqm > 0) specs.push(`${property.area_sqm.toLocaleString('fr-FR')} m²`);
  if (property.bedrooms > 0) specs.push(`${property.bedrooms} chambres`);
  if (property.has_titre_foncier) specs.push('Titre Foncier');

  const lines = [
    `${property.badge_label ? `[${property.badge_label}] ` : ''}${property.title_fr}`,
    `Réf : ${property.ref_code} • ${sector}`,
    ...(specs.length > 0 ? [specs.join(' • ')] : []),
    priceLine,
    '',
    ...(property.description_fr ? [property.description_fr.slice(0, 260), ''] : []),
    `Fiche & visite privée : ${cleanBase}/biens/${property.slug}`,
    'Contact direct Meriem (Nourlina Immobilier) : +212 700 171 306',
  ];

  return lines.join('\n');
}
