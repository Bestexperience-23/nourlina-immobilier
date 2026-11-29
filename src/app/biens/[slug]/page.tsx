import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { REAL_PROPERTIES } from '@/data/properties';
import { Header } from '@/components/layout/Header';
import { PropertyDetailClient } from './PropertyDetailClient';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return REAL_PROPERTIES.map((property) => ({
    slug: property.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = REAL_PROPERTIES.find((p) => p.slug === slug);

  if (!property) {
    return {
      title: 'Bien non trouvé | Nourlina Immobilier Marrakech',
    };
  }

  return {
    title: `${property.title_fr} | Nourlina Immobilier Marrakech`,
    description: property.description_fr.slice(0, 160),
    openGraph: {
      title: `${property.title_fr} (Réf: ${property.ref_code})`,
      description: property.description_fr.slice(0, 160),
      images: [
        {
          url: property.cover_image,
          width: 1200,
          height: 800,
          alt: property.seo_alt_fr,
        },
      ],
    },
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = REAL_PROPERTIES.find((p) => p.slug === slug);

  if (!property) {
    notFound();
  }

  // RealEstateListing JSON-LD Schema for Google SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title_fr,
    description: property.description_fr,
    url: `https://nourlina-immobilier.com/biens/${property.slug}`,
    image: property.gallery_images,
    price: property.price_mad,
    priceCurrency: 'MAD',
    offers: {
      '@type': 'Offer',
      price: property.price_mad,
      priceCurrency: 'MAD',
      businessFunction: property.transaction_type === 'buy' ? 'http://purl.org/goodrelations/v1#Sell' : 'http://purl.org/goodrelations/v1#LeaseOut',
      availability: 'https://schema.org/InStock',
    },
    geo: {
      '@type': 'GeoCoordinates',
      addressCountry: 'MA',
      addressLocality: property.neighborhood,
    },
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="flex-1 pt-28 pb-20 px-6 md:px-10 max-w-7xl mx-auto w-full">
        <PropertyDetailClient property={property} />
      </main>
    </div>
  );
}
