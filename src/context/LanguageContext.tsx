'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'fr' | 'en';

export interface Translations {
  nav: {
    collection: string;
    riadsVillas: string;
    apartments: string;
    hotelsLand: string;
    sell: string;
    agency: string;
    bookAppointment: string;
  };
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    exploreCTA: string;
    contactAdvisor: string;
  };
  search: {
    statusLabel: string;
    typeLabel: string;
    neighborhoodLabel: string;
    budgetLabel: string;
    allTypes: string;
    allNeighborhoods: string;
    buy: string;
    rent: string;
    seasonal: string;
    villas: string;
    riads: string;
    apartments: string;
    hotels: string;
    land: string;
    commercial: string;
    submit: string;
    noMax: string;
  };
  agency: {
    leadAdvisor: string;
    leadTitle: string;
    whatsappGreeting: string;
  };
}

const translations: Record<Language, Translations> = {
  fr: {
    nav: {
      collection: 'Collection',
      riadsVillas: 'Riads & Villas',
      apartments: 'Appartements',
      hotelsLand: 'Hôtels',
      sell: 'Vendre',
      agency: "L'Agence",
      bookAppointment: 'Prendre Rendez-vous',
    },
    hero: {
      badge: 'IMMOBILIER DE PRESTIGE • MARRAKECH',
      titleLine1: "L'Art de Vivre Singulier",
      titleLine2: 'au Cœur de Marrakech',
      subtitle: "Villas d'exception, riads séculaires et domaines privés sélectionnés avec rigueur et discrétion.",
      exploreCTA: 'Explorer le Portfolio',
      contactAdvisor: 'Contacter Meriem',
    },
    search: {
      statusLabel: 'Statut',
      typeLabel: 'Type de bien',
      neighborhoodLabel: 'Quartier',
      budgetLabel: 'Budget Max',
      allTypes: 'Tous les biens',
      allNeighborhoods: 'Tous les quartiers',
      buy: 'Acheter',
      rent: 'Louer',
      seasonal: 'Saisonnier',
      villas: 'Villas',
      riads: 'Riads',
      apartments: 'Appartements',
      hotels: 'Hôtels & Maisons d’hôtes',
      land: 'Terrains',
      commercial: 'Commerces',
      submit: 'Rechercher',
      noMax: 'Illimité',
    },
    agency: {
      leadAdvisor: 'Meriem',
      leadTitle: 'Conseillère Principale Prestige',
      whatsappGreeting: 'Bonjour Meriem, je souhaite échanger au sujet de vos biens de prestige à Marrakech.',
    },
  },
  en: {
    nav: {
      collection: 'Collection',
      riadsVillas: 'Riads & Villas',
      apartments: 'Apartments',
      hotelsLand: 'Hotels',
      sell: 'Sell',
      agency: 'The Agency',
      bookAppointment: 'Book Appointment',
    },
    hero: {
      badge: 'LUXURY REAL ESTATE • MARRAKECH',
      titleLine1: 'The Singular Art of Living',
      titleLine2: 'in the Heart of Marrakech',
      subtitle: 'Exceptional villas, historic riads, and private estates curated with absolute discretion and excellence.',
      exploreCTA: 'Explore Portfolio',
      contactAdvisor: 'Contact Meriem',
    },
    search: {
      statusLabel: 'Status',
      typeLabel: 'Property Type',
      neighborhoodLabel: 'Neighborhood',
      budgetLabel: 'Max Budget',
      allTypes: 'All Properties',
      allNeighborhoods: 'All Neighborhoods',
      buy: 'Buy',
      rent: 'Rent',
      seasonal: 'Seasonal',
      villas: 'Villas',
      riads: 'Riads',
      apartments: 'Apartments',
      hotels: 'Hotels & Guest Houses',
      land: 'Land',
      commercial: 'Commercial',
      submit: 'Search',
      noMax: 'No Limit',
    },
    agency: {
      leadAdvisor: 'Meriem',
      leadTitle: 'Senior Luxury Real Estate Advisor',
      whatsappGreeting: 'Hello Meriem, I would like to inquire about luxury properties in Marrakech.',
    },
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'fr',
  setLanguage: () => {},
  t: translations.fr,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // SSR default is strictly 'fr' to eliminate hydration mismatch
  const [language, setLanguageState] = useState<Language>('fr');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('nourlina_lang') as Language | null;
      if (stored === 'fr' || stored === 'en') {
        setLanguageState(stored);
      }
    } catch {
      // Ignore localStorage read errors in restricted contexts
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('nourlina_lang', lang);
      document.documentElement.lang = lang;
    } catch {
      // Ignore storage write error
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
