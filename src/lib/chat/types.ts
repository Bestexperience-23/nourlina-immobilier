import type { LegalTitleStatus, MandatePrivacyMode, PropertyType } from '@/types/database';

export type ChatLanguage = 'fr' | 'en' | 'es' | 'darija';

export type ChatRole = 'user' | 'assistant';

export interface PropertyCardSummary {
  id: string;
  refCode: string;
  slug: string;
  titleFr: string;
  titleEn: string;
  propertyType: PropertyType;
  neighborhood: string;
  priceMad: number | null;
  priceEur: number | null;
  priceLabelFr: string;
  priceLabelEn: string;
  hidePrice: boolean;
  hideNeighborhood: boolean;
  badgeLabel?: string;
  videoUrl?: string;
  areaSqm: number;
  bedrooms: number;
  bathrooms: number;
  hasTitreFoncier: boolean;
  legalTitleLabelFr: string;
  legalTitleLabelEn: string;
  rentalYieldEstimate: number | null;
  coverImage: string;
  url: string;
}

export interface PropertyDetailResult extends PropertyCardSummary {
  descriptionFr: string;
  descriptionEn: string;
  features: string[];
  agentName: string;
  exchangeRateUsed: number;
}

export type HandoffIntent = 'buy' | 'sell' | 'off_market' | 'visit' | 'info';

export interface WhatsAppHandoffProfile {
  intent: HandoffIntent;
  clientLanguage: ChatLanguage;
  propertyRefs?: string[];
  propertyType?: string;
  neighborhood?: string;
  budget?: string;
  objective?: string;
  timeline?: string;
  legalTitleStatus?: LegalTitleStatus | 'unknown' | string;
  sellerPrivacyMode?: MandatePrivacyMode | string;
  notes?: string;
  isOffMarket?: boolean;
}

export interface WhatsAppHandoffPayload {
  url: string;
  intent: HandoffIntent;
  ctaLabel: string;
  summaryLines: string[];
  clientLanguage: ChatLanguage;
  isOffMarket: boolean;
}

export interface ChatHistoryItem {
  role: ChatRole;
  content: string;
}

export interface AudioInputPayload {
  base64: string;
  mimeType: string;
  durationSec?: number;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  isVoice?: boolean;
  properties?: PropertyCardSummary[];
  handoff?: WhatsAppHandoffPayload;
  createdAt: number;
  isErrorFallback?: boolean;
  fallbackWhatsappUrl?: string;
}

export interface ChatRequestPayload {
  messages: ChatHistoryItem[];
  audioInput?: AudioInputPayload;
  currentPropertySlug?: string;
  currentPath?: string;
  uiLanguage?: 'fr' | 'en';
}

export type ChatErrorCode =
  | 'SERVICE_PAUSED'
  | 'MISSING_API_KEY'
  | 'INVALID_API_KEY'
  | 'RATE_LIMITED'
  | 'BAD_REQUEST'
  | 'MODEL_UNAVAILABLE';

export type ChatApiResponse =
  | {
      ok: true;
      reply: string;
      userTranscript?: string;
      detectedLanguage: ChatLanguage;
      properties: PropertyCardSummary[];
      handoff: WhatsAppHandoffPayload | null;
    }
  | {
      ok: false;
      code: ChatErrorCode;
      error: string;
      fallbackWhatsappUrl: string;
    };
