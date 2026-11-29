export function RealEstateAgentJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Nourlina Immobilier',
    alternateName: 'Nourlina Immobilier Marrakech',
    description: 'Premier luxury real estate agency in Marrakech specializing in exceptional villas, authentic riads, and prime estates.',
    url: 'https://nourlina-immobilier.com',
    telephone: '+212700171306',
    email: 'Contact@nourlina-immobilier.com',
    priceRange: '$$$$',
    image: 'https://nourlina-immobilier.com/og-image.jpg',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Marrakech',
      addressRegion: 'Marrakech-Safi',
      addressCountry: 'MA',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '31.6295',
      longitude: '-7.9811',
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
