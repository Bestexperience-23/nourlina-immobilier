import { SITE_URL, absoluteUrl } from '@/lib/seo';
import { FaqEntry } from '@/data/seoCategories';

export function RealEstateAgentJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    '@id': `${SITE_URL}/#agency`,
    name: 'Nourlina Immobilier Marrakech',
    alternateName: 'Nourlina Immobilier',
    description:
      'Agence immobilière de prestige à Marrakech spécialisée dans la vente de villas avec piscine, riads titrés en Médina, appartements à Guéliz, hôtels à Amizmiz et domaines fonciers.',
    url: SITE_URL,
    telephone: '+212700171306',
    email: 'Contact@nourlina-immobilier.com',
    priceRange: '$$$$',
    image: absoluteUrl('/og-image.jpg'),
    logo: absoluteUrl('/icon.svg'),
    knowsLanguage: ['French', 'English', 'Arabic'],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Marrakech',
      addressRegion: 'Marrakech-Safi',
      addressCountry: 'MA',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 31.6295,
      longitude: -7.9811,
    },
    areaServed: [
      { '@type': 'City', name: 'Marrakech' },
      { '@type': 'Place', name: 'Guéliz, Marrakech' },
      { '@type': 'Place', name: 'Médina de Marrakech' },
      { '@type': 'Place', name: 'Chrifia, Marrakech' },
      { '@type': 'Place', name: 'La Palmeraie, Marrakech' },
      { '@type': 'Place', name: "Route d'Amizmiz, Marrakech" },
      { '@type': 'AdministrativeArea', name: "Province d'Al Haouz" },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+212700171306',
      contactType: 'sales',
      areaServed: 'MA',
      availableLanguage: ['French', 'English', 'Arabic'],
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '19:30',
      },
    ],
    sameAs: [
      'https://wa.me/212700171306',
      'https://www.instagram.com/nourlina_immobilier',
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function FaqJsonLd({ faqs }: { faqs: FaqEntry[] }) {
  if (faqs.length === 0) return null;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.questionFr,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answerFr,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
