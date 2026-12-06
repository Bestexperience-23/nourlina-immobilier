export type UiLanguage = 'fr' | 'en' | 'es';

export interface QuickPromptPill {
  id: string;
  label: string;
  prompt: string;
}

export interface ConciergeStrings {
  launcherLabel: string;
  title: string;
  subtitle: string;
  welcome: string;
  placeholder: string;
  sendLabel: string;
  closeLabel: string;
  resetLabel: string;
  thinkingLabel: string;
  teaserProperty: string;
  privacyNote: string;
  whatsappFallbackCta: string;
  qualifiedBriefLabel: string;
  viewListingLabel: string;
  titledLabel: string;
  charLimitHint: string;
  micStartLabel: string;
  micRecordingLabel: string;
  micCancelLabel: string;
  micSendLabel: string;
  micDeniedError: string;
  voicePendingBubble: string;
}

export const CONCIERGE_STRINGS: Record<UiLanguage, ConciergeStrings> = {
  fr: {
    launcherLabel: 'Concierge',
    title: 'Nourlina Concierge',
    subtitle: 'Assistant privé • Avec Meriem',
    welcome:
      'Bienvenue chez Nourlina Immobilier Marrakech. Je suis votre concierge digital — comment puis-je vous accompagner dans votre recherche ou votre projet de vente ?',
    placeholder: 'Votre recherche, budget ou question...',
    sendLabel: 'Envoyer',
    closeLabel: 'Fermer le concierge',
    resetLabel: 'Réinitialiser la conversation',
    thinkingLabel: 'Consultation du dossier en cours…',
    teaserProperty: 'Une question sur ce bien ou son dossier ?',
    privacyNote: 'Session privée • Aucune donnée enregistrée',
    whatsappFallbackCta: 'Contacter Meriem sur WhatsApp',
    qualifiedBriefLabel: 'Dossier prêt pour Meriem',
    viewListingLabel: 'Voir la fiche',
    titledLabel: 'Titre Foncier',
    charLimitHint: 'Français • English • العربية / Darija • Español',
    micStartLabel: 'Envoyer un message vocal (FR, EN, AR, ES)',
    micRecordingLabel: 'Enregistrement vocal',
    micCancelLabel: 'Annuler l’audio',
    micSendLabel: 'Envoyer l’audio',
    micDeniedError:
      'Accès au micro refusé. Vous pouvez écrire votre message ou contacter Meriem sur WhatsApp.',
    voicePendingBubble: 'Message vocal envoyé — analyse en cours…',
  },
  en: {
    launcherLabel: 'Concierge',
    title: 'Nourlina Concierge',
    subtitle: 'Private Concierge • With Meriem',
    welcome:
      'Welcome to Nourlina Immobilier Marrakech. I am your digital concierge — how may I assist you with acquiring or selling a property in Marrakech?',
    placeholder: 'Your search, budget or question...',
    sendLabel: 'Send',
    closeLabel: 'Close concierge',
    resetLabel: 'Reset conversation',
    thinkingLabel: 'Reviewing portfolio details…',
    teaserProperty: 'A question about this property or its title?',
    privacyNote: 'Private session • Zero personal data stored',
    whatsappFallbackCta: 'Message Meriem on WhatsApp',
    qualifiedBriefLabel: 'Brief prepared for Meriem',
    viewListingLabel: 'View listing',
    titledLabel: 'Titre Foncier',
    charLimitHint: 'English • Français • العربية / Darija • Español',
    micStartLabel: 'Send a voice message (EN, FR, AR, ES)',
    micRecordingLabel: 'Recording voice',
    micCancelLabel: 'Cancel audio',
    micSendLabel: 'Send audio',
    micDeniedError:
      'Microphone access denied. You can type your message or reach Meriem on WhatsApp.',
    voicePendingBubble: 'Voice message sent — analyzing…',
  },
  es: {
    launcherLabel: 'Concierge',
    title: 'Nourlina Concierge',
    subtitle: 'Asistente privado • Con Meriem',
    welcome:
      'Bienvenido a Nourlina Immobilier Marrakech. Soy su concierge digital — ¿cómo puedo ayudarle en su búsqueda o proyecto de venta?',
    placeholder: 'Su búsqueda, zona o presupuesto...',
    sendLabel: 'Enviar',
    closeLabel: 'Cerrar asistente',
    resetLabel: 'Reiniciar conversación',
    thinkingLabel: 'Consultando el catálogo…',
    teaserProperty: '¿Alguna pregunta sobre esta propiedad?',
    privacyNote: 'Sesión privada • Sin almacenamiento de datos',
    whatsappFallbackCta: 'Contactar con Meriem por WhatsApp',
    qualifiedBriefLabel: 'Resumen listo para Meriem',
    viewListingLabel: 'Ver ficha',
    titledLabel: 'Titre Foncier',
    charLimitHint: 'Español • Français • English • العربية / Darija',
    micStartLabel: 'Enviar mensaje de voz (ES, FR, EN, AR)',
    micRecordingLabel: 'Grabando voz',
    micCancelLabel: 'Cancelar audio',
    micSendLabel: 'Enviar audio',
    micDeniedError:
      'Acceso al micrófono denegado. Puede escribir su mensaje o contactar a Meriem por WhatsApp.',
    voicePendingBubble: 'Mensaje de voz enviado — analizando…',
  },
};

const CATEGORY_PATHS: Record<string, string> = {
  '/villas-marrakech': 'Villas à Marrakech',
  '/riads-marrakech': 'Riads en Médina',
  '/hotels-amizmiz-marrakech': 'Hôtels & Maisons d’hôtes',
  '/appartements-gueliz-marrakech': 'Appartements Guéliz & Centre',
  '/terrains-al-haouz-marrakech': 'Terrains & Domaines',
  '/commerces-gueliz-marrakech': 'Fonds de commerce Guéliz',
};

export type RouteContextKind = 'hidden' | 'property' | 'category' | 'legal' | 'sell' | 'general';

export interface RouteContextInfo {
  kind: RouteContextKind;
  propertySlug?: string;
  categoryLabel?: string;
}

export function analyzeRouteContext(pathname: string | null): RouteContextInfo {
  const path = pathname || '/';
  if (path.startsWith('/admin')) {
    return { kind: 'hidden' };
  }

  const propertyMatch = path.match(/^\/biens\/([^/]+)$/);
  if (propertyMatch && propertyMatch[1]) {
    return { kind: 'property', propertySlug: propertyMatch[1] };
  }

  if (path === '/vendre') {
    return { kind: 'sell' };
  }

  if (path === '/acheter-a-marrakech') {
    return { kind: 'legal' };
  }

  const matchedCategory = CATEGORY_PATHS[path];
  if (matchedCategory) {
    return { kind: 'category', categoryLabel: matchedCategory };
  }

  return { kind: 'general' };
}

export function getContextualPills(
  routeInfo: RouteContextInfo,
  lang: UiLanguage
): QuickPromptPill[] {
  const useEn = lang === 'en';
  const useEs = lang === 'es';

  if (routeInfo.kind === 'property') {
    if (useEn) {
      return [
        {
          id: 'prop-title',
          label: 'Check Land Title status',
          prompt: 'Can you confirm the Land Title (Titre Foncier) status and legal dossier of this property?',
        },
        {
          id: 'prop-eur',
          label: 'Convert price to EUR',
          prompt: 'Could you convert the asking price of this property into EUR and summarize its key specs?',
        },
        {
          id: 'prop-visit',
          label: 'Arrange a viewing with Meriem',
          prompt: 'I would like to arrange a private viewing for this property with Meriem.',
        },
      ];
    }
    if (useEs) {
      return [
        {
          id: 'prop-title',
          label: 'Verificar título de propiedad',
          prompt: '¿Puede confirmar la situación jurídica (Titre Foncier) de esta propiedad?',
        },
        {
          id: 'prop-eur',
          label: 'Convertir precio a EUR',
          prompt: '¿Cuál es el precio aproximado en EUR y las características principales de esta propiedad?',
        },
        {
          id: 'prop-visit',
          label: 'Organizar visita con Meriem',
          prompt: 'Me gustaría organizar una visita privada con Meriem para esta propiedad.',
        },
      ];
    }
    return [
      {
        id: 'prop-title',
        label: 'Vérifier le statut foncier',
        prompt: 'Pouvez-vous vérifier le statut foncier (Titre Foncier) et les points clés du dossier de ce bien ?',
      },
      {
        id: 'prop-eur',
        label: 'Convertir le prix en EUR',
        prompt: 'Pouvez-vous convertir le prix de ce bien en EUR et me résumer ses prestations ?',
      },
      {
        id: 'prop-visit',
        label: 'Organiser une visite avec Meriem',
        prompt: 'Je souhaite organiser une visite privée pour ce bien avec Meriem.',
      },
    ];
  }

  if (routeInfo.kind === 'sell') {
    if (useEn) {
      return [
        {
          id: 'sell-val',
          label: 'Value my property',
          prompt: 'I own a property in Marrakech and would like an estimation with Meriem.',
        },
        {
          id: 'sell-off',
          label: 'Discreet Off-Market mandate',
          prompt: 'I want to sell my property discreetly Off-Market without public online listing.',
        },
        {
          id: 'sell-melkia',
          label: 'Selling with Melkia or Requisition',
          prompt: 'Do you handle properties under Melkia or Réquisition, and how does the process work?',
        },
      ];
    }
    return [
      {
        id: 'sell-val',
        label: 'Estimer mon bien à Marrakech',
        prompt: 'Je suis propriétaire à Marrakech et je souhaite faire estimer mon bien pour le vendre.',
      },
      {
        id: 'sell-off',
        label: 'Mandat discret Off-Market',
        prompt: 'Je souhaite vendre mon bien en toute discrétion (Off-Market) sans publication publique.',
      },
      {
        id: 'sell-melkia',
        label: 'Vendre en Melkia ou Réquisition',
        prompt: 'Acceptez-vous les biens en Melkia ou en Réquisition et comment se déroule l’accompagnement ?',
      },
    ];
  }

  if (routeInfo.kind === 'category' || routeInfo.kind === 'legal') {
    const catName = routeInfo.categoryLabel || 'Marrakech';
    if (useEn) {
      return [
        {
          id: 'cat-avail',
          label: 'Available in this category',
          prompt: `Which verified properties are currently available in "${catName}"?`,
        },
        {
          id: 'cat-off',
          label: 'Bespoke Off-Market access',
          prompt: `I have specific criteria in ${catName} and would like Off-Market access with Meriem.`,
        },
        {
          id: 'cat-legal',
          label: 'Titre Foncier & VNA rules',
          prompt: 'How do Titre Foncier, VNA, and notary fees work for buying in Marrakech?',
        },
      ];
    }
    return [
      {
        id: 'cat-avail',
        label: 'Biens disponibles ici',
        prompt: `Quels sont les biens actuellement disponibles dans la catégorie "${catName}" ?`,
      },
      {
        id: 'cat-off',
        label: 'Accès Off-Market ciblé',
        prompt: `Je recherche un bien sur-mesure (${catName}) et souhaite accéder à la sélection Off-Market avec Meriem.`,
      },
      {
        id: 'cat-legal',
        label: 'Titre Foncier, VNA & Notaire',
        prompt: 'Pouvez-vous m’expliquer le Titre Foncier, la VNA et le rôle du notaire à Marrakech ?',
      },
    ];
  }

  if (useEn) {
    return [
      {
        id: 'gen-buy',
        label: 'Explore available properties',
        prompt: 'Which verified properties are currently available for purchase in Marrakech?',
      },
      {
        id: 'gen-off',
        label: 'Off-Market search with Meriem',
        prompt: 'I am looking for a bespoke Off-Market property in Marrakech.',
      },
      {
        id: 'gen-sell',
        label: 'Sell or value my property',
        prompt: 'I am a property owner and would like to sell or get a valuation in Marrakech.',
      },
    ];
  }

  return [
    {
      id: 'gen-buy',
      label: 'Biens disponibles à Marrakech',
      prompt: 'Quels biens vérifiés avez-vous actuellement à vendre à Marrakech ?',
    },
    {
      id: 'gen-off',
      label: 'Recherche ciblée & Off-Market',
      prompt: 'Je souhaite définir ma recherche à Marrakech (ou accéder au Off-Market) avec Meriem.',
    },
    {
      id: 'gen-sell',
      label: 'Vendre ou estimer un bien',
      prompt: 'Je suis propriétaire et je souhaite vendre ou faire estimer mon bien à Marrakech.',
    },
  ];
}

export function getFollowUpPills(options: {
  hasProperties: boolean;
  hasHandoff: boolean;
  routeKind: RouteContextKind;
  uiLanguage: UiLanguage;
}): QuickPromptPill[] {
  const { hasProperties, hasHandoff, routeKind, uiLanguage } = options;

  if (uiLanguage === 'en') {
    if (hasProperties && !hasHandoff) {
      return [
        {
          id: 'fu-eur',
          label: 'Convert price to EUR',
          prompt: 'Could you convert the price into EUR and mention indicative notary fees?',
        },
        {
          id: 'fu-title',
          label: 'Land Title & notary steps',
          prompt: 'Can you confirm the Titre Foncier status and closing steps with a Moroccan notary?',
        },
        {
          id: 'fu-visit',
          label: 'Book private viewing',
          prompt: 'I would like to arrange a private viewing with Meriem on WhatsApp.',
        },
      ];
    }

    if (hasHandoff) {
      return [
        {
          id: 'fu-fees',
          label: 'Notary fees & VNA',
          prompt: 'What are the indicative notary fees and VNA rules to anticipate in Marrakech?',
        },
        {
          id: 'fu-other',
          label: 'Other available properties',
          prompt: 'Which other verified properties are currently available in your portfolio?',
        },
      ];
    }

    if (routeKind === 'sell') {
      return [
        {
          id: 'fu-sell-off',
          label: 'Request Off-Market mandate',
          prompt: 'I want to proceed with a discreet Off-Market mandate and prepare the WhatsApp brief for Meriem.',
        },
        {
          id: 'fu-sell-docs',
          label: 'Required documents',
          prompt: 'Which documents are needed to sell with a Titre Foncier, Réquisition, or Melkia?',
        },
      ];
    }

    return [
      {
        id: 'fu-avail',
        label: 'Show matching properties',
        prompt: 'Can you check which available properties best match my criteria?',
      },
      {
        id: 'fu-handoff',
        label: 'Prepare WhatsApp brief',
        prompt: 'Please prepare my qualified brief so I can contact Meriem directly on WhatsApp.',
      },
    ];
  }

  if (uiLanguage === 'es') {
    if (hasProperties && !hasHandoff) {
      return [
        {
          id: 'fu-eur',
          label: 'Precio en EUR y gastos',
          prompt: '¿Cuál es el precio equivalente en EUR y los gastos notariales orientativos?',
        },
        {
          id: 'fu-visit',
          label: 'Organizar visita con Meriem',
          prompt: 'Quiero organizar una visita privada con Meriem por WhatsApp.',
        },
      ];
    }
    return [
      {
        id: 'fu-handoff',
        label: 'Contactar con Meriem',
        prompt: 'Prepare por favor el resumen para contactar con Meriem por WhatsApp.',
      },
      {
        id: 'fu-legal',
        label: 'Título de propiedad y notario',
        prompt: '¿Cómo funciona el Titre Foncier y la compra ante notario en Marrakech?',
      },
    ];
  }

  if (hasProperties && !hasHandoff) {
    return [
      {
        id: 'fu-eur',
        label: 'Convertir en EUR & frais',
        prompt: 'Pouvez-vous indiquer le prix en EUR et les frais de notaire indicatifs ?',
      },
      {
        id: 'fu-title',
        label: 'Dossier Titre Foncier',
        prompt: 'Pouvez-vous confirmer le statut foncier et les garanties juridiques de ce bien ?',
      },
      {
        id: 'fu-visit',
        label: 'Organiser une visite',
        prompt: 'Je souhaite organiser une visite privée avec Meriem sur WhatsApp.',
      },
    ];
  }

  if (hasHandoff) {
    return [
      {
        id: 'fu-fees',
        label: 'Frais de notaire & VNA',
        prompt: 'Quels sont les frais d’acquisition indicatifs et les règles VNA à Marrakech ?',
      },
      {
        id: 'fu-other',
        label: 'Autres biens disponibles',
        prompt: 'Quels autres biens vérifiés avez-vous actuellement dans votre catalogue ?',
      },
    ];
  }

  if (routeKind === 'sell') {
    return [
      {
        id: 'fu-sell-off',
        label: 'Préparer le mandat WhatsApp',
        prompt: 'Je souhaite préparer mon dossier vendeur (estimation / mandat) pour l’envoyer à Meriem sur WhatsApp.',
      },
      {
        id: 'fu-sell-docs',
        label: 'Documents à préparer',
        prompt: 'Quels documents faut-il préparer pour vendre un bien en Titre Foncier, Réquisition ou Melkia ?',
      },
    ];
  }

  return [
    {
      id: 'fu-avail',
      label: 'Voir les biens disponibles',
      prompt: 'Pouvez-vous rechercher les biens disponibles correspondant à mes critères ?',
    },
    {
      id: 'fu-handoff',
      label: 'Transmettre à Meriem',
      prompt: 'Pouvez-vous préparer mon brief pour contacter Meriem sur WhatsApp ?',
    },
  ];
}
