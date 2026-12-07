import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { getPublicCatalog } from '@/lib/chat/catalog';
import { BiensCatalog } from './BiensCatalog';
import { absoluteUrl } from '@/lib/seo';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Catalogue des Biens à Vendre Marrakech | Villas, Riads, Hôtels — Nourlina',
  description:
    'Consultez tous nos biens immobiliers à vendre à Marrakech : villas avec piscine à Chrifia, riads titrés en Médina, appartements à Guéliz, hôtels à Amizmiz et terrains.',
  alternates: {
    canonical: '/biens',
  },
  openGraph: {
    title: 'Catalogue Immobilier Marrakech | Nourlina Immobilier',
    description:
      'Villas, riads titrés, appartements, hôtels et terrains à vendre à Marrakech et Amizmiz.',
    url: absoluteUrl('/biens'),
    siteName: 'Nourlina Immobilier Marrakech',
    locale: 'fr_FR',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Catalogue Nourlina Immobilier Marrakech' }],
  },
};

export default async function BiensPage() {
  const properties = await getPublicCatalog({ fresh: true });

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      <BreadcrumbJsonLd
        items={[
          { name: 'Accueil', path: '/' },
          { name: 'Collection', path: '/biens' },
        ]}
      />
      <Header />
      <main className="flex-1 pt-28 pb-20 px-6 md:px-10 max-w-7xl mx-auto w-full">
        <Suspense fallback={<div className="py-20 text-center text-sm text-[#6E6A63]">Chargement du catalogue...</div>}>
          <BiensCatalog properties={properties} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
