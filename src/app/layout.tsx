import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { RealEstateAgentJsonLd } from '@/components/seo/JsonLd';
import { NourlinaConcierge } from '@/components/chat/NourlinaConcierge';
import { getConciergeServiceStatus } from '@/lib/conciergeStatus';
import { SITE_URL, isPreviewDeployment } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Nourlina Immobilier Marrakech | Villas, Riads Titrés & Domaines à Vendre',
  description:
    'Agence immobilière de prestige à Marrakech. Acquisition de villas avec piscine, riads titrés en Médina, appartements à Guéliz, hôtels à Amizmiz et terrains. Vérification Titre Foncier & VNA.',
  keywords: [
    'immobilier marrakech',
    'agence immobiliere marrakech',
    'villa a vendre marrakech',
    'villa avec piscine chrifia marrakech',
    'riad titré a vendre medina marrakech',
    'hotel maison d hotes a vendre amizmiz',
    'appartement gueliz marrakech',
    'nourlina immobilier marrakech',
  ],
  authors: [{ name: 'Nourlina Immobilier Marrakech' }],
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/',
  },
  robots: isPreviewDeployment
    ? { index: false, follow: false }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-image-preview': 'large',
          'max-snippet': -1,
        },
      },
  openGraph: {
    title: 'Nourlina Immobilier Marrakech | Villas, Riads Titrés & Hôtels à Vendre',
    description:
      'Votre partenaire de confiance à Marrakech pour l’acquisition de biens de prestige vérifiés (Titre Foncier, VNA, notariat agréé).',
    url: SITE_URL,
    siteName: 'Nourlina Immobilier Marrakech',
    locale: 'fr_FR',
    type: 'website',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Nourlina Immobilier Marrakech — Villas, Riads Titrés & Domaines d’Exception',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nourlina Immobilier Marrakech | Biens de Prestige à Vendre',
    description:
      'Villas avec piscine, riads titrés en Médina, appartements à Guéliz et hôtels à Amizmiz.',
    images: ['/og-image.jpg'],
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
  const conciergeStatus = getConciergeServiceStatus();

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
            <NourlinaConcierge serviceAvailable={conciergeStatus.isEnabledBySchedule} />
          </CurrencyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
