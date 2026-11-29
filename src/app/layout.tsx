import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { RealEstateAgentJsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Nourlina Immobilier Marrakech | Biens de Prestige & Riads d’Exception',
  description:
    'Agence immobilière de prestige à Marrakech. Vente et location de riads séculaires, villas d’exception et domaines privés à la Palmeraie, Guéliz, Hivernage et Amelkis.',
  keywords: [
    'immobilier marrakech',
    'villa prestige marrakech',
    'riad a vendre marrakech',
    'achat riad medina',
    'palmeraie marrakech villa',
    'nourlina immobilier',
    'luxury real estate marrakech',
  ],
  authors: [{ name: 'Nourlina Immobilier' }],
  metadataBase: new URL('https://nourlina-immobilier.com'),
  alternates: {
    canonical: '/',
    languages: {
      'fr-FR': '/fr',
      'en-US': '/en',
    },
  },
  openGraph: {
    title: 'Nourlina Immobilier Marrakech | Biens de Prestige',
    description:
      'Votre partenaire de confiance à Marrakech pour l’acquisition et la gestion de propriétés d’exception.',
    url: 'https://nourlina-immobilier.com',
    siteName: 'Nourlina Immobilier',
    locale: 'fr_FR',
    type: 'website',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <RealEstateAgentJsonLd />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="alternate icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#FAF8F5] text-[#1A1918] antialiased selection:bg-[#A65E44] selection:text-white">
        <LanguageProvider>
          <CurrencyProvider>
            {children}
          </CurrencyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
