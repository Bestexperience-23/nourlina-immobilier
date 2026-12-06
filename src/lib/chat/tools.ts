import { Type, type FunctionDeclaration } from '@google/genai';
import { getPropertyDetails, searchProperties } from './catalog';
import { generateWhatsappHandoff } from './whatsapp';
import type {
  ChatLanguage,
  HandoffIntent,
  PropertyCardSummary,
  WhatsAppHandoffPayload,
} from './types';

export const CHAT_FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'search_properties',
    description:
      'Search real available Nourlina Immobilier properties in Marrakech. Always call this tool before stating which properties are available, matching a sector, type, legal title, or budget.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        propertyType: {
          type: Type.STRING,
          format: 'enum',
          enum: ['villa', 'riad', 'apartment', 'hotel', 'land', 'commercial', 'all'],
          description: 'Property category to filter by.',
        },
        neighborhood: {
          type: Type.STRING,
          description:
            'Marrakech sector or neighborhood (e.g. Chrifia, Golf Argan, Guéliz, Médina, Amizmiz, Bab Marrakech, Zerkten, Al Haouz, Palmeraie).',
        },
        budgetMaxMad: {
          type: Type.NUMBER,
          description: 'Maximum budget in Moroccan Dirhams (MAD).',
        },
        budgetMaxEur: {
          type: Type.NUMBER,
          description: 'Maximum budget in Euros (EUR), converted server-side using the official agency rate.',
        },
        keywords: {
          type: Type.STRING,
          description: 'Optional search keywords (e.g. piscine, terrasse, restaurant, Atlas, Koutoubia).',
        },
        legalTitleStatus: {
          type: Type.STRING,
          format: 'enum',
          enum: ['titre_foncier', 'requisition', 'melkia', 'any'],
          description: 'Filter by land title status when explicitly requested.',
        },
        minBedrooms: {
          type: Type.INTEGER,
          description: 'Optional minimum number of bedrooms.',
        },
      },
    },
  },
  {
    name: 'get_property_details',
    description:
      'Fetch exact verified details for a specific Nourlina Immobilier property using its reference code (e.g. NOUR-01) or URL slug (e.g. hotel-a-amizmiz). Always call this when the user asks about the currently viewed property or a specific reference.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        slugOrReference: {
          type: Type.STRING,
          description: 'Property reference code (NOUR-01..NOUR-07) or property slug.',
        },
      },
      required: ['slugOrReference'],
    },
  },
  {
    name: 'generate_whatsapp_handoff',
    description:
      'Generate a pre-filled inbound Click-to-WhatsApp card and URL to Meriem with a structured French brief. Call this whenever a buyer or seller is ready for Meriem, requests a viewing, asks for valuation/mandate, or when no public property matches their criteria (Off-Market request).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        intent: {
          type: Type.STRING,
          format: 'enum',
          enum: ['buy', 'sell', 'off_market', 'visit', 'info'],
          description: 'Primary client intent.',
        },
        clientLanguage: {
          type: Type.STRING,
          format: 'enum',
          enum: ['fr', 'en', 'es', 'darija'],
          description: 'Language used by the client in the conversation.',
        },
        propertyRefs: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Relevant property reference codes (e.g. ["NOUR-01"]). Only include verified refs.',
        },
        propertyType: {
          type: Type.STRING,
          description: 'Property type sought or offered for sale (e.g. villa, riad, apartment, hotel, land, commercial).',
        },
        neighborhood: {
          type: Type.STRING,
          description: 'Target or property sector/neighborhood in Marrakech.',
        },
        budget: {
          type: Type.STRING,
          description: 'Client budget or asking price if stated (in MAD and/or EUR).',
        },
        objective: {
          type: Type.STRING,
          description: 'Project goal (e.g. Résidence principale, Investissement locatif, Maison d’hôtes, Vente / Estimation).',
        },
        timeline: {
          type: Type.STRING,
          description: 'Acquisition or sale timeline/horizon if stated.',
        },
        legalTitleStatus: {
          type: Type.STRING,
          format: 'enum',
          enum: ['titre_foncier', 'requisition', 'melkia', 'unknown'],
          description: 'Land title status (especially important for seller mandates or buyer requirements).',
        },
        sellerPrivacyMode: {
          type: Type.STRING,
          format: 'enum',
          enum: ['public', 'off_market'],
          description: 'For sellers: whether they prefer public listing or confidential Off-Market mandate.',
        },
        notes: {
          type: Type.STRING,
          description: 'Brief non-PII summary notes about requirements or property criteria.',
        },
        isOffMarket: {
          type: Type.BOOLEAN,
          description: 'Set to true when triggering Off-Market access because criteria are outside the public catalog or seller wants discreet sale.',
        },
      },
      required: ['intent', 'clientLanguage'],
    },
  },
];

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function asOptionalNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function asOptionalStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  return items.length > 0 ? items : undefined;
}

function asChatLanguage(value: unknown): ChatLanguage {
  if (value === 'fr' || value === 'en' || value === 'es' || value === 'darija') {
    return value;
  }
  return 'fr';
}

function asHandoffIntent(value: unknown): HandoffIntent {
  if (
    value === 'buy' ||
    value === 'sell' ||
    value === 'off_market' ||
    value === 'visit' ||
    value === 'info'
  ) {
    return value;
  }
  return 'buy';
}

export interface ToolExecutionContext {
  properties: PropertyCardSummary[];
  handoff: WhatsAppHandoffPayload | null;
  detectedToolLanguage: ChatLanguage | null;
  inferredUserLanguage: ChatLanguage | null;
}

function mergeUniqueProperties(
  target: PropertyCardSummary[],
  incoming: PropertyCardSummary[]
): void {
  const seen = new Set(target.map((p) => p.refCode));
  for (const item of incoming) {
    if (!seen.has(item.refCode)) {
      seen.add(item.refCode);
      target.push(item);
    }
  }
}

export async function executeChatTool(
  name: string,
  args: Record<string, unknown>,
  ctx: ToolExecutionContext
): Promise<Record<string, unknown>> {
  switch (name) {
    case 'search_properties': {
      const result = await searchProperties({
        propertyType: asOptionalString(args.propertyType),
        neighborhood: asOptionalString(args.neighborhood),
        budgetMaxMad: asOptionalNumber(args.budgetMaxMad),
        budgetMaxEur: asOptionalNumber(args.budgetMaxEur),
        keywords: asOptionalString(args.keywords),
        legalTitleStatus: asOptionalString(args.legalTitleStatus),
        minBedrooms: asOptionalNumber(args.minBedrooms),
      });

      if (result.matches.length > 0) {
        mergeUniqueProperties(ctx.properties, result.matches.slice(0, 4));
      }

      return {
        exactMatchCount: result.matches.length,
        matches: result.matches,
        closestAlternatives: result.closestAlternatives,
        totalAvailableInPublicCatalog: result.totalAvailableInCatalog,
        effectiveBudgetMaxMad: result.effectiveBudgetMaxMad,
        exchangeRateMadToEur: result.exchangeRateUsed,
      };
    }

    case 'get_property_details': {
      const slugOrRef = asOptionalString(args.slugOrReference);
      if (!slugOrRef) {
        return { found: false, error: 'Missing slugOrReference parameter.' };
      }

      const detail = await getPropertyDetails(slugOrRef);
      if (!detail) {
        return {
          found: false,
          message:
            'No available property matched that reference or slug in the public catalog.',
        };
      }

      mergeUniqueProperties(ctx.properties, [detail]);

      return {
        found: true,
        property: detail,
      };
    }

    case 'generate_whatsapp_handoff': {
      const modelClientLanguage = asChatLanguage(args.clientLanguage);
      const clientLanguage = ctx.inferredUserLanguage ?? modelClientLanguage;
      const intent = asHandoffIntent(args.intent);
      ctx.detectedToolLanguage = clientLanguage;

      const handoff = generateWhatsappHandoff({
        intent,
        clientLanguage,
        propertyRefs: asOptionalStringArray(args.propertyRefs),
        propertyType: asOptionalString(args.propertyType),
        neighborhood: asOptionalString(args.neighborhood),
        budget: asOptionalString(args.budget),
        objective: asOptionalString(args.objective),
        timeline: asOptionalString(args.timeline),
        legalTitleStatus: asOptionalString(args.legalTitleStatus),
        sellerPrivacyMode: asOptionalString(args.sellerPrivacyMode),
        notes: asOptionalString(args.notes),
        isOffMarket: typeof args.isOffMarket === 'boolean' ? args.isOffMarket : undefined,
      });

      ctx.handoff = handoff;

      return {
        generated: true,
        ctaLabel: handoff.ctaLabel,
        isOffMarket: handoff.isOffMarket,
        summaryLines: handoff.summaryLines,
        noteToAssistant:
          'The interactive WhatsApp action card is now attached directly below your message. Invite the visitor to click it to message Meriem directly; do not invent or paste raw wa.me links in text.',
      };
    }

    default:
      return {
        error: `Unknown tool "${name}".`,
      };
  }
}
